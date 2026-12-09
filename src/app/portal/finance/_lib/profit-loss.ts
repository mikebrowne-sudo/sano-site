// Cash-basis Profit & Loss builder.
//
// "Cash basis" = we count money when it actually moves:
//   • Income → invoices marked paid, by their date_paid, at the GST-inclusive
//     amount actually received (a GST-exclusive invoice adds 15% on top).
//   • Contractor cost → PAID contractor remittances, by payment date. Since
//     Aug 2026 remittances are the record of contractor pay; they are no
//     longer re-keyed as expenses (the reconcile screen marks those bank
//     debits "paid via remittance").
//   • Employee wages → PAID employee pay runs, by pay date, at the employer's
//     cost (gross pay incl. holiday pay + employer KiwiSaver). Mileage paid
//     through a pay run is its own operating line. PAYE sent to IRD stays
//     below the line (it is already inside gross, so counting it would double).
//   • Everything else out → the Expenses table, by expense_date.
//
// Some pay runs were ALSO keyed as `wages_payroll` expenses (the bank
// transfer: net pay + mileage). A wages expense that matches the transfer of a
// paid pay run — or of all the runs paid on one date, when two weeks went in
// one payment — within PAY_RUN_MATCH_DAYS is that pay run keyed twice and is
// dropped. Unmatched wages expenses (pay outside payroll) still count.
//
// Before August many remittances WERE also keyed as `contractor_payment`
// expenses. To avoid double counting, a contractor_payment expense that
// matches a remittance (same amount to the cent, dated within
// REMITTANCE_MATCH_DAYS) is treated as that remittance and dropped. Unmatched
// contractor_payment expenses (people paid outside the remittance flow) still
// count as cost of sales.
//
// Expenses are bucketed three ways:
//   1. contractor_payment (unmatched) → cost of sales, alongside remittances
//   2. accountantConfirm categories (capital_expense, owner equity/loan/drawings,
//      IRD payments) → "below the line": never in net profit.
//   3. everything else → operating expenses (incl. employee wages)
//
// Figures are GST-inclusive (the cash that moved). This is a working
// management P&L, not a filed financial statement.

import { expenseCategoryLabel, isAccountantConfirmCategory } from '@/lib/expense-categories'

/** Expense category whose entries are contractor payments (cost of sales). */
export const CONTRACTOR_COST_CATEGORY = 'contractor_payment'

/** A contractor_payment expense within this many days of a remittance of the
 *  identical amount is the same payment keyed twice. */
export const REMITTANCE_MATCH_DAYS = 5

/** Expense category for employee wages (operating, never cost of sales). */
export const WAGES_CATEGORY = 'wages_payroll'

/** Operating line for employee mileage reimbursed through pay runs. */
export const MILEAGE_LINE = 'mileage_reimbursement'

/** A wages expense within this many days of a pay run's bank transfer of the
 *  identical amount is the same payment keyed twice. */
export const PAY_RUN_MATCH_DAYS = 5

/** Labels for P&L lines that aren't expense categories. */
const LINE_LABELS: Record<string, string> = {
  [MILEAGE_LINE]: 'Mileage reimbursement (employees)',
}

export interface PLIncomeRow {
  total: number
  datePaid: string | null
}
export interface PLExpenseRow {
  amount: number
  category: string | null
  expenseDate: string | null
}
/** A paid contractor remittance (total of its items, by payment date). */
export interface PLRemittanceRow {
  amount: number
  paymentDate: string | null
}
/** A PAID employee pay run, summed over its lines, by pay date. */
export interface PLPayRunRow {
  payDate: string | null
  /** Employer's wage cost: gross pay (incl. holiday pay) + employer KiwiSaver. */
  wageCost: number
  /** Mileage reimbursed through the run. */
  mileage: number
  /** What left the bank: net pay + mileage. Used to spot wages keyed twice. */
  transferred: number
}

export interface PLCategoryLine {
  category: string
  label: string
  total: number
  count: number
}

