// One Accounts to-do task: what to do, why it's listed, the record, the best
// next step (a button, where it can be done here) and the alternatives, plus
// recent activity so Mike and Carol can see if the other already acted.
//
// Email links land here, so an old link for something already sorted gets a
// friendly "already sorted" + next task, and a record whose work has moved on
// (job → draft invoice) shows its current task. It never says "sorted" if the
// part of the list it depends on failed to load.
//
// Chasing overdue money happens right here: the reminder (one invoice) or the
// statement (several) is sent from this page — the same panel and form as the
// invoice and statement pages.

import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Clock, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { nzToday } from '@/lib/nz-date'
import { loadAccountsTasks } from '@/lib/accounts-tasks/load'
import { describeTask, CHASE_NEXT_STEP, type TaskDescription } from '@/lib/accounts-tasks/describe'
import { ACCOUNTS_LIST_PATH, findTaskForRecord, nextTask, taskPath, type RecordType } from '@/lib/accounts-tasks/links'
import type { AccountsTask, TaskSection } from '@/lib/accounts-tasks/types'
import { bankWindow, loadBankCandidates, loadCoverCandidates, shiftDays, type BankCandidate, type CoverCandidate } from '@/lib/accounts-tasks/candidates'
import { activityText, loadActivity } from '@/lib/accounts-tasks/activity'
import { loadStaffNames } from '@/lib/staff-names'
import { REMINDER_LABEL, type ReminderStage } from '@/lib/invoice-reminders'
import { PaidNoMoneyPanel } from '@/app/portal/invoices/[id]/_components/PaidNoMoneyPanel'
import { SendReminderPanel } from '@/app/portal/invoices/[id]/_components/SendReminderPanel'
import { SendStatementForm } from '@/app/portal/clients/[id]/statement/_components/SendStatementForm'
import { loadStatementFormProps } from '@/app/portal/clients/[id]/statement/_load'
import { money } from '../../_components/TaskRow'
import { loadSortedState } from './_sorted'
import { loadReminderPanelProps } from './_chase'
import { BankMatchList, FollowUpLater, JobActions, ReturnedBanner, WaitingBanner, type FollowUpChoices } from './_components/TaskActions'
import { FOLLOW_UP_MAX_DAYS, canFollowUp, quickPicks, returnedNote } from '@/lib/accounts-tasks/followups'

// Matching a bank payment runs the reconciliation in this page's action.
export const maxDuration = 60

