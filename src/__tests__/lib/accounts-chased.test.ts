import { chasedSummary, describeTask } from '@/lib/accounts-tasks/describe'
import { classifyAccountsTasks } from '@/lib/accounts-tasks/classify'
import { groupOverdue, type OverdueClientGroup, type OverdueRow } from '@/lib/overdue-chase'

// A statement is a chase as much as a reminder: after Carol sends one from the
// task page, the task must not still say "No reminder has been sent yet".

describe('chasedSummary', () => {
  it('names reminders and statements, or nothing', () => {
    expect(chasedSummary(0, 0)).toBeNull()
    expect(chasedSummary(1)).toBe('1 reminder')
    expect(chasedSummary(2, 0)).toBe('2 reminders')
    expect(chasedSummary(0, 1)).toBe('1 statement')
    expect(chasedSummary(1, 2)).toBe('1 reminder and 2 statements')
  })
})

const customer = (over: Partial<OverdueClientGroup> = {}): OverdueClientGroup => ({
  clientKey: '00000000-0000-4000-a000-000000000005', clientName: 'Kauri Cafe', clientPhone: null, total: 505.5, oldestDays: 15,
  remindersSent: 0, statementsSent: 0, callName: null, callPhone: null,
  invoices: [
    { invoiceId: 'a', invoiceNumber: 'INV-0012', amount: 320, daysOverdue: 15 },
    { invoiceId: 'b', invoiceNumber: 'INV-0013', amount: 185.5, daysOverdue: 2 },
  ],
  ...over,
})
const describeChase = (c: OverdueClientGroup) => {
  const [task] = classifyAccountsTasks({ today: '2026-12-11', drafts: [], unbilled: [], overdue: [c], paidNoMoney: [] })
  return describeTask(task)
}

describe('chase task wording', () => {
  it('nothing sent yet: says so', () => {
    const d = describeChase(customer())
    expect(d.why).toContain('No reminder has been sent yet.')
    expect(d.line).not.toContain('sent')
  })

  it('a statement was sent: counts it, and no longer says nothing was sent', () => {
    const d = describeChase(customer({ statementsSent: 1 }))
    expect(d.why).not.toContain('No reminder has been sent yet')
    expect(d.line).toContain('1 statement sent')
  })

  it('reminders and a statement', () => {
    expect(describeChase(customer({ remindersSent: 2, statementsSent: 1 })).line).toContain('2 reminders and 1 statement sent')
  })
})

describe('groupOverdue carries the statement count', () => {
  const row = (over: Partial<OverdueRow>): OverdueRow => ({
    invoiceId: 'a', invoiceNumber: 'INV-1', clientKey: 'c', clientName: 'C', clientPhone: null,
    amount: 100, daysOverdue: 5, remindersSent: 0, contact: null, ...over,
  })
  it('takes the highest across the customer\'s invoices (one statement lists them all)', () => {
    const [g] = groupOverdue([row({ invoiceId: 'a', statementsSent: 1 }), row({ invoiceId: 'b', statementsSent: 1 }), row({ invoiceId: 'c' })])
    expect(g.statementsSent).toBe(1)
  })
})
