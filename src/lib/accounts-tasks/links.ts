// Where tasks live and link to. One place, so the email, dashboard, list,
// task pages and return bar all agree.

import type { AccountsTask } from './types'

/** The Accounts to-do list (Money → Accounts to-do). */
export const ACCOUNTS_LIST_PATH = '/portal/accounts'

/** Added to job/invoice links opened from a task, so those pages show the return bar. */
export const RETURN_PARAM = 'from=accounts'

export type RecordType = 'job' | 'invoice' | 'customer'

export function parseTaskKey(key: string): { type: RecordType; id: string } | null {
  const i = key.indexOf(':')
  if (i < 1) return null
  const type = key.slice(0, i)
  const id = key.slice(i + 1)
  if (!id || (type !== 'job' && type !== 'invoice' && type !== 'customer')) return null
  return { type, id }
}

/** Admin test view: only is_test records, so every button can be tried safely. */
export const TEST_PARAM = 'test=1'

/** The list, or the test view of it. */
export function listPath(test = false): string {
  return test ? `${ACCOUNTS_LIST_PATH}?${TEST_PARAM}` : ACCOUNTS_LIST_PATH
}

/** The task page: /portal/accounts/job/<id> etc. Safe to link from old emails. */
export function taskPath(t: AccountsTask, opts: { test?: boolean } = {}): string {
  const k = parseTaskKey(t.key)
  if (!k) return listPath(!!opts.test)
  return `${ACCOUNTS_LIST_PATH}/${k.type}/${encodeURIComponent(k.id)}${opts.test ? `?${TEST_PARAM}` : ''}`
}

/** The record a task is about (job, invoice, or the customer's oldest overdue invoice). */
export function taskRecordPath(t: AccountsTask): string {
  switch (t.kind) {
    case 'send_draft': return `/portal/invoices/${t.draft.invoiceId}`
    case 'payment_not_found': return `/portal/invoices/${t.payment.invoiceId}`
    case 'chase_overdue': return `/portal/invoices/${t.customer.invoices[0]?.invoiceId ?? ''}`
    default: return `/portal/jobs/${t.job.id}`
  }
}

/**
 * The live task for a record, if it still has one. `moved` = the record's
 * work has moved on to a different task (a job whose invoice is now a draft,
 * a draft that's now overdue) — so an old link still lands somewhere useful.
 */
export function findTaskForRecord(
  tasks: AccountsTask[], type: RecordType, id: string,
): { task: AccountsTask; moved: boolean } | null {
  const exact = tasks.find((t) => t.key === `${type}:${id}`)
  if (exact) return { task: exact, moved: false }
  const related = tasks.find((t) =>
    (type === 'job' && t.kind === 'send_draft' && t.draft.jobId === id)
    || (type === 'invoice' && t.kind === 'chase_overdue' && t.customer.invoices.some((i) => i.invoiceId === id)))
  return related ? { task: related, moved: true } : null
}

/** The next task after this one: same type first, then anything still to do (old records last). */
export function nextTask(tasks: AccountsTask[], current: { key: string; kind?: AccountsTask['kind'] }): AccountsTask | null {
  const rest = tasks.filter((t) => t.key !== current.key)
  return rest.find((t) => t.kind === current.kind && t.group !== 'old')
    ?? rest.find((t) => t.group !== 'old')
    ?? rest[0]
    ?? null
}
