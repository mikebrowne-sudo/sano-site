// "Possible matches" shown on an Accounts to-do task — they only SUGGEST.
// Nothing here links, creates, archives or allocates; a person taps for that.
//
//   Covering invoices — a job whose invoice was archived ("might already be
//     billed"): live invoices for the same customer within ±21 days of the
//     clean, same address first.
//   Bank payments — an invoice marked paid with no money found, or an overdue
//     one: incoming bank lines with enough unallocated money for the amount,
//     inside a date window, nearest first. Matching goes through
//     reconcileBankTransaction (allocations), never the legacy mark-paid flow.

import type { SupabaseClient } from '@supabase/supabase-js'
import { daysBetween } from '../unbilled-jobs'
import { invoiceTotalInclGst, type InvoiceAmountFields } from '../invoice-balance'

export const COVER_WINDOW_DAYS = 21
export const BANK_WINDOW_DAYS = 45

const round2 = (n: number) => Math.round(n * 100) / 100
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

/** "12A Smith St, Ponsonby, Auckland" → "12asmithst" — the street part, for comparing addresses. */
export function streetKey(address: string | null | undefined): string {
  return (address ?? '').split(',')[0].toLowerCase().replace(/[^a-z0-9]/g, '')
}

// ── Covering invoices ─────────────────────────────────────────────

export interface CoverInvoiceInput {
  invoiceId: string
  invoiceNumber: string
  status: string
  total: number
  /** Service date, else issue date, else created (YYYY-MM-DD). */
  date: string
  address: string | null
  /** The job this invoice is already linked to, if any. */
  linkedJobId: string | null
  linkedJobNumber: string | null
}

export interface CoverCandidate extends CoverInvoiceInput {
  sameAddress: boolean
  daysApart: number
}

export function rankCoverCandidates(
  job: { id: string; date: string; address: string | null },
  invoices: CoverInvoiceInput[],
): CoverCandidate[] {
  const street = streetKey(job.address)
  return invoices
    .filter((i) => i.status !== 'cancelled' && i.linkedJobId !== job.id)
    .map((i) => ({
      ...i,
      sameAddress: !!street && streetKey(i.address) === street,
      daysApart: Math.abs(daysBetween(job.date, i.date)),
    }))
    .filter((i) => i.daysApart <= COVER_WINDOW_DAYS)
    .sort((a, b) => Number(b.sameAddress) - Number(a.sameAddress) || a.daysApart - b.daysApart)
}

type CoverRow = InvoiceAmountFields & {
  id: string
  invoice_number: string | null
  status: string | null
  scheduled_clean_date: string | null
  date_issued: string | null
  created_at: string
  service_address: string | null
  job_id: string | null
  job: { job_number: string | null } | Array<{ job_number: string | null }> | null
}

/** Live invoices that might already cover this job (same customer, ±21 days). */
export async function loadCoverCandidates(supabase: SupabaseClient, jobId: string): Promise<CoverCandidate[]> {
  const { data: job, error: jErr } = await supabase.from('jobs')
    .select('id, client_id, scheduled_date, completed_at, address, is_test').eq('id', jobId).maybeSingle()
  if (jErr) throw new Error(`Possible invoices (job): ${jErr.message}`)
  const j = job as { id: string; client_id: string | null; scheduled_date: string | null; completed_at: string | null; address: string | null; is_test: boolean } | null
  const date = (j?.scheduled_date ?? j?.completed_at ?? '').slice(0, 10)
  if (!j?.client_id || !date) return []

  const { data, error } = await supabase.from('invoices')
    .select('id, invoice_number, status, scheduled_clean_date, date_issued, created_at, service_address, job_id, base_price, discount, gst_included, invoice_items ( price ), job:jobs!invoices_job_id_fkey ( job_number )')
    .eq('client_id', j.client_id).is('deleted_at', null).eq('is_test', j.is_test)
  if (error) throw new Error(`Possible invoices: ${error.message}`)

  const rows = (data ?? []) as unknown as CoverRow[]
  return rankCoverCandidates({ id: j.id, date, address: j.address }, rows.map((r) => ({
    invoiceId: r.id,
    invoiceNumber: r.invoice_number ?? 'Invoice',
    status: r.status ?? 'draft',
    total: invoiceTotalInclGst(r),
    date: (r.scheduled_clean_date ?? r.date_issued ?? r.created_at).slice(0, 10),
    address: r.service_address,
    linkedJobId: r.job_id,
    linkedJobNumber: one(r.job)?.job_number ?? null,
  })))
}

