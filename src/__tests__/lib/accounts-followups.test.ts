import {
  FOLLOW_UP_MAX_DAYS, applyFollowUps, canFollowUp, coversFor, followUpState, quickPicks, returnedNote, validateFollowUpDate,
} from '@/lib/accounts-tasks/followups'
import { summariseTasks } from '@/lib/accounts-tasks/classify'
import { isAllClear, isOnlyWaiting } from '@/lib/accounts-tasks/load'
import type { AccountsTask, AccountsTaskList, FollowUp } from '@/lib/accounts-tasks/types'
import type { OverdueClientGroup } from '@/lib/overdue-chase'

const TODAY = '2026-12-11' // a Friday

const customer = (over: Partial<OverdueClientGroup> = {}): AccountsTask => ({
  key: 'customer:c1', group: 'ready', ageDays: 20, kind: 'chase_overdue',
  customer: {
    clientKey: 'c1', clientName: 'B&T Onehunga', clientPhone: null, total: 2005, oldestDays: 27,
    remindersSent: 1, callName: null, callPhone: null,
    invoices: [{ invoiceId: 'i1', invoiceNumber: 'INV-0500', amount: 2005, daysOverdue: 27 }],
    ...over,
  },
})

const paidCheck: AccountsTask = {
  key: 'invoice:p1', group: 'check', ageDays: 60, kind: 'payment_not_found',
  payment: { invoiceId: 'p1', invoiceNumber: 'INV-0073', clientName: 'Inga', clientPhone: null, address: null, total: 350, datePaid: '2026-06-08', neverIssued: false },
}

const job: AccountsTask = {
  key: 'job:j1', group: 'ready', ageDays: 10, kind: 'invoice_job',
  job: { id: 'j1', jobNumber: 'JOB-0316', clientName: 'X', address: null, scheduledDate: '2026-12-01', daysPast: 10, stage: 'not_invoiced', jobPrice: 350, invoiceId: null, invoiceNumber: null, recurring: false },
}

const fu = (over: Partial<FollowUp> = {}): FollowUp => ({
  id: 'f1', taskKey: 'customer:c1', followUpOn: '2026-12-18', note: 'Promised Friday',
  covers: { invoiceIds: ['i1'], amount: 2005 }, createdBy: 'u1', createdAt: '2026-12-11T01:00:00Z', ...over,
})

describe('follow up later — which tasks', () => {
  it('only overdue customers and payment checks can be parked', () => {
    expect(canFollowUp('chase_overdue')).toBe(true)
    expect(canFollowUp('payment_not_found')).toBe(true)
    expect(canFollowUp('invoice_job')).toBe(false)
    expect(canFollowUp('send_draft')).toBe(false)
    expect(canFollowUp('confirm_job')).toBe(false)
    expect(canFollowUp('maybe_billed')).toBe(false)
  })

  it('records what it covers, to the cent', () => {
    expect(coversFor(customer({ total: 235.5 }))).toEqual({ invoiceIds: ['i1'], amount: 235.5 })
    expect(coversFor(paidCheck)).toEqual({ invoiceIds: ['p1'], amount: 350 })
    expect(coversFor(job)).toBeNull()
  })
})

describe('follow up later — dates', () => {
  it('needs a real date after today and within 30 days', () => {
    expect(validateFollowUpDate('', TODAY)).toMatch(/Pick a date/)
    expect(validateFollowUpDate('2026-13-45', TODAY)).toMatch(/Pick a date/)
    expect(validateFollowUpDate(TODAY, TODAY)).toMatch(/after today/)
    expect(validateFollowUpDate('2026-12-10', TODAY)).toMatch(/after today/)
    expect(validateFollowUpDate('2026-12-12', TODAY)).toBeNull()
    expect(validateFollowUpDate('2027-01-10', TODAY)).toBeNull() // exactly 30 days
    expect(validateFollowUpDate('2027-01-11', TODAY)).toMatch(/within 30 days/)
    expect(FOLLOW_UP_MAX_DAYS).toBe(30)
  })

  it('quick picks: tomorrow, next Monday, a week', () => {
    expect(quickPicks('2026-12-11')).toEqual([ // Friday
      { label: 'Tomorrow', date: '2026-12-12' },
      { label: 'Monday', date: '2026-12-14' },
      { label: 'In a week', date: '2026-12-18' },
    ])
    // On a Monday, "Monday" is next week's.
    expect(quickPicks('2026-12-14')[1]).toEqual({ label: 'Monday', date: '2026-12-21' })
    // On a Sunday, Monday IS tomorrow — shown once.
    expect(quickPicks('2026-12-13').map((p) => p.label)).toEqual(['Tomorrow', 'In a week'])
  })
})

