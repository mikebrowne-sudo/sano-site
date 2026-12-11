// Reminders (emails, statements, texts) to one invoice go at least 7 days
// apart — the schedule, the resend guard, the Accounts to-do and the cron's
// overdue text all follow the same rule.
import { readFileSync } from 'fs'
import { join } from 'path'
import { reminderStatus, MIN_DAYS_BETWEEN_REMINDERS } from '@/lib/invoice-reminders'
import { findRecentChase, lastChaseByInvoice, loadChases, recentChaseNote } from '@/lib/recent-chase'
import { groupOverdue, type OverdueClientGroup, type OverdueRow } from '@/lib/overdue-chase'
import { applyFollowUps, parkRecentlyChased } from '@/lib/accounts-tasks/followups'
import type { AccountsTask, FollowUp } from '@/lib/accounts-tasks/types'

// 11 Dec 2026, 10:00 NZDT
const NOW = Date.parse('2026-12-10T21:00:00Z')
const TODAY = '2026-12-11'

describe('reminderStatus — 7-day gap', () => {
  it('is 7 days', () => expect(MIN_DAYS_BETWEEN_REMINDERS).toBe(7))

  it('holds a reminder back until 7 days after the last chase, however late it is', () => {
    // First reminder went late, on day 30 — the second is on schedule but waits.
    expect(reminderStatus(33, 1, 3)).toEqual({ kind: 'waiting', stage: 2, dueInDays: 4 })
    expect(reminderStatus(37, 1, 7)).toEqual({ kind: 'due', stage: 2 })
  })

  it('a statement or text counts too — even before the first reminder', () => {
    expect(reminderStatus(5, 0, 2)).toEqual({ kind: 'waiting', stage: 1, dueInDays: 5 })
    expect(reminderStatus(0, 0, 0)).toEqual({ kind: 'waiting', stage: 1, dueInDays: 7 })
  })

  it('the schedule wins when it is later than the gap', () => {
    expect(reminderStatus(4, 1, 1)).toEqual({ kind: 'waiting', stage: 2, dueInDays: 6 })
    expect(reminderStatus(8, 1, 5)).toEqual({ kind: 'waiting', stage: 2, dueInDays: 2 })
  })

  it('never chased behaves exactly as before', () => {
    expect(reminderStatus(3, 0, null)).toEqual({ kind: 'due', stage: 1 })
    expect(reminderStatus(10, 1)).toEqual({ kind: 'due', stage: 2 })
    expect(reminderStatus(40, 3, 1)).toEqual({ kind: 'call' })
  })
})

describe('recentChaseNote', () => {
  it('says how long ago in days once past today, and names the rule', () => {
    expect(recentChaseNote({ kind: 'reminder', at: '2026-12-08T01:00:00Z', by: 'u' }, NOW, 'Carol'))
      .toBe('A reminder was sent 3 days ago by Carol. Reminders go at least 7 days apart.')
    expect(recentChaseNote({ kind: 'statement', at: '2026-12-10T01:00:00Z', by: null }, NOW, null))
      .toBe('A statement was sent yesterday. Reminders go at least 7 days apart.')
    expect(recentChaseNote({ kind: 'text', at: '2026-12-10T18:00:00Z', by: null }, NOW, null))
      .toBe('An overdue text was sent 3 hours ago. Reminders go at least 7 days apart.')
  })
  it('keeps the minutes wording for a double-send', () => {
    expect(recentChaseNote({ kind: 'reminder', at: '2026-12-10T20:56:00Z', by: 'u' }, NOW, 'Carol')).toBe('A reminder was sent 4 minutes ago by Carol.')
  })
})

// A tiny Supabase stand-in: each table resolves to fixed rows, whatever the filters.
function fakeSupabase(tables: Record<string, unknown[]>) {
  const chain = (rows: unknown[]) => {
    const q: Record<string, unknown> = {}
    for (const m of ['select', 'in', 'eq', 'not', 'overlaps', 'gte', 'order', 'limit']) q[m] = () => q
    q.then = (res: (v: { data: unknown[] }) => unknown) => Promise.resolve({ data: rows }).then(res)
    return q
  }
  return { from: (t: string) => chain(tables[t] ?? []) } as never
}

