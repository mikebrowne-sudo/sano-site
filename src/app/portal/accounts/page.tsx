// Money → Accounts to-do. The one place Carol manages accounts work.
//
// Every row comes from a real record (lib/accounts-tasks) — the same list the
// Mon + Thu email sends — and drops off by itself once the record is sorted.
// Ready to do = act now; To check = find something out first; old records
// (needs-checking items over 90 days) are tucked away so they don't bury this
// week's work. Never shows "all sorted" unless every section loaded.

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AlertTriangle, CheckCircle2, Clock, FlaskConical, ListChecks, Send } from 'lucide-react'
import { ACCOUNTS_LIST_PATH, listPath } from '@/lib/accounts-tasks/links'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { nzToday } from '@/lib/nz-date'
import { loadAccountsTasks, isAllClear, isOnlyWaiting } from '@/lib/accounts-tasks/load'
import { KIND_TITLES } from '@/lib/accounts-tasks/describe'
import { KIND_ORDER } from '@/lib/accounts-tasks/classify'
import { OLD_TASK_DAYS, type AccountsTask, type TaskKind } from '@/lib/accounts-tasks/types'
import { loadReminderCandidates } from '@/lib/invoice-reminder-candidates'
import { OverdueRemindersList } from '../alerts/_components/BulkRemindersPanel'
import { TaskRow, WaitingRow, money } from './_components/TaskRow'
import { SendAccountsTodoButton } from './_components/SendAccountsTodoButton'

// "Send reminders" renders invoice PDFs inside this page's server action.
export const maxDuration = 60

function kindsIn(tasks: AccountsTask[]): TaskKind[] {
  return Array.from(new Set(tasks.map((t) => t.kind))).sort((a, b) => KIND_ORDER[a] - KIND_ORDER[b])
}