describe('follow up later — waiting or back', () => {
  it('waits until the date, then comes back', () => {
    expect(followUpState(customer(), fu(), TODAY)).toEqual({ waiting: true })
    expect(followUpState(customer(), fu(), '2026-12-17')).toEqual({ waiting: true })
    expect(followUpState(customer(), fu(), '2026-12-18')).toEqual({ waiting: false, returned: 'due' })
    expect(followUpState(customer(), fu(), '2026-12-20')).toEqual({ waiting: false, returned: 'due' })
  })

  it('comes back early when another invoice goes overdue', () => {
    const t = customer({
      total: 2160,
      invoices: [
        { invoiceId: 'i1', invoiceNumber: 'INV-0500', amount: 2005, daysOverdue: 28 },
        { invoiceId: 'i2', invoiceNumber: 'INV-0560', amount: 155, daysOverdue: 1 },
      ],
    })
    expect(followUpState(t, fu(), TODAY)).toEqual({ waiting: false, returned: 'new_invoice' })
  })

  it('comes back early when the amount owing goes up — but not for a part payment', () => {
    expect(followUpState(customer({ total: 2005.01 }), fu(), TODAY)).toEqual({ waiting: false, returned: 'amount_up' })
    expect(followUpState(customer({ total: 1000 }), fu(), TODAY)).toEqual({ waiting: true })
  })

  it('never stays parked more than 30 days, whatever the row says', () => {
    expect(followUpState(customer(), fu({ followUpOn: '2027-03-01' }), TODAY)).toEqual({ waiting: false, returned: 'due' })
  })

  it('an old follow-up without covers still respects its date', () => {
    expect(followUpState(customer({ total: 9999 }), fu({ covers: null }), TODAY)).toEqual({ waiting: true })
  })
})

describe('applyFollowUps', () => {
  it('moves a parked task to waiting and leaves the rest', () => {
    const { tasks, waiting } = applyFollowUps([customer(), paidCheck, job], [fu()], TODAY)
    expect(tasks.map((t) => t.key)).toEqual(['invoice:p1', 'job:j1'])
    expect(waiting.map((w) => w.task.key)).toEqual(['customer:c1'])
  })

  it('a returned task stays on the list and says why', () => {
    const { tasks, waiting } = applyFollowUps([customer()], [fu({ followUpOn: TODAY })], TODAY)
    expect(waiting).toHaveLength(0)
    expect(tasks[0].followUp).toEqual({ on: TODAY, note: 'Promised Friday', returned: 'due' })
  })

  it('uses the latest open follow-up for a task', () => {
    const older = fu({ id: 'old', followUpOn: '2026-12-12', createdAt: '2026-12-01T00:00:00Z' })
    const newer = fu({ id: 'new', followUpOn: '2026-12-20', createdAt: '2026-12-10T00:00:00Z' })
    const { waiting } = applyFollowUps([customer()], [newer, older], '2026-12-15')
    expect(waiting[0].followUp.id).toBe('new')
  })

  it('ignores follow-ups on kinds that cannot be parked, and on keys not in the list', () => {
    const { tasks, waiting } = applyFollowUps([job], [fu({ taskKey: 'job:j1' }), fu({ taskKey: 'customer:gone' })], TODAY)
    expect(tasks).toHaveLength(1)
    expect(waiting).toHaveLength(0)
  })

  it('waiting is sorted soonest first', () => {
    const p = fu({ id: 'p', taskKey: 'invoice:p1', followUpOn: '2026-12-13', covers: { invoiceIds: ['p1'], amount: 350 } })
    const { waiting } = applyFollowUps([customer(), paidCheck], [fu(), p], TODAY)
    expect(waiting.map((w) => w.followUp.followUpOn)).toEqual(['2026-12-13', '2026-12-18'])
  })
})

describe('waiting is always counted, never an all-clear', () => {
  const list = (tasks: AccountsTask[], followUps: FollowUp[]): AccountsTaskList => {
    const r = applyFollowUps(tasks, followUps, TODAY)
    return { today: TODAY, tasks: r.tasks, waiting: r.waiting, problems: [], dataVisible: true, summary: summariseTasks(r.tasks, r.waiting) }
  }

  it('summary counts waiting, and parked overdue money is still overdue', () => {
    const l = list([customer(), paidCheck], [fu()])
    expect(l.summary.waiting).toBe(1)
    expect(l.summary.overdueTotal).toBe(2005)
    expect(l.summary.overdueCustomers).toBe(1)
    expect(l.summary.total).toBe(1)
  })

  it('everything parked = "nothing to do right now", not "all sorted"', () => {
    const l = list([customer()], [fu()])
    expect(isAllClear(l)).toBe(false)
    expect(isOnlyWaiting(l)).toBe(true)
  })

  it('nothing at all = all sorted', () => {
    const l = list([], [])
    expect(isAllClear(l)).toBe(true)
    expect(isOnlyWaiting(l)).toBe(false)
  })
})

describe('returnedNote', () => {
  const fmt = (d: string) => d
  it('explains why it is back', () => {
    expect(returnedNote({ on: '2026-12-18', returned: 'due' }, fmt)).toBe('Follow-up due 2026-12-18')
    expect(returnedNote({ on: '2026-12-18', returned: 'new_invoice' }, fmt)).toMatch(/another invoice went overdue/)
    expect(returnedNote({ on: '2026-12-18', returned: 'amount_up' }, fmt)).toMatch(/amount owing went up/)
  })
})