export interface ProfitLoss {
  income: number
  incomeCount: number
  costOfSales: number
  costOfSalesCount: number
  /** Contractor remittances paid in the period. */
  remittancesTotal: number
  remittancesCount: number
  /** contractor_payment expenses NOT matched to a remittance. */
  otherContractorTotal: number
  otherContractorCount: number
  /** contractor_payment expenses in the period dropped as duplicates of a remittance. */
  duplicatesExcludedTotal: number
  duplicatesExcludedCount: number
  /** Employer wage cost from paid pay runs in the period (inside operating expenses). */
  payrollWagesTotal: number
  payrollRunsCount: number
  /** Mileage reimbursed through paid pay runs in the period (inside operating expenses). */
  payrollMileageTotal: number
  /** wages_payroll expenses in the period dropped as duplicates of a pay run. */
  wageDuplicatesExcludedTotal: number
  wageDuplicatesExcludedCount: number
  grossProfit: number
  operatingExpenses: PLCategoryLine[]
  operatingExpensesTotal: number
  netProfit: number
  // "Everything marked as paid" cash tally — mirrors the statement:
  moneyIn: number
  moneyOut: number
  netCash: number
  // Surfaced separately, never in net profit:
  belowLine: PLCategoryLine[]
  belowLineTotal: number
  grossMarginPct: number
  netMarginPct: number
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

function inRange(d: string | null, from: string, to: string): boolean {
  return !!d && d >= from && d <= to
}

function dayDiff(a: string, b: string): number {
  return Math.abs(Date.parse(`${a.slice(0, 10)}T00:00:00Z`) - Date.parse(`${b.slice(0, 10)}T00:00:00Z`)) / 86_400_000
}

function toLines(map: Map<string, { total: number; count: number }>): PLCategoryLine[] {
  return Array.from(map.entries())
    .map(([category, v]) => ({ category, label: LINE_LABELS[category] ?? expenseCategoryLabel(category), total: round2(v.total), count: v.count }))
    .sort((a, b) => b.total - a.total)
}

/**
 * Indexes (into `expenses`) of contractor_payment expenses that duplicate a
 * remittance. Greedy one-to-one: each remittance absorbs at most one expense,
 * the closest-dated one with the identical amount. Runs over ALL rows (not
 * just the period) so a pair straddling a period boundary still matches.
 */
export function findRemittanceDuplicates(expenses: PLExpenseRow[], remittances: PLRemittanceRow[]): Set<number> {
  const dup = new Set<number>()
  for (const r of remittances) {
    if (!r.paymentDate) continue
    const cents = Math.round(r.amount * 100)
    let best = -1
    let bestDiff = Infinity
    expenses.forEach((e, i) => {
      if (dup.has(i) || e.category !== CONTRACTOR_COST_CATEGORY || !e.expenseDate) return
      if (Math.round(e.amount * 100) !== cents) return
      const diff = dayDiff(e.expenseDate, r.paymentDate as string)
      if (diff <= REMITTANCE_MATCH_DAYS && diff < bestDiff) { best = i; bestDiff = diff }
    })
    if (best >= 0) dup.add(best)
  }
  return dup
}

/**
 * Indexes (into `expenses`) of wages_payroll expenses that duplicate a paid
 * pay run's bank transfer (net + mileage). A candidate is one run, or every
 * run paid on one date together — two weeks paid in one transfer is keyed as a
 * single expense. One-to-one: a run absorbs at most one expense, and the
 * closest-dated candidate wins. Runs over ALL rows so a pair straddling a
 * period boundary still matches.
 */
export function findPayRunDuplicates(expenses: PLExpenseRow[], payRuns: PLPayRunRow[]): Set<number> {
  const candidates: Array<{ runs: number[]; date: string; cents: number }> = []
  const byDate = new Map<string, number[]>()
  payRuns.forEach((r, i) => {
    if (!r.payDate || r.transferred <= 0) return
    candidates.push({ runs: [i], date: r.payDate, cents: Math.round(r.transferred * 100) })
    byDate.set(r.payDate, [...(byDate.get(r.payDate) ?? []), i])
  })
  byDate.forEach((runs, date) => {
    if (runs.length < 2) return
    candidates.push({ runs, date, cents: Math.round(runs.reduce((s, i) => s + payRuns[i].transferred, 0) * 100) })
  })

  const dup = new Set<number>()
  const usedRuns = new Set<number>()
  expenses.forEach((e, ei) => {
    if (e.category !== WAGES_CATEGORY || !e.expenseDate) return
    const cents = Math.round(e.amount * 100)
    let best = -1
    let bestDiff = Infinity
    candidates.forEach((c, ci) => {
      if (c.cents !== cents || c.runs.some((r) => usedRuns.has(r))) return
      const diff = dayDiff(e.expenseDate as string, c.date)
      if (diff <= PAY_RUN_MATCH_DAYS && diff < bestDiff) { best = ci; bestDiff = diff }
    })
    if (best >= 0) {
      dup.add(ei)
      candidates[best].runs.forEach((r) => usedRuns.add(r))
    }
  })
  return dup
}

export function buildProfitLoss(args: {
  income: PLIncomeRow[]
  expenses: PLExpenseRow[]
  remittances?: PLRemittanceRow[]
  payRuns?: PLPayRunRow[]
  from: string
  to: string
}): ProfitLoss {
  const { from, to } = args
  const allRemittances = args.remittances ?? []
  const allPayRuns = args.payRuns ?? []

  const payRuns = allPayRuns.filter((r) => inRange(r.payDate, from, to))
  const payrollWagesTotal = round2(payRuns.reduce((s, r) => s + (r.wageCost ?? 0), 0))
  const payrollRunsCount = payRuns.filter((r) => r.wageCost > 0).length
  const payrollMileageTotal = round2(payRuns.reduce((s, r) => s + (r.mileage ?? 0), 0))
  const payrollMileageCount = payRuns.filter((r) => r.mileage > 0).length
  const wageDuplicates = findPayRunDuplicates(args.expenses, allPayRuns)

  const income = args.income.filter((r) => inRange(r.datePaid, from, to))
  const incomeTotal = round2(income.reduce((s, r) => s + (r.total ?? 0), 0))

  const remittances = allRemittances.filter((r) => inRange(r.paymentDate, from, to))
  const remittancesTotal = round2(remittances.reduce((s, r) => s + (r.amount ?? 0), 0))

  const duplicates = findRemittanceDuplicates(args.expenses, allRemittances)

  // Bucket in-range expenses: cost of sales / operating / below-line.
  let otherContractorTotal = 0
  let otherContractorCount = 0
  let duplicatesExcludedTotal = 0
  let duplicatesExcludedCount = 0
  let wageDuplicatesExcludedTotal = 0
  let wageDuplicatesExcludedCount = 0
  const operating = new Map<string, { total: number; count: number }>()
  const below = new Map<string, { total: number; count: number }>()

  args.expenses.forEach((e, i) => {
    if (!inRange(e.expenseDate, from, to)) return
    const cat = e.category ?? 'other'
    const amt = e.amount ?? 0
    if (cat === WAGES_CATEGORY && wageDuplicates.has(i)) {
      wageDuplicatesExcludedTotal += amt
      wageDuplicatesExcludedCount += 1
      return
    }
    if (cat === CONTRACTOR_COST_CATEGORY) {
      if (duplicates.has(i)) {
        duplicatesExcludedTotal += amt
        duplicatesExcludedCount += 1
      } else {
        otherContractorTotal += amt
        otherContractorCount += 1
      }
      return
    }
    const bucket = isAccountantConfirmCategory(cat) ? below : operating
    const prev = bucket.get(cat) ?? { total: 0, count: 0 }
    bucket.set(cat, { total: prev.total + amt, count: prev.count + 1 })
  })

  // Paid pay runs: wages join any un-duplicated wages expenses on one line;
  // mileage gets its own line.
  if (payrollWagesTotal > 0) {
    const prev = operating.get(WAGES_CATEGORY) ?? { total: 0, count: 0 }
    operating.set(WAGES_CATEGORY, { total: prev.total + payrollWagesTotal, count: prev.count + payrollRunsCount })
  }
  if (payrollMileageTotal > 0) {
    operating.set(MILEAGE_LINE, { total: payrollMileageTotal, count: payrollMileageCount })
  }

  otherContractorTotal = round2(otherContractorTotal)
  const costOfSales = round2(remittancesTotal + otherContractorTotal)
  const costOfSalesCount = remittances.length + otherContractorCount
  const grossProfit = round2(incomeTotal - costOfSales)

  const operatingExpenses = toLines(operating)
  const operatingExpensesTotal = round2(operatingExpenses.reduce((s, l) => s + l.total, 0))
  const netProfit = round2(grossProfit - operatingExpensesTotal)

  const belowLine = toLines(below)
  const belowLineTotal = round2(belowLine.reduce((s, l) => s + l.total, 0))

  const moneyOut = round2(costOfSales + operatingExpensesTotal)

  return {
    income: incomeTotal,
    incomeCount: income.length,
    costOfSales,
    costOfSalesCount,
    remittancesTotal,
    remittancesCount: remittances.length,
    otherContractorTotal,
    otherContractorCount,
    duplicatesExcludedTotal: round2(duplicatesExcludedTotal),
    duplicatesExcludedCount,
    payrollWagesTotal,
    payrollRunsCount,
    payrollMileageTotal,
    wageDuplicatesExcludedTotal: round2(wageDuplicatesExcludedTotal),
    wageDuplicatesExcludedCount,
    grossProfit,
    operatingExpenses,
    operatingExpensesTotal,
    netProfit,
    moneyIn: incomeTotal,
    moneyOut,
    netCash: round2(incomeTotal - moneyOut),
    belowLine,
    belowLineTotal,
    grossMarginPct: incomeTotal > 0 ? Math.round((grossProfit / incomeTotal) * 100) : 0,
    netMarginPct: incomeTotal > 0 ? Math.round((netProfit / incomeTotal) * 100) : 0,
  }
}
