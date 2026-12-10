// One Accounts to-do task: what to do, why it's listed, the record, the best
// next step and the alternatives. Email links land here, so an old link for
// something already sorted gets a friendly "already sorted" + next task, and a
// record whose work has moved on (job → draft invoice) shows its current task.
// It never says "sorted" if the part of the list it depends on failed to load.

import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { nzToday } from '@/lib/nz-date'
import { loadAccountsTasks } from '@/lib/accounts-tasks/load'
import { describeTask } from '@/lib/accounts-tasks/describe'
import { ACCOUNTS_LIST_PATH, findTaskForRecord, nextTask, taskPath, type RecordType } from '@/lib/accounts-tasks/links'
import type { AccountsTask, TaskSection } from '@/lib/accounts-tasks/types'
import { REMINDER_LABEL, type ReminderStage } from '@/lib/invoice-reminders'
import { money } from '../../_components/TaskRow'
import { loadSortedState } from './_sorted'

const SECTIONS_FOR: Record<RecordType, TaskSection[]> = {
  job: ['jobs', 'drafts'],
  invoice: ['drafts', 'payments', 'overdue'],
  customer: ['overdue'],
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' })

export default async function AccountsTaskPage({ params }: { params: { type: string; id: string } }) {
  const type = params.type as RecordType
  if (type !== 'job' && type !== 'invoice' && type !== 'customer') notFound()
  let id = params.id
  try { id = decodeURIComponent(params.id) } catch { /* malformed link — use as-is */ }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) redirect('/portal')

  const list = await loadAccountsTasks(supabase, nzToday())
  const found = findTaskForRecord(list.tasks, type, id)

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
    const sorted = await loadSortedState(supabase, type, id)
    const next = nextTask(list.tasks, { key: `${type}:${id}` })
    return (
      <Shell>
        <div className="rounded-xl border border-sage-200 bg-sage-50 px-5 py-6 text-center">
          <CheckCircle2 size={30} className="mx-auto text-sage-500 mb-2" />
          <p className="text-lg font-semibold text-sage-800">This one’s already sorted</p>
          <p className="text-sm text-sage-600 mt-1">{sorted.message}</p>
          {sorted.href && <Link href={sorted.href} className="inline-block mt-2 text-sm text-sage-700 underline">{sorted.linkLabel ?? 'Open it'}</Link>}
        </div>
        <NextAndBack next={next} />
      </Shell>
    )
  }

  const { task, moved } = found
  const d = describeTask(task)
  const position = list.tasks.findIndex((t) => t.key === task.key) + 1
  const next = nextTask(list.tasks, task)
  const extras = await loadExtras(supabase, task)

  return (
    <Shell position={`${position} of ${list.tasks.length}`}>
      {moved && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 mb-4 text-sm text-amber-800">
          {movedNote(task, id)}
        </div>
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

        <div className="px-5 pb-5">
          <Link
            href={d.primary.href}
            className="flex items-center justify-center gap-2 w-full rounded-lg bg-sage-600 hover:bg-sage-700 text-white font-semibold px-4 py-3.5 text-base transition-colors"
          >
            {d.primary.label} <ArrowRight size={18} />
          </Link>
          {d.primary.hint && <p className="text-xs text-sage-500 text-center mt-2">{d.primary.hint}</p>}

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
      </div>

      <NextAndBack next={next} />
    </Shell>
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
  return (
    <div className="mt-4 flex flex-col sm:flex-row gap-2">
      {next && (
        <Link href={taskPath(next)} className="flex-1 flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 hover:bg-sage-50">
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-sage-500">Next task</span>
            <span className="block text-sm font-medium text-sage-800 truncate">{describeTask(next).what} — {describeTask(next).title}</span>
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
async function loadExtras(supabase: ReturnType<typeof createClient>, task: AccountsTask): Promise<React.ReactNode> {
  if (task.kind === 'chase_overdue') {
    const ids = task.customer.invoices.map((i) => i.invoiceId)
    const { data } = await supabase.from('invoice_reminders').select('invoice_id, stage, sent_at').in('invoice_id', ids).order('sent_at', { ascending: false })
    const last = new Map<string, { stage: number; sent_at: string }>()
    for (const r of (data ?? []) as Array<{ invoice_id: string; stage: number; sent_at: string }>) if (!last.has(r.invoice_id)) last.set(r.invoice_id, r)
    return (
      <ul className="mt-3 divide-y divide-sage-100 border-t border-sage-100">
        {task.customer.invoices.map((i) => {
          const r = last.get(i.invoiceId)
          return (
            <li key={i.invoiceId} className="flex items-start justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <Link href={`/portal/invoices/${i.invoiceId}?from=accounts`} className="font-medium text-sage-800 underline">{i.invoiceNumber}</Link>
                <span className="text-sage-600"> · {i.daysOverdue} day{i.daysOverdue === 1 ? '' : 's'} late</span>
                <span className="block text-xs text-sage-500">
                  {r ? `Last reminder: ${REMINDER_LABEL[r.stage as ReminderStage] ?? `Reminder ${r.stage}`}, ${fmtDate(r.sent_at)}` : 'No reminder sent yet'}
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
