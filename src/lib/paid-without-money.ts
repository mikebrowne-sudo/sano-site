// Paid, but no money found — invoices marked PAID with no payment matched
// from the bank, no card payment and no confirmation that it was paid some
// other way. On 10 Dec 2026 there were exactly five (INV-0073, 0076, 0372,
// 0475, 0502): marked paid by hand, but the money never reached the business
// account. Some were never paid at all.
//
// Each one is resolved on the invoice page:
//   - "Paid outside the bank" (cash, a personal account…) → records how, and
//     the invoice drops off this list (audit row PAID_OUTSIDE_BANK_ACTION)
//   - "Mark as unpaid" → back to owing, so it can be chased
//   - or matching the bank payment on the Reconcile page (an allocation)

import type { SupabaseClient } from '@supabase/supabase-js'
import { invoiceTotalInclGst, type InvoiceAmountFields } from './invoice-balance'
import { daysBetween } from './unbilled-jobs'

export const PAID_OUTSIDE_BANK_ACTION = 'invoice.paid_outside_bank'

/**
 * Only judge invoices paid at least this many days before the latest bank
 * line we have: money marked paid today may simply not be imported yet.
 */
export const BANK_LAG_DAYS = 3

export const PAID_OUTSIDE_BANK_HOW = {
  cash: 'Paid in cash',
  personal_account: 'Paid into a personal bank account',
  other: 'Paid another way',
} as const
export type PaidOutsideBankHow = keyof typeof PAID_OUTSIDE_BANK_HOW

export interface PaidNoMoneyInput {
  status: string | null
  date_paid: string | null
  stripe_payment_intent_id: string | null
  autopay_status: string | null
  hasAllocation: boolean
  confirmedOutsideBank: boolean
}

/** Pure rule. `lastBankDate` = latest bank_transactions.txn_date (null = no feed). */
export function isPaidWithoutMoney(i: PaidNoMoneyInput, lastBankDate: string | null): boolean {
  if (i.status !== 'paid') return false
  if (i.hasAllocation || i.confirmedOutsideBank) return false
  // Card payments (Stripe checkout / direct debit) are matched via payouts.
  if (i.stripe_payment_intent_id || i.autopay_status === 'succeeded') return false
  if (!lastBankDate) return false
  if (i.date_paid && daysBetween(i.date_paid, lastBankDate) < BANK_LAG_DAYS) return false
  return true
}

export interface PaidNoMoney {
  invoiceId: string
  invoiceNumber: string
  clientName: string
  clientPhone: string | null
  address: string | null
  total: number
  datePaid: string | null
  /** Never actually sent to the customer (no issue date). */
  neverIssued: boolean
}

type Row = InvoiceAmountFields & {
  id: string
  invoice_number: string | null
  status: string | null
  date_paid: string | null
  date_issued: string | null
  service_address: string | null
  stripe_payment_intent_id: string | null
  autopay_status: string | null
  clients: { name: string | null; phone: string | null } | Array<{ name: string | null; phone: string | null }> | null
}

export async function loadPaidWithoutMoney(supabase: SupabaseClient, scope: 'live' | 'test' = 'live'): Promise<PaidNoMoney[]> {
  const [paid, allocs, lastBank, confirmed] = await Promise.all([
    supabase.from('invoices')
      .select('id, invoice_number, status, date_paid, date_issued, service_address, stripe_payment_intent_id, autopay_status, base_price, discount, gst_included, invoice_items ( price ), clients ( name, phone )')
      .is('deleted_at', null).eq('is_test', scope === 'test').eq('status', 'paid'),
    // All live allocations (a few hundred rows) — cheaper and safer than an
    // .in() over every paid invoice id.
    supabase.from('invoice_payment_allocations').select('invoice_id').is('reversed_at', null),
    supabase.from('bank_transactions').select('txn_date').order('txn_date', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('audit_log').select('entity_id').eq('action', PAID_OUTSIDE_BANK_ACTION),
  ])
  if (paid.error) throw new Error(`Paid-no-money: ${paid.error.message}`)
  if (allocs.error) throw new Error(`Paid-no-money (allocations): ${allocs.error.message}`)

  const allocated = new Set(((allocs.data ?? []) as Array<{ invoice_id: string }>).map((a) => a.invoice_id))
  const confirmedIds = new Set(((confirmed.data ?? []) as Array<{ entity_id: string | null }>).map((a) => a.entity_id).filter(Boolean) as string[])
  const lastBankDate = (lastBank.data as { txn_date?: string } | null)?.txn_date ?? null

  const out: PaidNoMoney[] = []
  for (const r of (paid.data ?? []) as unknown as Row[]) {
    if (!isPaidWithoutMoney({
      status: r.status,
      date_paid: r.date_paid,
      stripe_payment_intent_id: r.stripe_payment_intent_id,
      autopay_status: r.autopay_status,
      hasAllocation: allocated.has(r.id),
      confirmedOutsideBank: confirmedIds.has(r.id),
    }, lastBankDate)) continue
    const client = Array.isArray(r.clients) ? r.clients[0] ?? null : r.clients
    out.push({
      invoiceId: r.id,
      invoiceNumber: r.invoice_number ?? '—',
      clientName: client?.name ?? 'No client',
      clientPhone: client?.phone?.trim() || null,
      address: r.service_address,
      total: invoiceTotalInclGst(r),
      datePaid: r.date_paid,
      neverIssued: !r.date_issued,
    })
  }
  return out.sort((a, b) => (a.datePaid ?? '').localeCompare(b.datePaid ?? ''))
}
