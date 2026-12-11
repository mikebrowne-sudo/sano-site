// "Follow up later" on an Accounts to-do task.
//
// Carol can park an overdue customer ("promised to pay Friday") or a
// payment-not-found invoice ("waiting to hear from Mike") until a date. The
// task moves to "Waiting to follow up" and comes back by itself:
//   - on the date (never more than FOLLOW_UP_MAX_DAYS ahead), or
//   - EARLY if things change: another invoice goes overdue for that customer,
//     or the amount owing goes up (the follow-up remembers what it covered).
// Nothing about the invoice changes — balance, status and due date stay as
// they are. A follow-up is never deleted; it's cleared when replaced or when
// Carol brings the task back.

import type { SupabaseClient } from '@supabase/supabase-js'
import type { AccountsTask, FollowUp, FollowUpCovers, FollowUpReturn, TaskKind, WaitingTask } from './types'

export const FOLLOW_UP_MAX_DAYS = 30
export const FOLLOW_UP_NOTE_MAX = 500
const FOLLOWABLE: TaskKind[] = ['chase_overdue', 'payment_not_found']

const round2 = (n: number) => Math.round(n * 100) / 100
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Whole days from a to b (YYYY-MM-DD). */
function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)
}

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function canFollowUp(kind: TaskKind): boolean {
  return FOLLOWABLE.includes(kind)
}

/** What the follow-up covers right now — the invoices and the amount owing. */
export function coversFor(task: AccountsTask): FollowUpCovers | null {
  if (task.kind === 'chase_overdue') {
    return { invoiceIds: task.customer.invoices.map((i) => i.invoiceId), amount: round2(task.customer.total) }
  }
  if (task.kind === 'payment_not_found') {
    return { invoiceIds: [task.payment.invoiceId], amount: round2(task.payment.total) }
  }
  return null
}