describe('loadChases + findRecentChase', () => {
  const sb = fakeSupabase({
    invoice_reminders: [{ invoice_id: 'a', sent_at: '2026-11-20T01:00:00Z', sent_by: 'u1' }],
    statements: [{ invoice_ids: ['a', 'zz'], sent_at: '2026-12-08T01:00:00Z', sent_by: 'u2' }],
    notification_logs: [{ related_invoice_id: 'b', sent_at: '2026-12-01T01:00:00Z' }],
  })

  it('gathers reminders, statements listing the invoice and texts, newest first', async () => {
    const chases = await loadChases(sb, ['a', 'b'])
    expect(chases.map((c) => `${c.invoiceId}:${c.kind}`)).toEqual(['a:statement', 'b:text', 'a:reminder'])
    const last = lastChaseByInvoice(chases)
    expect(last.get('a')?.kind).toBe('statement')
    expect(last.get('b')?.kind).toBe('text')
  })

  it('asks first inside the 7 days, not after', async () => {
    expect(await findRecentChase(sb, { invoiceIds: ['a'] }, NOW)).toEqual({ kind: 'statement', at: '2026-12-08T01:00:00Z', by: 'u2' })
    // b was texted 10 days ago — fine to send.
    expect(await findRecentChase(sb, { invoiceIds: ['b'] }, NOW)).toBeNull()
  })

  it('counts NZ calendar days: day 7 is clear', async () => {
    const sb7 = fakeSupabase({ invoice_reminders: [{ invoice_id: 'a', sent_at: '2026-12-04T04:00:00Z', sent_by: null }] }) // 4 Dec 5pm NZ
    expect(await findRecentChase(sb7, { invoiceIds: ['a'] }, NOW)).toBeNull()
    const sb6 = fakeSupabase({ invoice_reminders: [{ invoice_id: 'a', sent_at: '2026-12-05T04:00:00Z', sent_by: null }] })
    expect(await findRecentChase(sb6, { invoiceIds: ['a'] }, NOW)).not.toBeNull()
  })
})

describe('groupOverdue — wait days', () => {
  const row = (over: Partial<OverdueRow>): OverdueRow => ({
    invoiceId: 'a', invoiceNumber: 'INV-1', clientKey: 'c', clientName: 'C', clientPhone: null,
    amount: 100, daysOverdue: 20, remindersSent: 1, contact: null, ...over,
  })

  it('waits until the first invoice can be chased again', () => {
    const [g] = groupOverdue([
      row({ invoiceId: 'a', daysSinceLastChase: 2, lastChasedOn: '2026-12-09' }),
      row({ invoiceId: 'b', daysSinceLastChase: 5, lastChasedOn: '2026-12-06' }),
    ])
    expect(g.waitDays).toBe(2)
    expect(g.lastChasedOn).toBe('2026-12-09')
  })

  it('one never-chased or long-ago invoice keeps them on the list', () => {
    expect(groupOverdue([row({ daysSinceLastChase: 2 }), row({ invoiceId: 'b', daysSinceLastChase: null })])[0].waitDays).toBeNull()
    expect(groupOverdue([row({ daysSinceLastChase: 9 })])[0].waitDays).toBeNull()
  })
})