const SECTIONS_FOR: Record<RecordType, TaskSection[]> = {
  job: ['jobs', 'drafts'],
  invoice: ['drafts', 'payments', 'overdue'],
  customer: ['overdue'],
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' })
const fmtDay = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const fmtWhen = (iso: string) => new Date(iso).toLocaleString('en-NZ', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Pacific/Auckland' })

type Supabase = ReturnType<typeof createClient>

export default async function AccountsTaskPage({ params }: { params: { type: string; id: string } }) {
  const type = params.type as RecordType
  if (type !== 'job' && type !== 'invoice' && type !== 'customer') notFound()
  let id = params.id
  try { id = decodeURIComponent(params.id) } catch { /* malformed link — use as-is */ }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) redirect('/portal')

  const today = nzToday()
  const list = await loadAccountsTasks(supabase, today)
  // Parked ("Follow up later") tasks still open here — with their Waiting banner.
  const found = findTaskForRecord(list.tasks, type, id) ?? findTaskForRecord(list.waiting.map((w) => w.task), type, id)

  if (!found) {
    const failed = !list.dataVisible || list.problems.some((p) => SECTIONS_FOR[type].includes(p.section))
    if (failed) {
      return (
        <Shell>
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-5 text-red-800">
            <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={18} /> Couldn’t check this one right now</p>
            <p className="text-sm mt-1">Part of the accounts list didn’t load, so we can’t tell whether this is sorted. Refresh to try again — if it keeps happening, tell Mike.</p>
          </div>
        </Shell>
      )
    }
    const [sorted, activity] = await Promise.all([
      loadSortedState(supabase, type, id),
      loadActivityWithNames(supabase, [id], user?.id ?? null),
    ])
    const next = nextTask(list.tasks, { key: `${type}:${id}` })
    return (
      <Shell>
        <div className="rounded-xl border border-sage-200 bg-sage-50 px-5 py-6 text-center">
          <CheckCircle2 size={30} className="mx-auto text-sage-500 mb-2" />
          <p className="text-lg font-semibold text-sage-800">This one’s sorted</p>
          <p className="text-sm text-sage-600 mt-1">{sorted.message}</p>
          {sorted.href && <Link href={sorted.href} className="inline-block mt-2 text-sm text-sage-700 underline">{sorted.linkLabel ?? 'Open it'}</Link>}
        </div>
        <Activity rows={activity} />
        <NextAndBack next={next} />
      </Shell>
    )
  }

  const { task, moved } = found
  const d = describeTask(task)
  const parked = list.waiting.find((w) => w.task.key === task.key) ?? null
  const position = list.tasks.findIndex((t) => t.key === task.key) + 1
  const next = nextTask(list.tasks, task)
  const followable = canFollowUp(task.kind)
  const choices: FollowUpChoices = { picks: quickPicks(today), minDate: shiftDays(today, 1), maxDate: shiftDays(today, FOLLOW_UP_MAX_DAYS) }
  const [extras, activity, actions, parkedBy] = await Promise.all([
    loadExtras(supabase, task),
    loadActivityWithNames(supabase, entityIdsFor(task), user?.id ?? null),
    loadActionPanel(supabase, task, d, today),
    parked?.followUp.createdBy
      ? (parked.followUp.createdBy === user?.id ? Promise.resolve('you') : loadStaffNames([parked.followUp.createdBy]).then((m) => m.get(parked.followUp.createdBy!) ?? null))
      : Promise.resolve(null),
  ])

  return (
    <Shell position={parked ? 'Waiting' : `${position} of ${list.tasks.length}`}>
      {moved && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 mb-4 text-sm text-amber-800">
          {movedNote(task, id)}
        </div>
      )}
      {parked?.followUp.auto && (
        <div className="mb-4 rounded-xl border border-sage-200 bg-sage-50 px-4 py-3">
          <p className="flex items-center gap-2 font-semibold text-sage-800"><Clock size={16} /> Chased on {fmtDay(parked.followUp.createdAt)} — back on {fmtDay(parked.followUp.followUpOn)}</p>
          <p className="mt-1 text-sm text-sage-700">Reminders go at least 7 days apart, so there’s nothing to send yet. It comes back to the list by itself — sooner if another invoice goes overdue.</p>
        </div>
      )}
      {parked && !parked.followUp.auto && (
        <WaitingBanner
          taskKey={task.key} on={parked.followUp.followUpOn} note={parked.followUp.note}
          setBy={parkedBy} setAt={parked.followUp.createdAt} choices={choices}
        />
      )}
      {!parked && task.followUp && (
        <ReturnedBanner taskKey={task.key} text={returnedNote(task.followUp, fmtDay)} note={task.followUp.note} />
      )}

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="px-5 pt-5 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-500">What to do</p>
          <h1 className="text-xl sm:text-2xl font-bold text-sage-800 mt-0.5">{d.what}</h1>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-500 mt-4">Why it’s here</p>
          <p className="text-sm text-sage-700 mt-0.5">{d.why}</p>
        </div>

        <div className="mx-5 mb-4 rounded-lg bg-sage-50 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-sage-800">{d.title}</p>
              <p className="text-sm text-sage-600">{d.line}</p>
            </div>
            {d.amount != null && <p className="font-bold text-sage-800 tabular-nums whitespace-nowrap">{money(d.amount)}</p>}
          </div>
          {extras}
        </div>

        {actions ?? <LinkActions d={d} />}
        {followable && (!parked || parked.followUp.auto) && (
          <FollowUpLater
            taskKey={task.key} choices={choices}
            hint={task.kind === 'chase_overdue' ? 'Sent a reminder, or they’ve promised to pay? Park it until a date — it comes back by itself.' : undefined}
          />
        )}
      </div>

      <Activity rows={activity} />
      <NextAndBack next={next} />
    </Shell>
  )
}

const PRIMARY_BUTTON = 'flex items-center justify-center gap-2 w-full rounded-lg bg-sage-600 hover:bg-sage-700 text-white font-semibold px-4 py-3.5 text-base transition-colors'

/**
 * The main step plus "Other options". By default the main step opens the page
 * where it's done; `primary` replaces it with something done right here.
 * `before` goes above it (e.g. "possible payment found — check first").
 */
