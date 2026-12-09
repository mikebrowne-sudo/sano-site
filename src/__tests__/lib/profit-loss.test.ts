import { buildProfitLoss, CONTRACTOR_COST_CATEGORY, findPayRunDuplicates, type PLPayRunRow } from '@/app/portal/finance/_lib/profit-loss'
import { payRunRow } from '@/app/portal/finance/_lib/profit-loss-data'

const RANGE = { from: '2026-04-01', to: '2026-06-30' }

describe('buildProfitLoss (cash basis)', () => {
  it('counts only paid income within the date_paid range', () => {
    const pl = buildProfitLoss({
      income: [
        { total: 1000, datePaid: '2026-05-10' },
        { total: 500, datePaid: '2026-06-29' },
        { total: 999, datePaid: null }, // unpaid — excluded
        { total: 777, datePaid: '2026-07-05' }, // out of range — excluded
      ],
      expenses: [],
      ...RANGE,
    })
    expect(pl.income).toBe(1500)
    expect(pl.incomeCount).toBe(2)
  })

  it('reads contractor cost of sales from wages_payroll expenses (bank-matched)', () => {
    const pl = buildProfitLoss({
      income: [{ total: 1000, datePaid: '2026-05-10' }],
      expenses: [
        { amount: 400, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-05-12' },
        { amount: 300, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-05-20' },
        { amount: 50, category: 'insurance', expenseDate: '2026-05-15' },
      ],
      ...RANGE,
    })
    expect(pl.costOfSales).toBe(700)
    expect(pl.costOfSalesCount).toBe(2)
    expect(pl.grossProfit).toBe(300)
    // operating excludes the contractor (wages) lines
    expect(pl.operatingExpensesTotal).toBe(50)
    expect(pl.operatingExpenses.map((l) => l.category)).toEqual(['insurance'])
    expect(pl.netProfit).toBe(250)
  })

  it('only counts expenses within the expense_date range', () => {
    const pl = buildProfitLoss({
      income: [{ total: 1000, datePaid: '2026-05-10' }],
      expenses: [
        { amount: 400, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-05-12' },
        { amount: 999, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-07-01' }, // out of range
      ],
      ...RANGE,
    })
    expect(pl.costOfSales).toBe(400)
  })

  it('exposes a money in / out / net cash tally that mirrors the statement', () => {
    const pl = buildProfitLoss({
      income: [{ total: 1000, datePaid: '2026-05-10' }],
      expenses: [
        { amount: 400, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-05-12' },
        { amount: 50, category: 'insurance', expenseDate: '2026-05-15' },
      ],
      ...RANGE,
    })
    expect(pl.moneyIn).toBe(1000)
    expect(pl.moneyOut).toBe(450) // contractor 400 + operating 50
    expect(pl.netCash).toBe(550)
    expect(pl.netCash).toBe(pl.netProfit) // tally reconciles to net profit
  })

  it('puts capex / owner equity below the line, never in net profit or money out', () => {
    const pl = buildProfitLoss({
      income: [{ total: 1000, datePaid: '2026-05-10' }],
      expenses: [
        { amount: 100, category: 'marketing', expenseDate: '2026-05-15' },
        { amount: 3000, category: 'owner_equity', expenseDate: '2026-05-20' },
        { amount: 2000, category: 'capital_expense', expenseDate: '2026-05-22' },
      ],
      ...RANGE,
    })
    expect(pl.operatingExpensesTotal).toBe(100)
    expect(pl.netProfit).toBe(900) // 1000 - 100, capex/equity excluded
    expect(pl.moneyOut).toBe(100) // below-line not in money out
    expect(pl.belowLineTotal).toBe(5000)
    expect(pl.belowLine.map((l) => l.category).sort()).toEqual(['capital_expense', 'owner_equity'])
  })

  it('matches the live figures (bank-matched contractor cost)', () => {
    const pl = buildProfitLoss({
      income: [{ total: 13400, datePaid: '2026-05-10' }],
      expenses: [
        { amount: 7450.01, category: CONTRACTOR_COST_CATEGORY, expenseDate: '2026-05-12' },
        { amount: 301.32, category: 'insurance', expenseDate: '2026-05-15' },
        { amount: 179, category: 'software_subscriptions', expenseDate: '2026-05-16' },
        { amount: 67.73, category: 'marketing', expenseDate: '2026-05-17' },
        { amount: 2698, category: 'cpax', expenseDate: '2026-05-18' },
        { amount: 3000, category: 'owner_equity', expenseDate: '2026-05-20' },
      ],
      ...RANGE,
    })
    expect(pl.income).toBe(13400)
    expect(pl.costOfSales).toBe(7450.01)
    expect(pl.grossProfit).toBe(5949.99)
    expect(pl.operatingExpensesTotal).toBe(3246.05)
    expect(pl.netProfit).toBe(2703.94)
    expect(pl.moneyOut).toBe(10696.06)
    expect(pl.belowLineTotal).toBe(3000)
  })
})

describe('buildProfitLoss — contractor cost from remittances', () => {
  it('counts paid remittances in range as cost of sales', () => {
    const pl = buildProfitLoss({
      income: [{ total: 5000, datePaid: '2026-05-10' }],
      expenses: [],
      remittances: [
        { amount: 1220, paymentDate: '2026-05-08' },
        { amount: 830, paymentDate: '2026-05-26' },
        { amount: 999, paymentDate: '2026-07-02' }, // out of range
        { amount: 50, paymentDate: null },          // unpaid
      ],
      ...RANGE,
    })
    expect(pl.remittancesTotal).toBe(2050)
    expect(pl.remittancesCount).toBe(2)
    expect(pl.costOfSales).toBe(2050)
    expect(pl.grossProfit).toBe(2950)
  })

  it('drops a contractor_payment expense that duplicates a remittance (same cents, within 5 days)', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [
        { amount: 1172.5, category: 'contractor_payment', expenseDate: '2026-06-16' }, // dup of 06-15 remittance
        { amount: 700, category: 'contractor_payment', expenseDate: '2026-06-08' },    // paid outside remittances
        { amount: 1220, category: 'contractor_payment', expenseDate: '2026-06-28' },   // same amount, too far away
      ],
      remittances: [
        { amount: 1172.5, paymentDate: '2026-06-15' },
        { amount: 1220, paymentDate: '2026-06-01' },
      ],
      ...RANGE,
    })
    expect(pl.duplicatesExcludedCount).toBe(1)
    expect(pl.duplicatesExcludedTotal).toBe(1172.5)
    expect(pl.otherContractorTotal).toBe(1920)
    expect(pl.costOfSales).toBe(2392.5 + 1920)
  })

  it('matches one-to-one: two identical expenses vs one remittance leaves one counted', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [
        { amount: 500, category: 'contractor_payment', expenseDate: '2026-05-10' },
        { amount: 500, category: 'contractor_payment', expenseDate: '2026-05-11' },
      ],
      remittances: [{ amount: 500, paymentDate: '2026-05-10' }],
      ...RANGE,
    })
    expect(pl.duplicatesExcludedCount).toBe(1)
    expect(pl.otherContractorCount).toBe(1)
    expect(pl.costOfSales).toBe(1000)
  })

  it('matches across a period boundary but only excludes the in-range half', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [{ amount: 300, category: 'contractor_payment', expenseDate: '2026-07-01' }],
      remittances: [{ amount: 300, paymentDate: '2026-06-30' }],
      ...RANGE,
    })
    expect(pl.remittancesTotal).toBe(300)
    expect(pl.otherContractorTotal).toBe(0) // the July expense is out of range anyway
    const july = buildProfitLoss({
      income: [],
      expenses: [{ amount: 300, category: 'contractor_payment', expenseDate: '2026-07-01' }],
      remittances: [{ amount: 300, paymentDate: '2026-06-30' }],
      from: '2026-07-01', to: '2026-07-31',
    })
    expect(july.costOfSales).toBe(0) // not double counted in July either
    expect(july.duplicatesExcludedTotal).toBe(300)
  })

  it('puts employee wages in operating expenses, not cost of sales', () => {
    const pl = buildProfitLoss({
      income: [{ total: 1000, datePaid: '2026-05-10' }],
      expenses: [{ amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-12' }],
      ...RANGE,
    })
    expect(pl.costOfSales).toBe(0)
    expect(pl.operatingExpenses.map((l) => l.category)).toEqual(['wages_payroll'])
    expect(pl.netProfit).toBe(494.5)
  })
})

