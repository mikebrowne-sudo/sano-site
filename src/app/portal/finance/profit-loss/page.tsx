import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { ArrowLeft, Info } from 'lucide-react'
import { isFinanceUser } from '@/lib/is-admin'
import { notFound } from 'next/navigation'
import { PeriodFilter } from '../_components/PeriodFilter'
import { resolvePeriod } from '../_lib/periods'
import { buildProfitLoss } from '../_lib/profit-loss'
import { loadProfitLossInputs } from '../_lib/profit-loss-data'
import clsx from 'clsx'

export const dynamic = 'force-dynamic'

function fmt(n: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)
}

function fmtRange(from: string, to: string) {
  const f = new Date(from).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
  const t = new Date(to).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
  return `${f} – ${t}`
}

export default async function ProfitLossPage({
  searchParams,
}: {
  searchParams: { period?: string; from?: string; to?: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isFinanceUser(user)) notFound()

  const periodKey = searchParams.period ?? 'ytd'
  const { from, to } = resolvePeriod(periodKey, searchParams.from, searchParams.to)

  // Cash basis — the shared loader defines income / contractor cost / expenses
  // for every P&L surface; the builder owns bucketing + duplicate matching.
  const inputs = await loadProfitLossInputs(supabase, { from, to })
  const pl = buildProfitLoss({ ...inputs, from, to })

  return (
    <div className="tnum max-w-3xl">
      <Link href="/portal/finance" className="inline-flex items-center gap-1.5 text-sm text-sage-600 hover:text-sage-800 transition-colors mb-4"><ArrowLeft size={14} /> Finance</Link>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-2">
        <h1 className="text-3xl tracking-tight font-bold text-sage-800">Profit &amp; Loss</h1>
        <a href={`/api/finance/profit-loss-csv?period=${periodKey}&from=${from}&to=${to}`} className="inline-flex items-center gap-1.5 border border-sage-200 text-sage-700 px-3 py-1.5 rounded-lg hover:bg-sage-50 transition-colors text-sm">Download CSV</a>
      </div>
      <p className="text-sm text-sage-500 mb-6">Cash basis · {fmtRange(from, to)}</p>

      <PeriodFilter current={periodKey} customFrom={searchParams.from} customTo={searchParams.to} basePath="/portal/finance/profit-loss" />

      {/* Money in / out / net — everything marked as paid, at a glance. */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <Tally label="Money in (received)" value={pl.moneyIn} tone="in" sub={`${pl.incomeCount} paid invoice${pl.incomeCount !== 1 ? 's' : ''}`} />
        <Tally label="Money out (paid)" value={pl.moneyOut} tone="out" sub="contractors + wages + expenses" />
        <Tally label="Net" value={pl.netCash} tone="net" sub={`${pl.netMarginPct}% of income`} />
      </div>

      {/* Statement */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <Row label="Income" sub={`${pl.incomeCount} paid invoice${pl.incomeCount !== 1 ? 's' : ''}`} value={pl.income} strong />
        <Row label="Less cost of sales — contractor payments" sub={`${pl.costOfSalesCount} payment${pl.costOfSalesCount !== 1 ? 's' : ''}`} value={-pl.costOfSales} />
        <Row label="Remittances paid" sub={`${pl.remittancesCount}`} value={-pl.remittancesTotal} indent />
        {pl.otherContractorCount > 0 && (
          <Row label="Other contractor payments (expenses)" sub={`${pl.otherContractorCount}`} value={-pl.otherContractorTotal} indent />
        )}
        <Row label="Gross profit" value={pl.grossProfit} strong divider sub={`${pl.grossMarginPct}% margin`} />

        {/* Operating expenses */}
        <div className="px-5 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-sage-400">Operating expenses</div>
        {pl.operatingExpenses.length === 0 ? (
          <div className="px-5 py-2 text-sm text-sage-400">None in this period.</div>
        ) : (
          pl.operatingExpenses.map((l) => (
            <Row key={l.category} label={l.label} sub={`${l.count} item${l.count !== 1 ? 's' : ''}`} value={-l.total} indent />
          ))
        )}
        <Row label="Total operating expenses" value={-pl.operatingExpensesTotal} divider />

        <Row label="Net profit / (loss)" value={pl.netProfit} strong xl divider sub={`${pl.netMarginPct}% of income`} />
      </div>

      {/* Below the line — capital / equity / financing */}
      {pl.belowLine.length > 0 && (
        <Note tone="amber">
          <strong>Below the line (not in net profit):</strong> {pl.belowLine.map((l) => `${l.label} (${fmt(l.total)})`).join(', ')}.
          These are capital or owner equity / loan / drawings movements, not operating costs — confirm treatment with your accountant.
        </Note>
      )}

      {pl.duplicatesExcludedCount > 0 && (
        <Note tone="amber">
          {pl.duplicatesExcludedCount} contractor-payment expense{pl.duplicatesExcludedCount !== 1 ? 's' : ''} ({fmt(pl.duplicatesExcludedTotal)}) in
          this period duplicate a remittance (same amount, within a few days) and are not counted twice.
        </Note>
      )}

      {pl.wageDuplicatesExcludedCount > 0 && (
        <Note tone="sage">
          {pl.wageDuplicatesExcludedCount} wages expense{pl.wageDuplicatesExcludedCount !== 1 ? 's' : ''} ({fmt(pl.wageDuplicatesExcludedTotal)}) in
          this period {pl.wageDuplicatesExcludedCount !== 1 ? 'are' : 'is'} the bank payment of a pay run already counted under wages, so {pl.wageDuplicatesExcludedCount !== 1 ? 'they are' : 'it is'} not counted twice.
        </Note>
      )}

      <p className="text-xs text-sage-400 mt-6">
        Cash basis: income = invoices marked paid (by payment date, GST-inclusive amount received); contractor cost = remittances
        paid (by payment date) plus any contractor-payment expenses not already covered by a remittance; other costs = the Expenses
        table (by expense date). Employee wages = paid pay runs by pay date (gross incl. holiday pay + employer KiwiSaver; PAYE paid to IRD
        is below the line because it is already inside gross), with payroll mileage as its own line. Figures are GST-inclusive. This is a working management
        view, not a filed financial statement — confirm final categories and treatment with your accountant.
      </p>
    </div>
  )
}

function Row({ label, sub, value, strong, xl, indent, divider }: {
  label: string
  sub?: string
  value: number
  strong?: boolean
  xl?: boolean
  indent?: boolean
  divider?: boolean
}) {
  return (
    <div className={clsx('flex items-baseline justify-between px-5 py-2.5', divider && 'border-t border-sage-100', indent && 'pl-9')}>
      <div>
        <span className={clsx(strong ? 'font-semibold text-sage-800' : 'text-sage-600', xl && 'text-lg')}>{label}</span>
        {sub && <span className="text-xs text-sage-400 ml-2">{sub}</span>}
      </div>
      <span className={clsx(
        'tabular-nums',
        xl ? 'text-lg' : 'text-sm',
        strong ? 'font-bold' : 'font-medium',
        value < 0 ? 'text-sage-500' : strong && value >= 0 ? 'text-emerald-700' : 'text-sage-800',
      )}>
        {value < 0 ? `(${fmt(Math.abs(value))})` : fmt(value)}
      </span>
    </div>
  )
}

function Tally({ label, value, tone, sub }: { label: string; value: number; tone: 'in' | 'out' | 'net'; sub?: string }) {
  const negative = value < 0
  return (
    <div className={clsx(
      'rounded-xl border p-4',
      tone === 'in' ? 'bg-emerald-50 border-emerald-100' : tone === 'out' ? 'bg-white border-gray-100 shadow-sm' : 'bg-sage-50 border-sage-100',
    )}>
      <p className="text-xs font-semibold uppercase tracking-wide text-sage-500">{label}</p>
      <p className={clsx(
        'text-2xl font-bold mt-1 tabular-nums',
        tone === 'in' ? 'text-emerald-700' : tone === 'net' ? (negative ? 'text-red-600' : 'text-sage-800') : 'text-sage-700',
      )}>
        {tone === 'out' ? fmt(value) : negative ? `(${fmt(Math.abs(value))})` : fmt(value)}
      </p>
      {sub && <p className="text-xs text-sage-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function Note({ tone, children }: { tone: 'sage' | 'amber'; children: React.ReactNode }) {
  return (
    <div className={clsx(
      'flex gap-2 rounded-xl border p-4 mt-4 text-sm',
      tone === 'amber' ? 'bg-amber-50 border-amber-100 text-amber-800' : 'bg-sage-50 border-sage-100 text-sage-700',
    )}>
      <Info size={16} className="shrink-0 mt-0.5" />
      <p>{children}</p>
    </div>
  )
}
