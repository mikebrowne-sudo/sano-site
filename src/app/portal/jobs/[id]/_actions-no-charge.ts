'use server'

// "No charge" — a job that will never be invoiced on purpose (a family clean,
// a free re-clean, a test). Sets jobs.payment_status = 'not_required' so it
// drops out of Unbilled work (dashboard to-do, Alerts, daily email) instead
// of nagging forever. Contractor pay is untouched — the cleaner still gets
// paid for the work.
//
// Undo puts payment_status back to what an un-invoiced job normally carries:
// 'payment_pending' for cash-sale work, otherwise 'on_account'.

import { assertAdminAction } from '@/lib/require-admin'
import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export async function setJobNoCharge(
  jobId: string,
  noCharge: boolean,
  /** Why it's free (Accounts to-do asks for one) — kept in the audit row. */
  reason?: string,
): Promise<{ ok: true } | { error: string }> {
  await assertAdminAction()
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated.' }

  const { data: job, error } = await supabase
    .from('jobs')
    .select('id, payment_status, invoice_id, quote_id, client_id, invoices!invoice_id ( invoice_number, deleted_at )')
    .eq('id', jobId)
    .single()
  if (error || !job) return { error: `Job not found: ${error?.message ?? 'missing row'}` }

  const invRaw = (job as unknown as { invoices: { invoice_number: string | null; deleted_at: string | null } | Array<{ invoice_number: string | null; deleted_at: string | null }> | null }).invoices
  const inv = Array.isArray(invRaw) ? invRaw[0] ?? null : invRaw
  const liveInvoice = job.invoice_id && inv && !inv.deleted_at ? inv : null

  let next: string
  if (noCharge) {
    if (liveInvoice) {
      return { error: `This job already has an invoice (${liveInvoice.invoice_number ?? 'linked'}). Archive that invoice first if the job really is free.` }
    }
    if (job.payment_status === 'not_required') return { ok: true }
    next = 'not_required'
  } else {
    if (job.payment_status !== 'not_required') return { ok: true }
    if (liveInvoice) {
      next = 'invoice_sent'
    } else {
      // Payment type lives on the quote, falling back to the client.
      const [{ data: quote }, { data: client }] = await Promise.all([
        job.quote_id
          ? supabase.from('quotes').select('payment_type').eq('id', job.quote_id).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from('clients').select('payment_type').eq('id', job.client_id).maybeSingle(),
      ])
      const pt = (quote as { payment_type?: string | null } | null)?.payment_type
        ?? (client as { payment_type?: string | null } | null)?.payment_type
        ?? 'on_account'
      next = pt === 'cash_sale' ? 'payment_pending' : 'on_account'
    }
  }

  const { error: updErr } = await supabase.from('jobs').update({ payment_status: next }).eq('id', jobId)
  if (updErr) return { error: `Couldn't update the job: ${updErr.message}` }

  await supabase.from('audit_log').insert({
    actor_id: user.id,
    actor_role: 'admin',
    action: noCharge ? 'job.no_charge_set' : 'job.no_charge_cleared',
    entity_table: 'jobs',
    entity_id: jobId,
    before: { payment_status: job.payment_status },
    after: { payment_status: next, ...(reason?.trim() ? { reason: reason.trim() } : {}) },
  })

  revalidatePath(`/portal/jobs/${jobId}`)
  revalidatePath('/portal/jobs')
  revalidatePath('/portal/alerts')
  revalidatePath('/portal/accounts', 'layout')
  revalidatePath('/portal')
  return { ok: true }
}
