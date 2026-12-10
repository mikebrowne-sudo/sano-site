import { invoiceBalanceDue, loadAllocatedByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'
import { nzToday } from '@/lib/nz-date'
import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { AlertTriangle, Briefcase, Receipt, BookOpen, CalendarDays, ShieldCheck, CalendarClock, FileWarning } from 'lucide-react'
import { RunJobReminders, RunTrainingReminders } from './_components/ReminderButtons'
import { OverdueRemindersList } from './_components/BulkRemindersPanel'
import { SendAccountsTodoButton } from './_components/SendAccountsTodoButton'
import { loadReminderCandidates } from '@/lib/invoice-reminder-candidates'
import { computeComplianceStatus } from '@/lib/contractor-compliance'
import { ComplianceBadge } from '../contractors/_components/ComplianceBadge'
import clsx from 'clsx'
import { loadUnbilledJobs, summariseUnbilled, STAGE_LABELS, STAGE_NEXT_STEP, type UnbilledStage } from '@/lib/unbilled-jobs'
import { loadPaidWithoutMoney } from '@/lib/paid-without-money'

function fmtDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtCurrency(d: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(d)
}

// "Send reminders" renders invoice PDFs inside this page's server action.
export const maxDuration = 60

export default async function AlertsPage() {
  const supabase = createClient()
  // NZ calendar dates — the server runs in UTC, which is still "yesterday"
  // every NZ morning.
  const today = nzToday()
  const [ty, tm, td] = today.split('-').map(Number)
  const tomorrowStr = new Date(Date.UTC(ty, tm - 1, td + 1)).toISOString().slice(0, 10)
  // Unassigned jobs only count as "needs attention" if recent/upcoming — a
  // 30-day floor drops abandoned old drafts from the alert (still reachable on
  // the jobs list). Anything scheduled on/after this date, or undated, shows.
  const staleFloor = new Date()
  staleFloor.setDate(staleFloor.getDate() - 30)
  const staleFloorStr = staleFloor.toISOString().slice(0, 10)
  // Renewals surface once they're within 30 days.
  const in30 = new Date()
  in30.setDate(in30.getDate() + 30)
  const in30Str = in30.toISOString().slice(0, 10)

  // Load all alert data in parallel
  const [
    { data: allUnassigned },
    { data: todayJobs, count: todayCount },
    { data: tomorrowJobs, count: tomorrowCount },
    { data: overdueInvoices, count: overdueInvCount },
    { data: overdueTraining, count: overdueTrainingCount },
    { data: activeContractors },
    { data: salesFollowUps },
    { data: salesRenewals },
  ] = await Promise.all([
    // Unassigned, live, not completed/invoiced. Split into recent/upcoming
    // ("active", shown) vs older-than-30-days ("stale", hidden) in JS below.
    supabase.from('jobs')
      .select('id, job_number, title, scheduled_date, status')
      .is('contractor_id', null)
      .is('deleted_at', null).eq('is_test', false)
      .neq('status', 'completed').neq('status', 'invoiced')
      .order('scheduled_date', { ascending: true, nullsFirst: false }),
    // Today's jobs
    supabase.from('jobs')
      .select('id, job_number, title, assigned_to, status, scheduled_time', { count: 'exact' })
      .eq('scheduled_date', today)
      .neq('status', 'completed').neq('status', 'invoiced')
      .order('scheduled_time', { ascending: true, nullsFirst: false }),
    // Tomorrow's jobs (for reminders)
    supabase.from('jobs')
      .select('id, job_number, title, assigned_to, contractor_id, scheduled_time, last_reminder_sent_at', { count: 'exact' })
      .eq('scheduled_date', tomorrowStr)
      .not('contractor_id', 'is', null)
      .neq('status', 'completed').neq('status', 'invoiced'),
    // Overdue invoices — the full list (you asked for all of them), oldest first.
    supabase.from('invoices')
      .select('id, invoice_number, base_price, discount, gst_included, due_date, clients ( name ), invoice_items ( price )', { count: 'exact' })
      .is('deleted_at', null)
      .eq('status', 'sent')
      .lt('due_date', today)
      .order('due_date', { ascending: true }),
    // Overdue training
    supabase.from('worker_training_assignments')
      .select('id, due_date, last_reminder_sent_at, contractors ( full_name ), training_modules ( title )', { count: 'exact' })
      .neq('status', 'completed')
      .not('due_date', 'is', null)
      .lt('due_date', today),
    // Active contractors for compliance check
    supabase.from('contractors')
      .select('id, full_name, status, insurance_expiry, right_to_work_required, right_to_work_expiry, contract_signed_date')
      .eq('status', 'active')
      .order('full_name'),
    // Sales follow-ups due — leads whose next_follow_up is today or earlier and
    // aren't closed. So a scheduled follow-up actually reaches you.
    supabase.from('sales_leads')
      .select('id, company, contact_name, status, next_follow_up')
      .not('next_follow_up', 'is', null)
      .lte('next_follow_up', today)
      .not('status', 'in', '(won,lost,do_not_contact)')
      .order('next_follow_up', { ascending: true }),
    // Renewals coming up — within the next 30 days (won clients up for review).
    supabase.from('sales_leads')
      .select('id, company, contact_name, status, renewal_date')
      .not('renewal_date', 'is', null)
      .lte('renewal_date', in30Str)
      .not('status', 'in', '(lost,do_not_contact)')
      .order('renewal_date', { ascending: true }),
  ])

  // Compute compliance flags for active contractors
  const complianceFlagged = (activeContractors ?? [])
    .map((c) => ({ contractor: c, result: computeComplianceStatus(c, today) }))
    .filter((r) => r.result.status !== 'compliant' && r.result.status !== 'inactive')

  const complianceFlaggedCount = complianceFlagged.length

  // Typed views of the sales alert rows (Supabase infers these loosely).
  type SalesRow = { id: string; company: string; contact_name: string | null; next_follow_up?: string | null; renewal_date?: string | null }
  const followUpRows = (salesFollowUps ?? []) as unknown as SalesRow[]
  const renewalRows = (salesRenewals ?? []) as unknown as SalesRow[]

  // Split unassigned into active (recent/upcoming → shown) vs stale (old drafts
  // → hidden but counted, so nothing silently disappears).
  const unassignedAll = allUnassigned ?? []
  const activeUnassigned = unassignedAll.filter((j) => !j.scheduled_date || j.scheduled_date >= staleFloorStr)
  const staleUnassignedCount = unassignedAll.length - activeUnassigned.length
  const unassignedCount = activeUnassigned.length

  // Total owed across all overdue invoices, for the section header.
  // Balance still owed (part payments deducted) + where each sits on the
  // 3 / 10 / 21-day reminder schedule.
  const overdueIds = (overdueInvoices ?? []).map((i) => i.id as string)
  const [allocatedById, { data: reminderRows }, reminderCandidates] = await Promise.all([
    loadAllocatedByInvoice(supabase, overdueIds),
    overdueIds.length
      ? supabase.from('invoice_reminders').select('invoice_id').in('invoice_id', overdueIds)
      : Promise.resolve({ data: [] as { invoice_id: string }[] }),
    overdueIds.length ? loadReminderCandidates(supabase, today) : Promise.resolve([]),
  ])
  const remindersSent = new Map<string, number>()
  for (const r of (reminderRows ?? []) as { invoice_id: string }[]) remindersSent.set(r.invoice_id, (remindersSent.get(r.invoice_id) ?? 0) + 1)
  const owedOf = (inv: { id: string }) => invoiceBalanceDue(inv as unknown as InvoiceAmountFields, allocatedById.get(inv.id) ?? 0)
  const overdueTotal = (overdueInvoices ?? []).reduce((sum, inv) => sum + owedOf(inv as { id: string }), 0)

  // Unbilled work — past jobs with no SENT invoice (lib/unbilled-jobs). The
  // same rule drives the dashboard to-do and the daily email. Fail soft.
  const [unbilledJobs, paidNoMoney] = await Promise.all([
    loadUnbilledJobs(supabase, today).catch(() => null),
    // Marked paid with no bank/card payment behind it. Fail soft.
    loadPaidWithoutMoney(supabase).catch(() => null),
  ])
  const unbilledSummary = summariseUnbilled(unbilledJobs ?? [])

  // Calculate which tomorrow jobs haven't been reminded today
  const todayStart = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).toISOString()
  const unremindedJobs = (tomorrowJobs ?? []).filter((j) => !j.last_reminder_sent_at || j.last_reminder_sent_at < todayStart)

  return (
    <div>
      <h1 className="text-3xl tracking-tight font-bold text-sage-800 mb-8">Alerts & Reminders</h1>

      <SendAccountsTodoButton />

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <SummaryCard icon={Receipt} label="Overdue invoices" value={overdueInvCount ?? 0} accent={overdueInvCount ? 'red' : undefined} />
        <SummaryCard icon={FileWarning} label="Unbilled jobs" value={unbilledSummary.total} accent={unbilledSummary.total ? 'red' : undefined} />
        <SummaryCard icon={Briefcase} label="Unassigned jobs" value={unassignedCount} accent={unassignedCount ? 'amber' : undefined} />
        <SummaryCard icon={CalendarDays} label="Today's jobs" value={todayCount ?? 0} />
        <SummaryCard icon={BookOpen} label="Overdue training" value={overdueTrainingCount ?? 0} accent={overdueTrainingCount ? 'amber' : undefined} />
        <SummaryCard icon={ShieldCheck} label="Compliance alerts" value={complianceFlaggedCount} accent={complianceFlaggedCount ? 'amber' : undefined} />
      </div>

      {/* ── 1. Overdue invoices — TOP: the full list, most pressing money ── */}
      <Section
        title={`Overdue Invoices (${overdueInvCount ?? 0})`}
        icon={Receipt}
        headerRight={overdueTotal > 0 ? <span className="text-sm font-semibold text-red-600 tabular-nums">{fmtCurrency(overdueTotal)} owed</span> : undefined}
      >
        {(overdueInvoices ?? []).length === 0 ? (
          <p className="text-sage-500 text-sm">No overdue invoices.</p>
        ) : (
          <OverdueRemindersList candidates={reminderCandidates} />
        )}
      </Section>

      {/* ── 1b. Unbilled work — past jobs not billed (money leaking) ── */}
      <Section
        id="unbilled"
        title={`Unbilled Work (${unbilledSummary.total})`}
        icon={FileWarning}
        headerRight={unbilledSummary.knownValue > 0
          ? <span className="text-sm font-semibold text-red-600 tabular-nums">{fmtCurrency(unbilledSummary.knownValue)}{unbilledSummary.missingPrice > 0 ? ` + ${unbilledSummary.missingPrice} unpriced` : ''}</span>
          : undefined}
      >
        {unbilledJobs === null ? (
          <p className="text-red-600 text-sm">Couldn&apos;t load unbilled jobs — refresh to try again.</p>
        ) : unbilledJobs.length === 0 ? (
          <p className="text-sage-500 text-sm">Every past job has been billed.</p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-sage-500 mb-1">
              Jobs dated before today with no sent invoice. Free job (family, re-clean, test)? Open it and tap <strong>No charge</strong>.
            </p>
            {unbilledJobs.map((j) => (
              <Link
                key={j.id}
                href={j.stage === 'invoice_draft' && j.invoiceId ? `/portal/invoices/${j.invoiceId}` : `/portal/jobs/${j.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 bg-red-50/60 rounded-lg px-4 py-3 hover:bg-red-50 transition-colors text-sm"
              >
                <div className="min-w-0">
                  <span className="font-medium text-sage-800">{j.invoiceNumber ?? j.jobNumber}</span>
                  <span className="text-sage-700 ml-2">{j.clientName}</span>
                  {j.address && <span className="block sm:inline sm:ml-2 text-sage-500 truncate">{j.address}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs shrink-0">
                  <span className={clsx('px-2 py-0.5 rounded-full font-medium', UNBILLED_STAGE_STYLES[j.stage])} title={STAGE_NEXT_STEP[j.stage]}>
                    {STAGE_LABELS[j.stage]}
                  </span>
                  <span className="text-sage-500 whitespace-nowrap">{fmtDate(j.scheduledDate)} · {j.daysPast}d ago</span>
                  <span className="font-medium text-sage-800 tabular-nums whitespace-nowrap">
                    {j.jobPrice != null ? fmtCurrency(j.jobPrice) : <span className="text-amber-700">No price</span>}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {/* ── 1c. Marked paid, but no money found in the bank ── */}
      {paidNoMoney && paidNoMoney.length > 0 && (
        <Section
          id="paid-no-money"
          title={`Marked Paid — No Money Found (${paidNoMoney.length})`}
          icon={Receipt}
          headerRight={<span className="text-sm font-semibold text-amber-700 tabular-nums">{fmtCurrency(paidNoMoney.reduce((s, p) => s + p.total, 0))}</span>}
        >
          <p className="text-xs text-sage-500 mb-2">
            These say paid, but the money never reached the business bank account. Find out how they were paid, then on the invoice tap <strong>Paid outside the bank…</strong> or <strong>Mark as unpaid</strong>.
          </p>
          <div className="space-y-2">
            {paidNoMoney.map((p) => (
              <Link key={p.invoiceId} href={`/portal/invoices/${p.invoiceId}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 bg-amber-50 rounded-lg px-4 py-3 hover:bg-amber-100 transition-colors text-sm">
                <div className="min-w-0">
                  <span className="font-medium text-sage-800">{p.invoiceNumber}</span>
                  <span className="text-sage-700 ml-2">{p.clientName}</span>
                  {p.address && <span className="block sm:inline sm:ml-2 text-sage-500 truncate">{p.address}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs shrink-0">
                  {p.neverIssued && <span className="px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">Never sent</span>}
                  <span className="text-sage-500 whitespace-nowrap">Marked paid {fmtDate(p.datePaid)}</span>
                  <span className="font-medium text-sage-800 tabular-nums whitespace-nowrap">{fmtCurrency(p.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* ── 2. Unassigned jobs (recent/upcoming only; old drafts hidden) ── */}
      <Section title={`Unassigned Jobs (${unassignedCount})`} icon={AlertTriangle}>
        {unassignedCount === 0 ? (
          <p className="text-sage-500 text-sm">
            No unassigned jobs needing attention.
            {staleUnassignedCount > 0 && (
              <> <Link href="/portal/jobs?view=unassigned" className="text-sage-500 underline hover:text-sage-700">{staleUnassignedCount} older draft{staleUnassignedCount === 1 ? '' : 's'} hidden →</Link></>
            )}
          </p>
        ) : (
          <div className="space-y-2">
            {activeUnassigned.map((j) => (
              <Link key={j.id} href={`/portal/jobs/${j.id}`} className="flex items-center justify-between bg-amber-50 rounded-lg px-4 py-3 hover:bg-amber-100 transition-colors text-sm">
                <div>
                  <span className="font-medium text-sage-800">{j.job_number}</span>
                  {j.title && <span className="text-sage-600 ml-2">{j.title}</span>}
                </div>
                <span className="text-xs text-sage-500">{fmtDate(j.scheduled_date)}</span>
              </Link>
            ))}
            {staleUnassignedCount > 0 && (
              <Link href="/portal/jobs?view=unassigned" className="text-xs text-sage-500 hover:text-sage-700">{staleUnassignedCount} older draft{staleUnassignedCount === 1 ? '' : 's'} hidden — view all unassigned →</Link>
            )}
          </div>
        )}
      </Section>

      {/* ── 3. Today's jobs ── */}
      <Section title={`Today's Jobs (${todayCount ?? 0})`} icon={CalendarDays}>
        {(todayJobs ?? []).length === 0 ? (
          <p className="text-sage-500 text-sm">No jobs for today.</p>
        ) : (
          <div className="space-y-2">
            {(todayJobs ?? []).map((j) => (
              <Link key={j.id} href={`/portal/jobs/${j.id}`} className="flex items-center justify-between bg-sage-50 rounded-lg px-4 py-3 hover:bg-sage-100 transition-colors text-sm">
                <div>
                  <span className="font-medium text-sage-800">{j.job_number}</span>
                  {j.title && <span className="text-sage-600 ml-2">{j.title}</span>}
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-sage-500">{j.assigned_to ?? <span className="text-amber-600 font-medium">Unassigned</span>}</span>
                  {j.scheduled_time && <span className="text-sage-500">{j.scheduled_time}</span>}
                  <span className={clsx('inline-block px-2 py-0.5 rounded-full font-medium capitalize',
                    j.status === 'in_progress' ? 'bg-amber-50 text-amber-700' : j.status === 'assigned' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'
                  )}>{j.status.replace('_', ' ')}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {/* ── 4. Tomorrow reminders ── */}
      <Section title={`Job Reminders — Tomorrow (${tomorrowCount ?? 0} jobs, ${unremindedJobs.length} pending)`} icon={Briefcase}>
        <div className="mb-4">
          <RunJobReminders />
        </div>
        {(tomorrowJobs ?? []).length === 0 ? (
          <p className="text-sage-500 text-sm">No jobs scheduled for tomorrow.</p>
        ) : (
          <div className="space-y-2">
            {(tomorrowJobs ?? []).map((j) => {
              const reminded = j.last_reminder_sent_at && j.last_reminder_sent_at >= todayStart
              return (
                <Link key={j.id} href={`/portal/jobs/${j.id}`} className="flex items-center justify-between bg-sage-50 rounded-lg px-4 py-3 hover:bg-sage-100 transition-colors text-sm">
                  <div>
                    <span className="font-medium text-sage-800">{j.job_number}</span>
                    {j.title && <span className="text-sage-600 ml-2">{j.title}</span>}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-sage-500">{j.assigned_to ?? 'Unassigned'}</span>
                    {j.scheduled_time && <span className="text-sage-500">{j.scheduled_time}</span>}
                    {reminded ? (
                      <span className="text-emerald-600 font-medium">Sent</span>
                    ) : (
                      <span className="text-amber-600 font-medium">Pending</span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </Section>

      {/* ── 5. Overdue training ── */}
      <Section title={`Overdue Training (${overdueTrainingCount ?? 0})`} icon={BookOpen}>
        <div className="mb-4">
          <RunTrainingReminders />
        </div>
        {(overdueTraining ?? []).length === 0 ? (
          <p className="text-sage-500 text-sm">No overdue training items.</p>
        ) : (
          <div className="space-y-2">
            {(overdueTraining ?? []).map((t) => {
              const contractor = t.contractors as unknown as { full_name: string } | null
              const mod = t.training_modules as unknown as { title: string } | null
              const reminded = t.last_reminder_sent_at && t.last_reminder_sent_at >= todayStart
              return (
                <div key={t.id} className="flex items-center justify-between bg-amber-50 rounded-lg px-4 py-3 text-sm">
                  <div>
                    <span className="font-medium text-sage-800">{mod?.title ?? '—'}</span>
                    <span className="text-sage-600 ml-2">{contractor?.full_name ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-amber-700">Due {fmtDate(t.due_date)}</span>
                    {reminded ? <span className="text-emerald-600 font-medium">Reminded</span> : <span className="text-amber-600 font-medium">Pending</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Section>

      {/* ── Sales follow-ups & renewals due ── */}
      {(followUpRows.length > 0 || renewalRows.length > 0) && (
        <Section title={`Sales follow-ups & renewals (${followUpRows.length + renewalRows.length})`} icon={CalendarClock}>
          <div className="space-y-2">
            {followUpRows.map((l) => (
              <Link key={`f-${l.id}`} href={`/portal/leads/${l.id}`} className="flex items-center justify-between rounded-lg px-4 py-3 bg-amber-50 hover:bg-amber-100 transition-colors text-sm">
                <div className="min-w-0">
                  <span className="font-medium text-sage-800">{l.company}</span>
                  {l.contact_name && <span className="text-sage-500"> · {l.contact_name}</span>}
                  <p className="text-xs text-sage-600 mt-0.5">Follow up due {l.next_follow_up}</p>
                </div>
                <span className="text-[11px] font-semibold text-amber-700 flex-none">Follow up</span>
              </Link>
            ))}
            {renewalRows.map((l) => (
              <Link key={`r-${l.id}`} href={`/portal/leads/${l.id}`} className="flex items-center justify-between rounded-lg px-4 py-3 bg-sage-50 hover:bg-sage-100 transition-colors text-sm">
                <div className="min-w-0">
                  <span className="font-medium text-sage-800">{l.company}</span>
                  {l.contact_name && <span className="text-sage-500"> · {l.contact_name}</span>}
                  <p className="text-xs text-sage-600 mt-0.5">Renewal / review {l.renewal_date}</p>
                </div>
                <span className="text-[11px] font-semibold text-sage-600 flex-none">Renewal</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* ── 6. Compliance alerts — BOTTOM ── */}
      <Section title={`Compliance Alerts (${complianceFlaggedCount})`} icon={ShieldCheck}>
        {complianceFlagged.length === 0 ? (
          <p className="text-sage-500 text-sm">All active contractors are compliant.</p>
        ) : (
          <div className="space-y-2">
            {complianceFlagged.map(({ contractor, result }) => (
              <Link
                key={contractor.id}
                href={`/portal/contractors/${contractor.id}`}
                className={clsx(
                  'flex items-center justify-between rounded-lg px-4 py-3 transition-colors text-sm',
                  result.status === 'expired' ? 'bg-red-50 hover:bg-red-100' : 'bg-amber-50 hover:bg-amber-100',
                )}
              >
                <div className="min-w-0">
                  <span className="font-medium text-sage-800">{contractor.full_name}</span>
                  <p className="text-xs text-sage-600 truncate mt-0.5">{result.reasons.join(' · ')}</p>
                </div>
                <ComplianceBadge status={result.status} size="sm" />
              </Link>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}

const UNBILLED_STAGE_STYLES: Record<UnbilledStage, string> = {
  not_invoiced: 'bg-red-100 text-red-800',
  invoice_draft: 'bg-amber-100 text-amber-800',
  not_done: 'bg-sage-100 text-sage-700',
  check_archived: 'bg-gray-100 text-gray-700',
}

function Section({ id, title, icon: Icon, children, headerRight }: { id?: string; title: string; icon: React.ElementType; children: React.ReactNode; headerRight?: React.ReactNode }) {
  return (
    <div id={id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6 scroll-mt-20">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Icon size={16} className="text-sage-500" />
          <h2 className="text-lg font-semibold text-sage-800">{title}</h2>
        </div>
        {headerRight}
      </div>
      {children}
    </div>
  )
}

function SummaryCard({ icon: Icon, label, value, accent }: { icon: React.ElementType; label: string; value: number; accent?: 'amber' | 'red' }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={accent === 'red' ? 'text-red-500' : accent === 'amber' ? 'text-amber-500' : 'text-sage-500'} />
        <span className="text-sm font-medium text-sage-600">{label}</span>
      </div>
      <p className={clsx('text-2xl font-bold', accent === 'red' ? 'text-red-600' : accent === 'amber' ? 'text-amber-600' : 'text-sage-800')}>{value}</p>
    </div>
  )
}
