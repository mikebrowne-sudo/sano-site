'use server'

// Resolving "Paid, but no money found" (lib/paid-without-money) from the
// invoice page:
//   confirmPaidOutsideBank — it WAS paid, just not into the business account
//                            (cash, a personal account…). Records how; the
//                            invoice stays paid and drops off the list.
//   markInvoiceUnpaid      — it was never paid. Back to owing so it can be
//                            chased. Only allowed while no bank or card
//                            payment is recorded against it.

import { assertAdminAction } from '@/lib/require-admin'
import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { PAID_OUTSIDE_BANK_ACTION, PAID_OUTSIDE_BANK_HOW, type PaidOutsideBankHow } from '@/lib/paid-without-money'

type Result = { ok: true } | { error: string }

function revalidate(invoiceId: string) {
  revalidatePath(`/portal/invoices/${invoiceId}`)
  revalidatePath('/portal/invoices')
  revalidatePath('/portal/alerts')
  revalidatePath('/portal/accounts', 'layout')
  revalidatePath('/portal/jobs')
  revalidatePath('/portal')
}

async function loadForCheck(invoiceId: string) {
  const supabase = createClient()
  const [{ data: inv }, { count: allocCount }] = await Promise.all([
    supabase.from('invoices')
      .select('id, status, date_paid, date_issued, due_date, deleted_at, stripe_payment_intent_id, autopay_status')
      .eq('id', invoiceId).maybeSingle(),
    supabase.from('invoice_payment_allocations')
      .select('id', { count: 'exact', head: true })
      .eq('invoice_id', invoiceId).is('reversed_at', null),
  ])
  return { supabase, inv, allocCount: allocCount ?? 0 }
}

export async function confirmPaidOutsideBank(invoiceId: string, how: PaidOutsideBankHow, note: string): Promise<Result> {
  await assertAdminAction()
  if (!(how in PAID_OUTSIDE_BANK_HOW)) return { error: 'Choose how it was paid.' }
  const cleanNote = (note ?? '').trim().slice(0, 500)
  if (how === 'other' && !cleanNote) return { error: 'Add a short note saying how it was paid.' }

  const { supabase, inv } = await loadForCheck(invoiceId)
  if (!inv) return { error: 'Invoice not found.' }
  if (inv.deleted_at) return { error: 'This invoice is archived.' }
  if (inv.status !== 'paid') return { error: 'Only a paid invoice can be confirmed as paid outside the bank.' }

  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase.from('audit_log').insert({
    actor_id: user?.id ?? null,
    actor_role: 'admin',
    action: PAID_OUTSIDE_BANK_ACTION,
    entity_table: 'invoices',
    entity_id: invoiceId,
    before: null,
    after: { how, how_label: PAID_OUTSIDE_BANK_HOW[how], note: cleanNote || null, date_paid: inv.date_paid ?? null },
  })
  if (error) return { error: `Couldn't save: ${error.message}` }

  revalidate(invoiceId)
  return { ok: true }
}

export async function markInvoiceUnpaid(invoiceId: string): Promise<Result> {
  await assertAdminAction()
  const { supabase, inv, allocCount } = await loadForCheck(invoiceId)
  if (!inv) return { error: 'Invoice not found.' }
  if (inv.deleted_at) return { error: 'This invoice is archived.' }
  if (inv.status !== 'paid') return { error: 'This invoice isn’t marked paid.' }
  if (allocCount > 0) return { error: 'A bank payment is matched to this invoice. Undo that match on the Reconcile page first.' }
  if (inv.stripe_payment_intent_id || inv.autopay_status === 'succeeded') {
    return { error: 'This invoice was paid by card. Check Stripe before changing it.' }
  }

  // Never sent to the customer → back to DRAFT with no due date, so Send
  // stamps a fresh issue date + due date. Otherwise it's owing again.
  const neverIssued = !inv.date_issued
  const after = neverIssued
    ? { status: 'draft', date_paid: null, due_date: null }
    : { status: 'sent', date_paid: null }

  const { error } = await supabase.from('invoices').update(after).eq('id', invoiceId).eq('status', 'paid')
  if (error) return { error: `Couldn't update the invoice: ${error.message}` }

  // Its job(s) are no longer paid work.
  await supabase.from('jobs').update({ payment_status: 'invoice_sent' })
    .eq('invoice_id', invoiceId).eq('payment_status', 'paid')

  const { data: { user } } = await supabase.auth.getUser()
  await supabase.from('audit_log').insert({
    actor_id: user?.id ?? null,
    actor_role: 'admin',
    action: 'invoice.marked_unpaid',
    entity_table: 'invoices',
    entity_id: invoiceId,
    before: { status: inv.status, date_paid: inv.date_paid ?? null, due_date: inv.due_date ?? null },
    after: { ...after, reason: 'paid but no money found' },
  })

  revalidate(invoiceId)
  return { ok: true }
}