function LinkActions({ d, before, primary }: { d: TaskDescription; before?: React.ReactNode; primary?: React.ReactNode }) {
  return (
    <div className="px-5 pb-5">
      {before}
      {primary ?? (
        <>
          <Link href={d.primary.href} className={PRIMARY_BUTTON}>
            {d.primary.label} <ArrowRight size={18} />
          </Link>
          {d.primary.hint && <p className="text-xs text-sage-500 text-center mt-2">{d.primary.hint}</p>}
        </>
      )}
      {d.others.length > 0 && (
        <details className="mt-4 rounded-lg border border-gray-100">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-sage-700 flex items-center justify-between">
            Other options <ChevronDown size={16} />
          </summary>
          <div className="border-t border-gray-100 divide-y divide-gray-100">
            {d.others.map((o) => (
              <Link key={o.label} href={o.href} className="flex items-start gap-2 px-4 py-3 hover:bg-sage-50 text-sm">
                {o.href.startsWith('tel:') ? <Phone size={15} className="mt-0.5 text-sage-500" /> : <ArrowRight size={15} className="mt-0.5 text-sage-500" />}
                <span>
                  <span className="font-medium text-sage-800">{o.label}</span>
                  {o.hint && <span className="block text-xs text-sage-500">{o.hint}</span>}
                </span>
              </Link>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

/** The in-page buttons for tasks that can be done right here; null = use the hand-off links. */
async function loadActionPanel(supabase: Supabase, task: AccountsTask, d: TaskDescription, today: string): Promise<React.ReactNode | null> {
  switch (task.kind) {
    case 'invoice_job':
    case 'confirm_job':
    case 'maybe_billed': {
      const j = task.job
      const candidates: CoverCandidate[] | null = task.kind === 'confirm_job'
        ? []
        : await loadCoverCandidates(supabase as never, j.id).catch(() => null)
      return (
        <>
          <JobActions jobId={j.id} kind={task.kind} hasPrice={j.jobPrice != null} editHref={`/portal/jobs/${j.id}/edit?from=accounts`} candidates={candidates} />
          {task.kind === 'maybe_billed' && d.primary.href.startsWith('/portal/invoices?') && (
            <p className="px-5 pb-4 text-xs text-sage-500">
              Not listed? <Link href={d.primary.href} className="underline">Search all invoices for this address</Link>.
            </p>
          )}
        </>
      )
    }
    case 'payment_not_found': {
      const p = task.payment
      const anchor = (p.datePaid ?? today).slice(0, 10)
      const w = bankWindow('paid', anchor, today)
      const bank: BankCandidate[] | null = await loadBankCandidates(supabase as never, { amount: p.total, anchor, ...w }).catch(() => null)
      return (
        <div className="px-5 pb-5 space-y-4">
          <Step n={1} title="Look for it in the bank" hint={`Unmatched bank payments of ${money(p.total)} around ${p.datePaid ? fmtDate(p.datePaid) : 'that date'}.`}>
            <BankMatchList invoiceId={p.invoiceId} invoiceNumber={p.invoiceNumber} amount={p.total} candidates={bank} />
          </Step>
          <Step n={2} title="Card payment" hint="Checked automatically — no card or direct-debit payment was found for this invoice." />
          <Step n={3} title="Not in the bank? Say what happened" hint="Paid in cash or to a personal account — or not paid at all.">
            <PaidNoMoneyPanel invoiceId={p.invoiceId} neverIssued={p.neverIssued} confirmed={null} />
          </Step>
          <Link href={`/portal/invoices/${p.invoiceId}?from=accounts`} className="inline-flex items-center gap-1 text-sm text-sage-700 underline">Open the invoice <ArrowRight size={14} /></Link>
        </div>
      )
    }
    case 'chase_overdue': {
      const c = task.customer
      const one = c.invoices.length === 1
      const [found, reminder, statement] = await Promise.all([
        // A payment may already be in the bank: check each invoice before chasing.
        Promise.all(c.invoices.map(async (i) => {
          const due = shiftDays(today, -i.daysOverdue)
          const w = bankWindow('overdue', due, today)
          const candidates = await loadBankCandidates(supabase as never, { amount: i.amount, anchor: due, ...w }).catch(() => [])
          return { invoice: i, candidates }
        })),
        one ? loadReminderPanelProps(supabase as never, c.invoices[0].invoiceId, today).catch(() => null) : Promise.resolve(null),
        // A statement needs a client record; a name-only customer gets the reminder link instead.
        !one && UUID.test(c.clientKey) ? loadStatementFormProps(supabase as never, c.clientKey).catch(() => null) : Promise.resolve(null),
      ])
      const withMatches = found.filter((f) => f.candidates.length > 0)
      const before = withMatches.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-900">Possible payment found — check before chasing</p>
          <div className="mt-2 space-y-3">
            {withMatches.map((f) => (
              <div key={f.invoice.invoiceId}>
                <p className="text-xs font-medium text-amber-900 mb-1">{f.invoice.invoiceNumber} · {money(f.invoice.amount)}</p>
                <BankMatchList invoiceId={f.invoice.invoiceId} invoiceNumber={f.invoice.invoiceNumber} amount={f.invoice.amount} candidates={f.candidates} />
              </div>
            ))}
          </div>
        </div>
      )
      // One invoice: the invoice page's reminder panel, right here.
      if (reminder) {
        return <LinkActions d={d} before={before} primary={<div className="[&>section]:mb-0"><SendReminderPanel {...reminder} nextStep={CHASE_NEXT_STEP} /></div>} />
      }
      // Several: one statement for all of them, opened in place.
      if (statement && statement.props.lines.length > 0) {
        return (
          <LinkActions
            d={d}
            before={before}
            primary={
              // The hint sits outside <details> (a closed details hides
              // everything but its summary) and goes away once it is open.
              <div className="[&:has(details[open])>p]:hidden">
                <details className="group">
                  <summary className={`${PRIMARY_BUTTON} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                    {d.primary.label} <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="mt-4"><SendStatementForm {...statement.props} embedded /></div>
                </details>
                {d.primary.hint && <p className="text-xs text-sage-500 text-center mt-2">{d.primary.hint}</p>}
              </div>
            }
          />
        )
      }
      return <LinkActions d={d} before={before} />
    }
    default:
      return null
  }
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-100 px-4 py-3">
      <p className="text-sm font-semibold text-sage-800"><span className="text-sage-500 mr-1">{n}.</span>{title}</p>
      {hint && <p className="text-xs text-sage-500 mt-0.5">{hint}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  )
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function entityIdsFor(task: AccountsTask): string[] {
  switch (task.kind) {
    case 'send_draft': return [task.draft.invoiceId, task.draft.jobId ?? '']
    case 'payment_not_found': return [task.payment.invoiceId]
    case 'chase_overdue': return [task.customer.clientKey, ...task.customer.invoices.map((i) => i.invoiceId)]
    default: return [task.job.id, task.job.invoiceId ?? '']
  }
}

interface ActivityView { label: string; at: string; who: string | null }

async function loadActivityWithNames(supabase: Supabase, ids: string[], myId: string | null): Promise<ActivityView[]> {
  const rows = await loadActivity(supabase as never, ids)
  const names = await loadStaffNames(rows.map((r) => r.by))
  return rows.map((r) => ({
    label: activityText(r),
    at: r.at,
    who: r.by && r.by === myId ? 'you' : r.by ? names.get(r.by) ?? null : null,
  }))
}

function Activity({ rows }: { rows: ActivityView[] }) {
  if (rows.length === 0) return null
  return (
    <div className="mt-4 rounded-xl border border-gray-100 bg-white px-5 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-500 mb-2">Recent activity</p>
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={`${r.at}-${i}`} className="text-sm text-sage-700">
            {r.label}
            <span className="text-xs text-sage-500"> · {fmtWhen(r.at)}{r.who ? ` · ${r.who}` : ''}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Why a link for one record opened a different task. */
function movedNote(task: AccountsTask, id: string): string {
  if (task.kind === 'send_draft') return `This job now has a draft invoice (${task.draft.invoiceNumber}) — it just needs sending.`
  if (task.kind === 'chase_overdue') {
    const inv = task.customer.invoices.find((i) => i.invoiceId === id)
    const n = task.customer.invoices.length
    return `${inv?.invoiceNumber ?? 'This invoice'} is overdue${n > 1 ? ` — one of ${n} for ${task.customer.clientName}, so they’re chased together` : ''}.`
  }
  return 'This has moved on since that link was sent — here’s what it needs now.'
}

function Shell({ children, position }: { children: React.ReactNode; position?: string }) {
  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between mb-4">
        <Link href={ACCOUNTS_LIST_PATH} className="inline-flex items-center gap-1.5 text-sm text-sage-600 hover:text-sage-800">
          <ArrowLeft size={16} /> Accounts to-do
        </Link>
        {position && <span className="text-xs text-sage-500">{position}</span>}
      </div>
      {children}
    </div>
  )
}

function NextAndBack({ next }: { next: AccountsTask | null }) {
  const nd = next ? describeTask(next) : null
  return (
    <div className="mt-4 flex flex-col sm:flex-row gap-2">
      {next && nd && (
        <Link href={taskPath(next)} className="flex-1 flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 hover:bg-sage-50">
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-sage-500">Next task</span>
            <span className="block text-sm font-medium text-sage-800 truncate">{nd.what} — {nd.title}</span>
          </span>
          <ArrowRight size={16} className="text-sage-500 shrink-0" />
        </Link>
      )}
      <Link href={ACCOUNTS_LIST_PATH} className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-sage-700 hover:bg-sage-50">
        Back to the list
      </Link>
    </div>
  )
}

/** Extra facts on the record card: reminder history for overdue, the archived invoice for may-be-billed. */
async function loadExtras(supabase: Supabase, task: AccountsTask): Promise<React.ReactNode> {
  if (task.kind === 'chase_overdue') {
    const ids = task.customer.invoices.map((i) => i.invoiceId)
    const [{ data }, { data: stms }] = await Promise.all([
      supabase.from('invoice_reminders').select('invoice_id, stage, sent_at').in('invoice_id', ids).order('sent_at', { ascending: false }),
      supabase.from('statements').select('statement_number, sent_at, invoice_ids').not('sent_at', 'is', null).overlaps('invoice_ids', ids).order('sent_at', { ascending: false }),
    ])
    const last = new Map<string, { stage: number; sent_at: string }>()
    for (const r of (data ?? []) as Array<{ invoice_id: string; stage: number; sent_at: string }>) if (!last.has(r.invoice_id)) last.set(r.invoice_id, r)
    // A statement listing the invoice is a chase too — show whichever is newer.
    const lastStatement = new Map<string, { statement_number: string; sent_at: string }>()
    for (const st of (stms ?? []) as Array<{ statement_number: string; sent_at: string; invoice_ids: string[] | null }>) {
      for (const id of st.invoice_ids ?? []) if (!lastStatement.has(id)) lastStatement.set(id, st)
    }
    return (
      <ul className="mt-3 divide-y divide-sage-100 border-t border-sage-100">
        {task.customer.invoices.map((i) => {
          const r = last.get(i.invoiceId)
          const st = lastStatement.get(i.invoiceId)
          const chase = st && (!r || st.sent_at > r.sent_at)
            ? `Last chased: statement ${st.statement_number}, ${fmtDate(st.sent_at)}`
            : r ? `Last reminder: ${REMINDER_LABEL[r.stage as ReminderStage] ?? `Reminder ${r.stage}`}, ${fmtDate(r.sent_at)}` : 'No reminder sent yet'
          return (
            <li key={i.invoiceId} className="flex items-start justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <Link href={`/portal/invoices/${i.invoiceId}?from=accounts`} className="font-medium text-sage-800 underline">{i.invoiceNumber}</Link>
                <span className="text-sage-600"> · {i.daysOverdue} day{i.daysOverdue === 1 ? '' : 's'} late</span>
                <span className="block text-xs text-sage-500">
                  {chase}
                </span>
              </span>
              <span className="tabular-nums text-sage-800 whitespace-nowrap">{money(i.amount)}</span>
            </li>
          )
        })}
      </ul>
    )
  }
  if (task.kind === 'maybe_billed') {
    const { data: job } = await supabase.from('jobs').select('invoice_id').eq('id', task.job.id).maybeSingle()
    const invoiceId = (job as { invoice_id: string | null } | null)?.invoice_id
    if (!invoiceId) return null
    const { data: inv } = await supabase.from('invoices').select('id, invoice_number, deleted_at').eq('id', invoiceId).maybeSingle()
    const i = inv as { id: string; invoice_number: string | null; deleted_at: string | null } | null
    if (!i) return null
    return (
      <p className="mt-3 border-t border-sage-100 pt-2 text-xs text-sage-600">
        Its invoice <Link href={`/portal/invoices/${i.id}`} className="underline">{i.invoice_number ?? 'invoice'}</Link> was archived{i.deleted_at ? ` on ${fmtDate(i.deleted_at)}` : ''}.
      </p>
    )
  }
  return null
}