describe('buildProfitLoss — employee wages from paid pay runs', () => {
  // Carol: $600 gross, $94.50 PAYE → $505.50 net. Mileage paid with some runs.
  const run = (payDate: string, mileage = 0, ksEmployer = 0): PLPayRunRow => ({
    payDate, wageCost: 600 + ksEmployer, mileage, transferred: 505.5 + mileage,
  })

  it('counts wages at employer cost (gross + employer KiwiSaver) and mileage as its own line', () => {
    const pl = buildProfitLoss({
      income: [{ total: 5000, datePaid: '2026-05-10' }],
      expenses: [],
      payRuns: [run('2026-05-04', 0, 21), run('2026-05-11', 124.8), run('2026-07-06')], // last is out of range
      ...RANGE,
    })
    expect(pl.payrollWagesTotal).toBe(1221)
    expect(pl.payrollRunsCount).toBe(2)
    expect(pl.payrollMileageTotal).toBe(124.8)
    const wages = pl.operatingExpenses.find((l) => l.category === 'wages_payroll')!
    const mileage = pl.operatingExpenses.find((l) => l.category === 'mileage_reimbursement')!
    expect(wages.total).toBe(1221)
    expect(mileage.total).toBe(124.8)
    expect(mileage.label).toBe('Mileage reimbursement (employees)')
    expect(pl.costOfSales).toBe(0) // wages are never cost of sales
    expect(pl.netProfit).toBe(round(5000 - 1221 - 124.8))
    expect(pl.moneyOut).toBe(round(1221 + 124.8))
  })

  it('drops a wages expense that is a pay run\'s bank transfer (net + mileage, within 5 days)', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [
        { amount: 822.66, category: 'wages_payroll', expenseDate: '2026-05-11' }, // 505.50 + 317.16 mileage
        { amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-20' },  // 2 days after the 18th run
      ],
      payRuns: [run('2026-05-11', 317.16), run('2026-05-18')],
      ...RANGE,
    })
    expect(pl.wageDuplicatesExcludedCount).toBe(2)
    expect(pl.wageDuplicatesExcludedTotal).toBe(1328.16)
    expect(pl.operatingExpenses.find((l) => l.category === 'wages_payroll')!.total).toBe(1200) // runs only
  })

  it('matches one transfer covering every run paid that day (two weeks in one payment)', () => {
    // Live case: 7 Sep 2026 — $1,501.20 = 505.50 + (505.50 + 490.20 mileage).
    const pl = buildProfitLoss({
      income: [],
      expenses: [{ amount: 1501.2, category: 'wages_payroll', expenseDate: '2026-09-07' }],
      payRuns: [run('2026-09-07'), run('2026-09-07', 490.2)],
      from: '2026-09-01', to: '2026-09-30',
    })
    expect(pl.wageDuplicatesExcludedCount).toBe(1)
    expect(pl.payrollWagesTotal).toBe(1200)
    expect(pl.payrollMileageTotal).toBe(490.2)
    expect(pl.moneyOut).toBe(1690.2) // gross 1200 + mileage 490.20 — not + 1501.20 again
  })

  it('keeps a wages expense that matches no pay run (pay outside payroll), on the same wages line', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [
        { amount: 300, category: 'wages_payroll', expenseDate: '2026-05-12' },    // no run of $300
        { amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-25' },  // 14 days from the run — too far
      ],
      payRuns: [run('2026-05-11')],
      ...RANGE,
    })
    expect(pl.wageDuplicatesExcludedCount).toBe(0)
    const wages = pl.operatingExpenses.find((l) => l.category === 'wages_payroll')!
    expect(wages.total).toBe(1405.5) // 600 run + 300 + 505.50
    expect(wages.count).toBe(3)
  })

  it('is one-to-one: two identical expenses against one run leaves one counted', () => {
    const dups = findPayRunDuplicates(
      [
        { amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-11' },
        { amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-12' },
      ],
      [run('2026-05-11')],
    )
    expect(Array.from(dups)).toEqual([0])
  })

  it('only matches wages expenses — a contractor payment of the same amount is untouched', () => {
    const dups = findPayRunDuplicates(
      [{ amount: 505.5, category: 'contractor_payment', expenseDate: '2026-05-11' }],
      [run('2026-05-11')],
    )
    expect(dups.size).toBe(0)
  })

  it('without pay runs, wages expenses behave exactly as before', () => {
    const pl = buildProfitLoss({
      income: [],
      expenses: [{ amount: 505.5, category: 'wages_payroll', expenseDate: '2026-05-12' }],
      ...RANGE,
    })
    expect(pl.operatingExpensesTotal).toBe(505.5)
    expect(pl.payrollWagesTotal).toBe(0)
  })
})

describe('payRunRow — one paid run from its lines', () => {
  it('wage cost = gross + employer KiwiSaver; transferred = net + mileage', () => {
    expect(payRunRow({
      pay_date: '2026-07-27',
      pay_run_lines: [{ gross_pay: 600, kiwisaver_employer: 21, net_pay: 484.5, mileage_reimbursement: 0 }],
    })).toEqual({ payDate: '2026-07-27', wageCost: 621, mileage: 0, transferred: 484.5 })
  })

  it('a mileage-only run has no wage cost', () => {
    expect(payRunRow({
      pay_date: '2026-11-16',
      pay_run_lines: [{ gross_pay: 0, kiwisaver_employer: 0, net_pay: 0, mileage_reimbursement: 548.64 }],
    })).toEqual({ payDate: '2026-11-16', wageCost: 0, mileage: 548.64, transferred: 548.64 })
  })
})

function round(n: number): number {
  return Math.round(n * 100) / 100
}