describe('parkRecentlyChased', () => {
  const customer = (over: Partial<OverdueClientGroup> = {}): AccountsTask => ({
    key: 'customer:c1', group: 'ready', ageDays: 20, kind: 'chase_overdue',
    customer: {
      clientKey: 'c1', clientName: 'B&T Onehunga', clientPhone: null, total: 2005, oldestDays: 27,
      remindersSent: 1, callName: null, callPhone: null,
      invoices: [{ invoiceId: 'i1', invoiceNumber: 'INV-0500', amount: 2005, daysOverdue: 27 }],
      ...over,
    },
  })
  const fu = (over: Partial<FollowUp> = {}): FollowUp => ({
    id: 'f1', taskKey: 'customer:c1', followUpOn: '2026-12-12', note: 'Promised Friday',
    covers: { invoiceIds: ['i1'], amount: 2005 }, createdBy: 'u1', createdAt: '2026-12-10T01:00:00Z', ...over,
  })

  it('parks a customer chased in the last 7 days, back when the gap is up', () => {
    const { tasks, waiting } = parkRecentlyChased({ tasks: [customer({ waitDays: 4, lastChasedOn: '2026-12-08' })], waiting: [] }, TODAY)
    expect(tasks).toHaveLength(0)
    expect(waiting[0].followUp).toMatchObject({ followUpOn: '2026-12-15', createdAt: '2026-12-08', auto: 'recent_chase', createdBy: null })
  })

  it('leaves everyone else on the list', () => {
    const { tasks, waiting } = parkRecentlyChased({ tasks: [customer({ waitDays: null })], waiting: [] }, TODAY)
    expect(tasks).toHaveLength(1)
    expect(waiting).toHaveLength(0)
  })

  it("a waiting follow-up Carol set wins", () => {
    const parked = applyFollowUps([customer({ waitDays: 4 })], [fu({ followUpOn: '2026-12-20' })], TODAY)
    const a = parkRecentlyChased(parked, TODAY)
    expect(a.waiting).toHaveLength(1)
    expect(a.waiting[0].followUp.auto).toBeUndefined()
  })

  it("back on its date: a chase sent before the date doesn't hide it, one sent since does", () => {
    const back = applyFollowUps([customer({ waitDays: 4, lastChasedOn: '2026-12-08' })], [fu({ followUpOn: TODAY })], TODAY)
    expect(parkRecentlyChased(back, TODAY).tasks).toHaveLength(1)

    const chasedSince = applyFollowUps([customer({ waitDays: 7, lastChasedOn: TODAY })], [fu({ followUpOn: TODAY })], TODAY)
    const r = parkRecentlyChased(chasedSince, TODAY)
    expect(r.tasks).toHaveLength(0)
    expect(r.waiting[0].followUp).toMatchObject({ auto: 'recent_chase', followUpOn: '2026-12-18' })
  })

  it("back early (another invoice went overdue): parked again once every invoice has been chased", () => {
    const twoInvoices = { invoices: [
      { invoiceId: 'i1', invoiceNumber: 'INV-0500', amount: 2005, daysOverdue: 27 },
      { invoiceId: 'i2', invoiceNumber: 'INV-0510', amount: 100, daysOverdue: 2 },
    ] }
    const early = (waitDays: number | null) =>
      applyFollowUps([customer({ ...twoInvoices, waitDays, lastChasedOn: TODAY })], [fu({ followUpOn: '2026-12-15' })], TODAY)
    expect(early(7).tasks[0].followUp?.returned).toBe('new_invoice')
    expect(parkRecentlyChased(early(7), TODAY).waiting).toHaveLength(1)
    // the new invoice hasn't been chased yet
    expect(parkRecentlyChased(early(null), TODAY).tasks).toHaveLength(1)
  })
})

describe('daily cron overdue text respects the gap', () => {
  it('checks every chase, not just earlier texts', () => {
    const src = readFileSync(join(process.cwd(), 'src/app/api/cron/daily-notifications/route.ts'), 'utf8')
    const taskB = src.slice(src.indexOf('Task B'), src.indexOf('Task B') + 6000)
    expect(taskB).toContain('lastChaseByInvoice(await loadChases(supabase, invoices.map((i) => i.id as string)))')
    expect(taskB).toContain('daysSinceChase(lastAny.at, today) < MIN_DAYS_BETWEEN_REMINDERS) shouldSend = false')
  })
})