export default async function AccountsTodoPage({ searchParams }: { searchParams?: { test?: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) redirect('/portal')

  // ?test=1 — admin test view: only is_test records, so every button can be tried safely.
  const test = searchParams?.test === '1'
  const today = nzToday()
  const list = await loadAccountsTasks(supabase, today, test ? 'test' : 'live')
  const hasOverdue = list.tasks.some((t) => t.kind === 'chase_overdue')
  // Customers parked with "Follow up later" are left out of bulk reminders until they're back.
  const parkedInvoiceIds = new Set(list.waiting.flatMap((w) => w.task.kind === 'chase_overdue' ? w.task.customer.invoices.map((i) => i.invoiceId) : []))
  const reminderCandidates = hasOverdue && !test
    ? await loadReminderCandidates(supabase, today).then((c) => c.filter((x) => !parkedInvoiceIds.has(x.invoiceId))).catch(() => null)
    : null

  const ready = list.tasks.filter((t) => t.group === 'ready')
  const check = list.tasks.filter((t) => t.group === 'check')
  const old = list.tasks.filter((t) => t.group === 'old')
  const { summary } = list

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 mb-1">
        <ListChecks size={22} className="text-sage-500" />
        <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-sage-800">Accounts to-do</h1>
      </div>
      <p className="text-sm text-sage-500 mb-5">
        Money to chase, invoices to send and records to check. Once something is sorted it drops off by itself.
      </p>

      {test && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-lg bg-violet-50 border border-violet-200 px-4 py-3 text-sm text-violet-800">
          <span className="flex items-center gap-2"><FlaskConical size={16} /> Test view — only test records. Emails go to the test customer’s address.</span>
          <Link href={ACCOUNTS_LIST_PATH} className="font-medium underline whitespace-nowrap">Back to real list</Link>
        </div>
      )}

      {list.dataVisible && (
        <div className={`grid gap-2 sm:gap-3 mb-6 ${summary.waiting ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
          <Stat label="Ready to do" value={String(summary.ready)} tone={summary.ready ? 'red' : 'sage'} />
          <Stat label="To check" value={String(summary.check)} tone={summary.check ? 'amber' : 'sage'} />
          <Stat
            label={summary.overdueCustomers ? `Overdue · ${summary.overdueCustomers} customer${summary.overdueCustomers === 1 ? '' : 's'}` : 'Overdue'}
            value={money(summary.overdueTotal)}
            tone={summary.overdueTotal ? 'red' : 'sage'}
          />
          {summary.waiting > 0 && <Stat label="Waiting to follow up" value={String(summary.waiting)} tone="sage" />}
        </div>
      )}

      {list.problems.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 mb-6 text-sm text-red-800">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} /> Part of the list couldn’t load — it may be incomplete</p>
          <ul className="mt-1 ml-6 list-disc">
            {list.problems.map((p) => <li key={p.section}>{p.message}</li>)}
          </ul>
          <p className="mt-1 text-xs text-red-700">Refresh to try again. If it keeps happening, tell Mike.</p>
        </div>
      )}

      {isAllClear(list) && (
        <div className="rounded-xl border border-sage-200 bg-sage-50 px-5 py-6 mb-6 text-center">
          <CheckCircle2 size={28} className="mx-auto text-sage-500 mb-2" />
          <p className="font-semibold text-sage-800">{test ? 'No test records to work through' : 'All sorted'}</p>
          <p className="text-sm text-sage-600">{test ? 'Run the test-records seed SQL to add one of each task.' : 'Nothing to chase, send or check right now.'}</p>
        </div>
      )}

      {isOnlyWaiting(list) && (
        <div className="rounded-xl border border-sage-200 bg-sage-50 px-5 py-6 mb-6 text-center">
          <Clock size={28} className="mx-auto text-sage-500 mb-2" />
          <p className="font-semibold text-sage-800">Nothing to do right now</p>
          <p className="text-sm text-sage-600">
            {list.waiting.length} parked to follow up later — {list.waiting.length === 1 ? 'it comes' : 'they come'} back to the list by {list.waiting.length === 1 ? 'itself' : 'themselves'}.
          </p>
        </div>
      )}

      {ready.length > 0 && (
        <Group heading="Ready to do" note="Money you can act on now.">
          {kindsIn(ready).map((kind) => (
            <KindBlock key={kind} kind={kind} test={test} tasks={ready.filter((t) => t.kind === kind)}>
              {kind === 'chase_overdue' && reminderCandidates && reminderCandidates.length > 0 && (
                <details className="border-t border-gray-100 px-4 py-3 group">
                  <summary className="cursor-pointer text-sm font-medium text-sage-700 flex items-center gap-2 list-none">
                    <Send size={14} /> Send reminders to several at once
                  </summary>
                  <div className="mt-3"><OverdueRemindersList candidates={reminderCandidates} /></div>
                </details>
              )}
            </KindBlock>
          ))}
        </Group>
      )}

      {check.length > 0 && (
        <Group heading="To check" note="Find something out first, then sort it.">
          {kindsIn(check).map((kind) => (
            <KindBlock key={kind} kind={kind} test={test} tasks={check.filter((t) => t.kind === kind)} />
          ))}
        </Group>
      )}

      {old.length > 0 && (
        <details className="mb-6 rounded-xl border border-gray-100 bg-white shadow-sm">
          <summary className="cursor-pointer px-4 py-3 flex items-center justify-between gap-2 list-none">
            <span className="font-semibold text-sage-800">Old records to tidy up ({old.length})</span>
            <span className="text-xs text-sage-500">over {OLD_TASK_DAYS} days old · tap to show</span>
          </summary>
          <div className="border-t border-gray-100">
            {kindsIn(old).map((kind) => (
              <div key={kind}>
                <p className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-sage-500">{KIND_TITLES[kind]} ({old.filter((t) => t.kind === kind).length})</p>
                <div className="divide-y divide-gray-100">
                  {old.filter((t) => t.kind === kind).map((t) => <TaskRow key={t.key} task={t} test={test} />)}
                </div>
              </div>
            ))}
          </div>
        </details>
      )}

      {list.waiting.length > 0 && (
        <details className="mb-6 rounded-xl border border-gray-100 bg-white shadow-sm" id="waiting">
          <summary className="cursor-pointer px-4 py-3 flex items-center justify-between gap-2 list-none">
            <span className="flex items-center gap-2 font-semibold text-sage-800"><Clock size={16} className="text-sage-500" /> Waiting to follow up ({list.waiting.length})</span>
            <span className="text-xs text-sage-500">back by themselves · tap to show</span>
          </summary>
          <div className="border-t border-gray-100 divide-y divide-gray-100">
            {list.waiting.map((w) => <WaitingRow key={w.task.key} item={w} test={test} />)}
          </div>
          <p className="border-t border-gray-100 px-4 py-2 text-xs text-sage-500">
            Each comes back on its date, or sooner if another invoice goes overdue or the amount owing goes up. Nothing on the invoice changes while it waits.
          </p>
        </details>
      )}

      {!test && (
        <div className="mt-8">
          <SendAccountsTodoButton />
        </div>
      )}
      <p className="mt-6 text-xs text-sage-400">
        {test
          ? <Link href={ACCOUNTS_LIST_PATH} className="underline">Back to the real list</Link>
          : <>Trying the buttons? <Link href={listPath(true)} className="underline">Open the test view</Link> (test records only).</>}
      </p>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'red' | 'amber' | 'sage' }) {
  const color = tone === 'red' ? 'text-red-600' : tone === 'amber' ? 'text-amber-600' : 'text-sage-800'
  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-sm px-3 py-3">
      <p className={`text-lg sm:text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-[11px] sm:text-xs font-medium text-sage-600 leading-tight">{label}</p>
    </div>
  )
}

function Group({ heading, note, children }: { heading: string; note: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-500 px-1">{heading}</h2>
      <p className="text-xs text-sage-500 px-1 mb-2">{note}</p>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

function KindBlock({ kind, tasks, test, children }: { kind: TaskKind; tasks: AccountsTask[]; test: boolean; children?: React.ReactNode }) {
  const total = kind === 'chase_overdue'
    ? tasks.reduce((s, t) => s + (t.kind === 'chase_overdue' ? t.customer.total : 0), 0)
    : null
  return (
    <div id={kind} className="rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden scroll-mt-20">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-100">
        <h3 className="font-semibold text-sage-800">{KIND_TITLES[kind]} <span className="text-sage-500 font-normal">({tasks.length})</span></h3>
        {total != null && <span className="text-sm font-semibold text-red-600 tabular-nums">{money(total)}</span>}
      </div>
      <div className="divide-y divide-gray-100">
        {tasks.map((t) => <TaskRow key={t.key} task={t} test={test} />)}
      </div>
      {children}
    </div>
  )
}