/** Plain-English check of a chosen date; null = fine. */
export function validateFollowUpDate(date: string, today: string): string | null {
  if (!ISO_DATE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return 'Pick a date to follow up.'
  const ahead = daysBetween(today, date)
  if (ahead < 1) return 'Pick a date after today.'
  if (ahead > FOLLOW_UP_MAX_DAYS) return `Pick a date within ${FOLLOW_UP_MAX_DAYS} days — it has to come back to the list by then.`
  return null
}

/** Quick picks: Tomorrow · Monday (the next one; left out when it IS tomorrow) · In a week. */
export function quickPicks(today: string): Array<{ label: string; date: string }> {
  const tomorrow = addDays(today, 1)
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay() // 0 = Sunday
  const toMonday = ((8 - dow) % 7) || 7
  const monday = addDays(today, toMonday)
  const picks = [{ label: 'Tomorrow', date: tomorrow }]
  if (monday !== tomorrow) picks.push({ label: 'Monday', date: monday })
  picks.push({ label: 'In a week', date: addDays(today, 7) })
  return picks
}

/**
 * Is this task still waiting, or has it come back (and why)?
 * Back on the date, back early when an invoice is added or the amount goes up.
 */
export function followUpState(task: AccountsTask, f: FollowUp, today: string): { waiting: true } | { waiting: false; returned: FollowUpReturn } {
  if (f.followUpOn <= today) return { waiting: false, returned: 'due' }
  // Belt and braces: never parked more than the cap, whatever the row says.
  if (daysBetween(today, f.followUpOn) > FOLLOW_UP_MAX_DAYS) return { waiting: false, returned: 'due' }
  const now = coversFor(task)
  if (now && f.covers) {
    const before = new Set(f.covers.invoiceIds)
    if (now.invoiceIds.some((id) => !before.has(id))) return { waiting: false, returned: 'new_invoice' }
    if (now.amount > round2(f.covers.amount) + 0.005) return { waiting: false, returned: 'amount_up' }
  }
  return { waiting: true }
}

/**
 * Split the task list into what's on the list and what's waiting. Uses the
 * latest open follow-up per task. A task that has come back keeps a note of
 * its follow-up so the row can say why it's back.
 */
export function applyFollowUps(tasks: AccountsTask[], followUps: FollowUp[], today: string): { tasks: AccountsTask[]; waiting: WaitingTask[] } {
  const latest = new Map<string, FollowUp>()
  for (const f of followUps) {
    const cur = latest.get(f.taskKey)
    if (!cur || f.createdAt > cur.createdAt) latest.set(f.taskKey, f)
  }
  const out: AccountsTask[] = []
  const waiting: WaitingTask[] = []
  for (const t of tasks) {
    const f = canFollowUp(t.kind) ? latest.get(t.key) : undefined
    if (!f) { out.push(t); continue }
    const s = followUpState(t, f, today)
    if (s.waiting) waiting.push({ task: t, followUp: f })
    else out.push({ ...t, followUp: { on: f.followUpOn, note: f.note, returned: s.returned } })
  }
  waiting.sort((a, b) => a.followUp.followUpOn.localeCompare(b.followUp.followUpOn))
  return { tasks: out, waiting }
}

/**
 * Reminders go at least 7 days apart, so a customer whose overdue invoices
 * were ALL chased (reminder, statement or text) in the last 7 days has nothing
 * to do yet: it waits by itself and comes back when the first can be chased
 * again. One new, never-chased overdue invoice keeps it on the list.
 *
 * A follow-up Carol set wins while it's waiting. Once it's back, a chase
 * sent since then parks it again: back on its date → chased on or after that
 * date (a reminder sent BEFORE a "promised Friday" date doesn't hide the
 * Friday check); back early → every invoice, the new one included, has been
 * chased in the last 7 days.
 */
export function parkRecentlyChased(
  r: { tasks: AccountsTask[]; waiting: WaitingTask[] },
  today: string,
): { tasks: AccountsTask[]; waiting: WaitingTask[] } {
  const tasks: AccountsTask[] = []
  const waiting = [...r.waiting]
  for (const t of r.tasks) {
    const wait = t.kind === 'chase_overdue' ? t.customer.waitDays ?? null : null
    const back = t.kind === 'chase_overdue' ? t.followUp : undefined
    const chasedSinceBack = !back || back.returned !== 'due'
      || (t.kind === 'chase_overdue' && (t.customer.lastChasedOn ?? '') >= back.on)
    if (t.kind !== 'chase_overdue' || !wait || wait <= 0 || !chasedSinceBack) { tasks.push(t); continue }
    waiting.push({
      task: t,
      followUp: {
        id: `auto:${t.key}`, taskKey: t.key, followUpOn: addDays(today, wait), note: null, covers: null,
        createdBy: null, createdAt: t.customer.lastChasedOn ?? today, auto: 'recent_chase',
      },
    })
  }
  waiting.sort((a, b) => a.followUp.followUpOn.localeCompare(b.followUp.followUpOn))
  return { tasks, waiting }
}

/** Why a task is back on the list, for its row and task page. */
export function returnedNote(f: { on: string; returned: FollowUpReturn }, fmt: (iso: string) => string): string {
  switch (f.returned) {
    case 'new_invoice': return `Back early — another invoice went overdue (was waiting until ${fmt(f.on)})`
    case 'amount_up': return `Back early — the amount owing went up (was waiting until ${fmt(f.on)})`
    default: return `Follow-up due ${fmt(f.on)}`
  }
}

type Row = {
  id: string; task_key: string; follow_up_on: string; note: string | null
  covers: { invoiceIds?: unknown; amount?: unknown } | null
  created_by: string | null; created_at: string
}

function toFollowUp(r: Row): FollowUp {
  const ids = Array.isArray(r.covers?.invoiceIds) ? (r.covers!.invoiceIds as unknown[]).filter((x): x is string => typeof x === 'string') : null
  const amount = typeof r.covers?.amount === 'number' ? r.covers.amount : null
  return {
    id: r.id,
    taskKey: r.task_key,
    followUpOn: r.follow_up_on.slice(0, 10),
    note: r.note,
    covers: ids && amount != null ? { invoiceIds: ids, amount } : null,
    createdBy: r.created_by,
    createdAt: r.created_at,
  }
}

/** Open (not cleared) follow-ups for these task keys. Throws on a load error. */
export async function loadOpenFollowUps(supabase: SupabaseClient, keys: string[]): Promise<FollowUp[]> {
  const unique = Array.from(new Set(keys))
  if (unique.length === 0) return []
  const { data, error } = await supabase.from('accounts_followups')
    .select('id, task_key, follow_up_on, note, covers, created_by, created_at')
    .in('task_key', unique)
    .is('cleared_at', null)
  if (error) throw new Error(error.message)
  return ((data ?? []) as Row[]).map(toFollowUp)
}
