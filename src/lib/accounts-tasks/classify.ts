// PURE: turn the loaded records into the Accounts to-do task list.
// A section that failed to load arrives as null and contributes nothing — the
// loader records it as a problem so the gap is shown, not hidden.

import { daysBetween, type UnbilledJob } from '../unbilled-jobs'
import type { OverdueClientGroup } from '../overdue-chase'
import type { PaidNoMoney } from '../paid-without-money'
import {
  OLD_TASK_DAYS,
  type AccountsSummary, type AccountsTask, type DraftInvoice, type TaskGroup, type TaskKind, type WaitingTask,
} from './types'

export interface ClassifyInput {
  /** NZ date, YYYY-MM-DD. */
  today: string
  drafts: DraftInvoice[] | null
  unbilled: UnbilledJob[] | null
  overdue: OverdueClientGroup[] | null
  paidNoMoney: PaidNoMoney[] | null
}

const GROUP_ORDER: Record<TaskGroup, number> = { ready: 0, check: 1, old: 2 }
export const KIND_ORDER: Record<TaskKind, number> = {
  send_draft: 0, invoice_job: 1, chase_overdue: 2, confirm_job: 3, maybe_billed: 4, payment_not_found: 5,
}

const JOB_KIND = { not_invoiced: 'invoice_job', not_done: 'confirm_job', check_archived: 'maybe_billed' } as const

function checkGroup(ageDays: number): TaskGroup {
  return ageDays > OLD_TASK_DAYS ? 'old' : 'check'
}

/** A draft built from the job list — only used when the draft list itself failed to load. */
function draftFromJob(j: UnbilledJob): DraftInvoice {
  return {
    invoiceId: j.invoiceId as string,
    invoiceNumber: j.invoiceNumber ?? '—',
    clientName: j.clientName,
    address: j.address,
    total: j.jobPrice ?? 0,
    workDate: j.scheduledDate,
    daysPast: j.daysPast,
    jobId: j.id,
    jobNumber: j.jobNumber,
    recurring: j.recurring,
  }
}

export function classifyAccountsTasks(input: ClassifyInput): AccountsTask[] {
  const byKey = new Map<string, AccountsTask>()
  const add = (t: AccountsTask) => { if (!byKey.has(t.key)) byKey.set(t.key, t) }

  for (const d of input.drafts ?? []) {
    add({ key: `invoice:${d.invoiceId}`, kind: 'send_draft', group: 'ready', ageDays: d.daysPast, draft: d })
  }

  for (const j of input.unbilled ?? []) {
    if (j.stage === 'invoice_draft') {
      // The draft itself is the task (keyed by invoice). Fall back to the
      // job's view of it only when the draft list didn't load.
      if (input.drafts === null && j.invoiceId) {
        add({ key: `invoice:${j.invoiceId}`, kind: 'send_draft', group: 'ready', ageDays: j.daysPast, draft: draftFromJob(j) })
      }
      continue
    }
    const kind = JOB_KIND[j.stage]
    add({
      key: `job:${j.id}`,
      kind,
      group: kind === 'invoice_job' ? 'ready' : checkGroup(j.daysPast),
      ageDays: j.daysPast,
      job: j,
    })
  }

  for (const c of input.overdue ?? []) {
    add({ key: `customer:${c.clientKey}`, kind: 'chase_overdue', group: 'ready', ageDays: c.oldestDays, customer: c })
  }

  for (const p of input.paidNoMoney ?? []) {
    add({
      key: `invoice:${p.invoiceId}`, kind: 'payment_not_found', group: 'check',
      ageDays: p.datePaid ? Math.max(0, daysBetween(p.datePaid, input.today)) : 0, payment: p,
    })
  }

  return sortTasks(Array.from(byKey.values()))
}

/** Group, then type, then: overdue biggest first, everything else oldest first. */
export function sortTasks(tasks: AccountsTask[]): AccountsTask[] {
  return [...tasks].sort((a, b) =>
    GROUP_ORDER[a.group] - GROUP_ORDER[b.group]
    || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
    || (a.kind === 'chase_overdue' && b.kind === 'chase_overdue'
      ? b.customer.total - a.customer.total
      : b.ageDays - a.ageDays))
}

/** `waiting` = tasks parked with "Follow up later": counted, and their overdue money still counts as overdue. */
export function summariseTasks(tasks: AccountsTask[], waiting: WaitingTask[] = []): AccountsSummary {
  const overdue = [...tasks, ...waiting.map((w) => w.task)]
    .filter((t): t is Extract<AccountsTask, { kind: 'chase_overdue' }> => t.kind === 'chase_overdue')
  return {
    waiting: waiting.length,
    total: tasks.length,
    ready: tasks.filter((t) => t.group === 'ready').length,
    check: tasks.filter((t) => t.group === 'check').length,
    old: tasks.filter((t) => t.group === 'old').length,
    overdueTotal: Math.round(overdue.reduce((s, t) => s + t.customer.total, 0) * 100) / 100,
    overdueCustomers: overdue.length,
  }
}
