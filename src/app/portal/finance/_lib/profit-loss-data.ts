// Shared loader for the cash-basis P&L inputs. Every surface that builds a
// P&L (statement page, P&L CSV, dashboard series, accountant pack) loads
// through here so they can never disagree on what counts as income or cost.
//
//   • income       — paid, non-deleted, non-test invoices at the GST-inclusive
//                    amount received (computeDocumentTotals, same as the PDF)
//   • expenses     — the Expenses table
//   • remittances  — contractor remittances with a payment date; amount = the
//                    sum of their frozen items (same as the reconcile screen)
//   • payRuns      — PAID employee pay runs, summed over their lines (wages at
//                    employer cost, mileage, and the net + mileage transferred)
//
// Optional window bounds the queries. Expenses, remittances and pay runs are
// padded by the match window so duplicate matching still works across the edge.

import type { SupabaseClient } from '@supabase/supabase-js'
import { computeDocumentTotals } from '@/lib/doc-totals'
import {
  PAY_RUN_MATCH_DAYS,
  REMITTANCE_MATCH_DAYS,
  type PLExpenseRow,
  type PLIncomeRow,
  type PLPayRunRow,
  type PLRemittanceRow,
} from './profit-loss'

export interface ProfitLossInputs {
  income: PLIncomeRow[]
  expenses: PLExpenseRow[]
  remittances: PLRemittanceRow[]
  payRuns: PLPayRunRow[]
}

function shiftDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const r2 = (n: number) => Math.round(n * 100) / 100

/** One paid pay run's lines → its P&L row. */
export function payRunRow(run: {
  pay_date?: string | null
  pay_run_lines?: Array<{ gross_pay: number | null; kiwisaver_employer: number | null; net_pay: number | null; mileage_reimbursement: number | null }> | null
}): PLPayRunRow {
  const lines = run.pay_run_lines ?? []
  const sum = (k: 'gross_pay' | 'kiwisaver_employer' | 'net_pay' | 'mileage_reimbursement') =>
    lines.reduce((s, l) => s + Number(l[k] ?? 0), 0)
  return {
    payDate: run.pay_date ?? null,
    wageCost: r2(sum('gross_pay') + sum('kiwisaver_employer')),
    mileage: r2(sum('mileage_reimbursement')),
    transferred: r2(sum('net_pay') + sum('mileage_reimbursement')),
  }
}

/** GST-inclusive invoice total from the stored line fields. */
export function invoiceInclusiveTotal(i: {
  base_price?: number | null
  discount?: number | null
  gst_included?: boolean | null
  invoice_items?: Array<{ price: number | null }> | null
}): number {
  const items = (i.invoice_items ?? []).reduce((s, it) => s + Number(it.price ?? 0), 0)
  const lineTotal = Number(i.base_price ?? 0) + items - Number(i.discount ?? 0)
  return Math.round(computeDocumentTotals(lineTotal, !!i.gst_included).total * 100) / 100
}

export async function loadProfitLossInputs(
  supabase: SupabaseClient,
  window?: { from: string; to: string },
): Promise<ProfitLossInputs> {
  let invQ = supabase
    .from('invoices')
    .select('base_price, discount, gst_included, date_paid, invoice_items ( price )')
    .eq('status', 'paid')
    .is('deleted_at', null)
    .not('is_test', 'is', true)
  let expQ = supabase.from('expenses').select('amount, category, expense_date')
  let remQ = supabase
    .from('contractor_remittances')
    .select('payment_date, contractor_remittance_items ( amount )')
    .not('payment_date', 'is', null)
  let payQ = supabase
    .from('pay_runs')
    .select('pay_date, pay_run_lines ( gross_pay, kiwisaver_employer, net_pay, mileage_reimbursement )')
    .eq('kind', 'employee')
    .eq('status', 'paid')
    .not('pay_date', 'is', null)

  if (window) {
    const pad = Math.max(REMITTANCE_MATCH_DAYS, PAY_RUN_MATCH_DAYS)
    const padFrom = shiftDays(window.from, -pad)
    const padTo = shiftDays(window.to, pad)
    invQ = invQ.gte('date_paid', window.from).lte('date_paid', window.to)
    expQ = expQ.gte('expense_date', padFrom).lte('expense_date', padTo)
    remQ = remQ.gte('payment_date', padFrom).lte('payment_date', padTo)
    payQ = payQ.gte('pay_date', padFrom).lte('pay_date', padTo)
  }

  const [{ data: inv }, { data: exp }, { data: rem }, { data: pay }] = await Promise.all([invQ, expQ, remQ, payQ])

  const income: PLIncomeRow[] = ((inv ?? []) as Array<Record<string, unknown>>).map((i) => ({
    total: invoiceInclusiveTotal(i as Parameters<typeof invoiceInclusiveTotal>[0]),
    datePaid: (i.date_paid as string | null) ?? null,
  }))
  const expenses: PLExpenseRow[] = ((exp ?? []) as Array<Record<string, unknown>>).map((e) => ({
    amount: Number(e.amount ?? 0),
    category: (e.category as string | null) ?? null,
    expenseDate: (e.expense_date as string | null) ?? null,
  }))
  const remittances: PLRemittanceRow[] = ((rem ?? []) as Array<Record<string, unknown>>).map((r) => {
    const items = (r.contractor_remittance_items ?? []) as Array<{ amount: number | null }>
    return {
      amount: Math.round(items.reduce((s, it) => s + Number(it.amount ?? 0), 0) * 100) / 100,
      paymentDate: (r.payment_date as string | null) ?? null,
    }
  })

  const payRuns: PLPayRunRow[] = ((pay ?? []) as Array<Record<string, unknown>>).map((r) =>
    payRunRow(r as Parameters<typeof payRunRow>[0]))

  return { income, expenses, remittances, payRuns }
}
