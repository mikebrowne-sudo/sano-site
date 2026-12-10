// What happened to a record that's no longer on the Accounts to-do list —
// so an old email link says "INV-0650 has been sent", not just "gone".
// Only called after every section the record depends on loaded fine.

import type { createClient } from '@/lib/supabase-server'
import type { RecordType } from '@/lib/accounts-tasks/links'

type Supabase = ReturnType<typeof createClient>

export interface SortedState {
  message: string
  href?: string
  linkLabel?: string
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

export async function loadSortedState(supabase: Supabase, type: RecordType, id: string): Promise<SortedState> {
  if (!UUID.test(id)) return { message: 'There’s nothing left to do on it.' }
  if (type === 'job') return jobState(supabase, id)
  if (type === 'invoice') return invoiceState(supabase, id)
  return customerState(supabase, id)
}

async function jobState(supabase: Supabase, id: string): Promise<SortedState> {
  const { data } = await supabase.from('jobs')
    .select('job_number, status, payment_status, scheduled_date, deleted_at, invoice:invoices!invoice_id ( id, invoice_number, status, deleted_at )')
    .eq('id', id).maybeSingle()
  const j = data as {
    job_number: string | null; status: string | null; payment_status: string | null
    scheduled_date: string | null; deleted_at: string | null
    invoice: { id: string; invoice_number: string | null; status: string | null; deleted_at: string | null } | Array<{ id: string; invoice_number: string | null; status: string | null; deleted_at: string | null }> | null
  } | null
  if (!j) return { message: 'That job no longer exists.' }
  const name = j.job_number ?? 'The job'
  const href = `/portal/jobs/${id}`
  if (j.deleted_at) return { message: `${name} was archived.`, href, linkLabel: 'Open the job' }
  if (j.payment_status === 'not_required') return { message: `${name} is marked No charge.`, href, linkLabel: 'Open the job' }
  const inv = one(j.invoice)
  if (inv && !inv.deleted_at) {
    const num = inv.invoice_number ?? 'its invoice'
    const state = inv.status === 'paid' ? 'paid' : inv.status === 'draft' ? 'a draft, for work that isn’t due yet' : 'sent to the customer'
    return { message: `${name} is invoiced — ${num} is ${state}.`, href: `/portal/invoices/${inv.id}`, linkLabel: `Open ${num}` }
  }
  return { message: `${name} doesn’t need anything right now.`, href, linkLabel: 'Open the job' }
}

async function invoiceState(supabase: Supabase, id: string): Promise<SortedState> {
  const { data } = await supabase.from('invoices').select('invoice_number, status, deleted_at').eq('id', id).maybeSingle()
  const i = data as { invoice_number: string | null; status: string | null; deleted_at: string | null } | null
  if (!i) return { message: 'That invoice no longer exists.' }
  const name = i.invoice_number ?? 'The invoice'
  const link = { href: `/portal/invoices/${id}`, linkLabel: `Open ${name}` }
  if (i.deleted_at) return { message: `${name} was archived.`, ...link }
  if (i.status === 'paid') return { message: `${name} is paid and the payment is accounted for.`, ...link }
  if (i.status === 'draft') return { message: `${name} is a draft for work that hasn’t happened yet.`, ...link }
  if (i.status === 'cancelled') return { message: `${name} was cancelled.`, ...link }
  return { message: `${name} has been sent and isn’t overdue.`, ...link }
}

async function customerState(supabase: Supabase, id: string): Promise<SortedState> {
  const { data } = await supabase.from('clients').select('name, company_name').eq('id', id).maybeSingle()
  const c = data as { name: string | null; company_name: string | null } | null
  const name = c?.name ?? c?.company_name ?? 'This customer'
  return { message: `Nothing from ${name} is overdue any more.`, href: `/portal/clients/${id}`, linkLabel: 'Open the customer' }
}