// ── Bank payments ─────────────────────────────────────────────────

export interface BankLineInput {
  id: string
  date: string
  amount: number
  payee: string | null
  memo: string | null
  /** Already allocated to invoices (live allocations). */
  allocated: number
}

export interface BankCandidate extends BankLineInput {
  unallocated: number
  daysApart: number
}

/**
 * Incoming lines inside [from, to] whose amount, or whose unallocated
 * remainder, equals `amount` to the cent, and that still have that much
 * unallocated. Nearest to `anchor` first.
 */
export function rankBankCandidates(
  target: { amount: number; from: string; to: string; anchor: string },
  lines: BankLineInput[],
): BankCandidate[] {
  const want = round2(target.amount)
  if (want <= 0) return []
  return lines
    .map((l) => ({ ...l, unallocated: round2(Math.abs(l.amount) - l.allocated), daysApart: Math.abs(daysBetween(target.anchor, l.date)) }))
    .filter((l) => l.date >= target.from && l.date <= target.to)
    .filter((l) => l.unallocated >= want - 0.005)
    .filter((l) => Math.abs(round2(Math.abs(l.amount)) - want) < 0.005 || Math.abs(l.unallocated - want) < 0.005)
    .sort((a, b) => a.daysApart - b.daysApart)
}

export function shiftDays(ymd: string, days: number): string {
  const d = new Date(`${ymd.slice(0, 10)}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/**
 * The date window to search the bank for a payment:
 *   paid-no-money — ±45 days around the date it was marked paid (never past today);
 *   overdue       — from 45 days before it was due up to today.
 */
export function bankWindow(kind: 'paid' | 'overdue', anchor: string, today: string): { from: string; to: string } {
  const from = shiftDays(anchor, -BANK_WINDOW_DAYS)
  if (kind === 'overdue') return { from, to: today }
  const after = shiftDays(anchor, BANK_WINDOW_DAYS)
  return { from, to: after < today ? after : today }
}

/** Possible bank payments for an amount inside [from, to], nearest to `anchor` first. */
export async function loadBankCandidates(
  supabase: SupabaseClient,
  target: { amount: number; anchor: string; from: string; to: string },
): Promise<BankCandidate[]> {
  const { from, to } = target
  const { data: lines, error } = await supabase.from('bank_transactions')
    .select('id, txn_date, amount, payee, memo')
    .eq('direction', 'in').gte('txn_date', from).lte('txn_date', to)
  if (error) throw new Error(`Bank payments: ${error.message}`)
  const rows = (lines ?? []) as Array<{ id: string; txn_date: string; amount: number; payee: string | null; memo: string | null }>
  if (rows.length === 0) return []

  const { data: allocs, error: aErr } = await supabase.from('invoice_payment_allocations')
    .select('bank_transaction_id, amount_allocated').is('reversed_at', null)
    .in('bank_transaction_id', rows.map((r) => r.id))
  if (aErr) throw new Error(`Bank payments (allocations): ${aErr.message}`)
  const allocated = new Map<string, number>()
  for (const a of (allocs ?? []) as Array<{ bank_transaction_id: string; amount_allocated: number }>) {
    allocated.set(a.bank_transaction_id, (allocated.get(a.bank_transaction_id) ?? 0) + Number(a.amount_allocated ?? 0))
  }
  return rankBankCandidates({ amount: target.amount, from, to, anchor: target.anchor }, rows.map((r) => ({
    id: r.id, date: r.txn_date.slice(0, 10), amount: Number(r.amount ?? 0), payee: r.payee, memo: r.memo,
    allocated: round2(allocated.get(r.id) ?? 0),
  })))
}
