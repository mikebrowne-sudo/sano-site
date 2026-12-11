import { classifyAccountsTasks, summariseTasks } from '@/lib/accounts-tasks/classify'
import { toDraftTasks, type DraftInputRow } from '@/lib/accounts-tasks/drafts'
import { findTaskForRecord, nextTask, parseTaskKey, taskPath, taskRecordPath } from '@/lib/accounts-tasks/links'
import { describeTask, KIND_TITLES } from '@/lib/accounts-tasks/describe'
import { OLD_TASK_DAYS, type DraftInvoice } from '@/lib/accounts-tasks/types'
import type { UnbilledJob } from '@/lib/unbilled-jobs'
import type { OverdueClientGroup } from '@/lib/overdue-chase'
import type { PaidNoMoney } from '@/lib/paid-without-money'

jest.mock('@/lib/unbilled-jobs', () => ({ ...jest.requireActual('@/lib/unbilled-jobs'), loadUnbilledJobs: jest.fn() }))
jest.mock('@/lib/overdue-chase', () => ({ ...jest.requireActual('@/lib/overdue-chase'), loadOverdueByClient: jest.fn() }))
jest.mock('@/lib/paid-without-money', () => ({ ...jest.requireActual('@/lib/paid-without-money'), loadPaidWithoutMoney: jest.fn() }))
jest.mock('@/lib/accounts-tasks/drafts', () => ({ ...jest.requireActual('@/lib/accounts-tasks/drafts'), loadDraftInvoices: jest.fn() }))

/* eslint-disable @typescript-eslint/no-require-imports */
const { loadUnbilledJobs } = require('@/lib/unbilled-jobs') as { loadUnbilledJobs: jest.Mock }
const { loadOverdueByClient } = require('@/lib/overdue-chase') as { loadOverdueByClient: jest.Mock }
const { loadPaidWithoutMoney } = require('@/lib/paid-without-money') as { loadPaidWithoutMoney: jest.Mock }
const { loadDraftInvoices } = require('@/lib/accounts-tasks/drafts') as { loadDraftInvoices: jest.Mock }
const { loadAccountsTasks, isAllClear } = require('@/lib/accounts-tasks/load') as typeof import('@/lib/accounts-tasks/load')
/* eslint-enable @typescript-eslint/no-require-imports */

const TODAY = '2026-12-11'

const job = (over: Partial<UnbilledJob> = {}): UnbilledJob => ({
  id: 'j1', jobNumber: 'JOB-0316', clientName: 'B&T Ellerslie', address: '107 Main Hwy',
  scheduledDate: '2026-08-19', daysPast: 30, stage: 'not_invoiced', jobPrice: 350,
  invoiceId: null, invoiceNumber: null, recurring: false, ...over,
})
const draft = (over: Partial<DraftInvoice> = {}): DraftInvoice => ({
  invoiceId: 'inv650', invoiceNumber: 'INV-0650', clientName: 'Maria Booysens', address: null,
  total: 515, workDate: '2026-12-07', daysPast: 4, jobId: 'j650', jobNumber: 'JOB-0650', recurring: false, ...over,
})
const customer = (over: Partial<OverdueClientGroup> = {}): OverdueClientGroup => ({
  clientKey: 'c1', clientName: 'B&T Onehunga', clientPhone: null, total: 2005, oldestDays: 27, remindersSent: 2,
  callName: null, callPhone: null, invoices: [{ invoiceId: 'i527', invoiceNumber: 'INV-0527', amount: 2005, daysOverdue: 27 }], ...over,
})
const paid = (over: Partial<PaidNoMoney> = {}): PaidNoMoney => ({
  invoiceId: 'i73', invoiceNumber: 'INV-0073', clientName: 'Inga', clientPhone: null, address: null,
  total: 350, datePaid: '2026-06-08', neverIssued: false, ...over,
})

const classify = (over: Partial<Parameters<typeof classifyAccountsTasks>[0]> = {}) =>
  classifyAccountsTasks({ today: TODAY, drafts: [], unbilled: [], overdue: [], paidNoMoney: [], ...over })

describe('classifyAccountsTasks', () => {
  it('keys each task by its record and maps stages to task types', () => {
    const tasks = classify({
      drafts: [draft()],
      unbilled: [
        job({ id: 'a' }),
        job({ id: 'b', stage: 'not_done' }),
        job({ id: 'c', stage: 'check_archived' }),
      ],
      overdue: [customer()],
      paidNoMoney: [paid()],
    })
    expect(tasks.map((t) => `${t.key}=${t.kind}`)).toEqual([
      'invoice:inv650=send_draft', 'job:a=invoice_job', 'customer:c1=chase_overdue',
      'job:b=confirm_job', 'job:c=maybe_billed', 'invoice:i73=payment_not_found',
    ])
  })

  it('shows a job’s draft once — as the invoice — not as the job too', () => {
    const tasks = classify({
      drafts: [draft()],
      unbilled: [job({ id: 'j650', stage: 'invoice_draft', invoiceId: 'inv650', invoiceNumber: 'INV-0650' })],
    })
    expect(tasks).toHaveLength(1)
    expect(tasks[0].key).toBe('invoice:inv650')
  })

  it('falls back to the job’s view of a draft when the draft list failed to load', () => {
    const tasks = classify({
      drafts: null,
      unbilled: [job({ id: 'j650', stage: 'invoice_draft', invoiceId: 'inv650', invoiceNumber: 'INV-0650', daysPast: 4 })],
    })
    expect(tasks.map((t) => t.key)).toEqual(['invoice:inv650'])
    expect(tasks[0].kind).toBe('send_draft')
  })

  it('puts needs-checking jobs over 90 days in Old records — never real money', () => {
    const tasks = classify({
      unbilled: [
        job({ id: 'old-confirm', stage: 'not_done', daysPast: OLD_TASK_DAYS + 1 }),
        job({ id: 'old-check', stage: 'check_archived', daysPast: 200 }),
        job({ id: 'edge', stage: 'check_archived', daysPast: OLD_TASK_DAYS }),
        job({ id: 'old-money', stage: 'not_invoiced', daysPast: 114 }),
      ],
      paidNoMoney: [paid({ datePaid: '2026-01-01' })],
    })
    const group = Object.fromEntries(tasks.map((t) => [t.key, t.group]))
    expect(group['job:old-confirm']).toBe('old')
    expect(group['job:old-check']).toBe('old')
    expect(group['job:edge']).toBe('check')
    expect(group['job:old-money']).toBe('ready')
    expect(group['invoice:i73']).toBe('check')
  })

  it('orders ready → check → old; overdue biggest first; others oldest first', () => {
    const tasks = classify({
      unbilled: [job({ id: 'new', daysPast: 5 }), job({ id: 'older', daysPast: 50 }), job({ id: 'o', stage: 'not_done', daysPast: 200 })],
      overdue: [customer({ clientKey: 'small', total: 140 }), customer({ clientKey: 'big', total: 2005 })],
    })
    expect(tasks.map((t) => t.key)).toEqual(['job:older', 'job:new', 'customer:big', 'customer:small', 'job:o'])
  })

  it('summarises counts and the overdue balance', () => {
    const s = summariseTasks(classify({
      unbilled: [job(), job({ id: 'x', stage: 'not_done', daysPast: 200 })],
      overdue: [customer({ clientKey: 'a', total: 2005 }), customer({ clientKey: 'b', total: 1690.5 })],
      paidNoMoney: [paid()],
    }))
    expect(s).toEqual({ total: 5, ready: 3, check: 1, old: 1, overdueTotal: 3695.5, overdueCustomers: 2, waiting: 0 })
  })

  it('links each task to its task page, and knows the record behind it', () => {
    const tasks = classify({ drafts: [draft()], unbilled: [job()], overdue: [customer()], paidNoMoney: [paid()] })
    expect(Object.fromEntries(tasks.map((t) => [t.key, taskPath(t)]))).toEqual({
      'customer:c1': '/portal/accounts/customer/c1',
      'invoice:inv650': '/portal/accounts/invoice/inv650',
      'invoice:i73': '/portal/accounts/invoice/i73',
      'job:j1': '/portal/accounts/job/j1',
    })
    expect(Object.fromEntries(tasks.map((t) => [t.key, taskRecordPath(t)]))).toEqual({
      'customer:c1': '/portal/invoices/i527', // the customer's oldest overdue invoice
      'invoice:inv650': '/portal/invoices/inv650',
      'invoice:i73': '/portal/invoices/i73',
      'job:j1': '/portal/jobs/j1',
    })
  })
})

describe('task links', () => {
  it('parses task keys and rejects junk', () => {
    expect(parseTaskKey('job:abc')).toEqual({ type: 'job', id: 'abc' })
    expect(parseTaskKey('customer:c:1')).toEqual({ type: 'customer', id: 'c:1' })
    expect(parseTaskKey('quote:abc')).toBeNull()
    expect(parseTaskKey('job:')).toBeNull()
    expect(parseTaskKey('nonsense')).toBeNull()
  })

  it('finds the live task for a record, following it when the work has moved on', () => {
    const tasks = classify({
      drafts: [draft({ invoiceId: 'inv650', jobId: 'j650' })],
      unbilled: [job({ id: 'j1' })],
      overdue: [customer({ invoices: [
        { invoiceId: 'i527', invoiceNumber: 'INV-0527', amount: 1000, daysOverdue: 27 },
        { invoiceId: 'i600', invoiceNumber: 'INV-0600', amount: 1005, daysOverdue: 5 },
      ] })],
    })
    expect(findTaskForRecord(tasks, 'job', 'j1')).toMatchObject({ task: { key: 'job:j1' }, moved: false })
    // An old "invoice this job" link, now the job's invoice is a draft:
    expect(findTaskForRecord(tasks, 'job', 'j650')).toMatchObject({ task: { key: 'invoice:inv650', kind: 'send_draft' }, moved: true })
    // An invoice that's part of a customer's overdue group:
    expect(findTaskForRecord(tasks, 'invoice', 'i600')).toMatchObject({ task: { key: 'customer:c1' }, moved: true })
    // Sorted → nothing (the page then says "already sorted"):
    expect(findTaskForRecord(tasks, 'job', 'gone')).toBeNull()
    expect(findTaskForRecord(tasks, 'customer', 'c2')).toBeNull()
  })

  it('next task: same type first, then anything else, old records last', () => {
    const tasks = classify({
      drafts: [draft({ invoiceId: 'd1' }), draft({ invoiceId: 'd2' })],
      unbilled: [job({ id: 'old', stage: 'not_done', scheduledDate: '2026-01-01', daysPast: OLD_TASK_DAYS + 50 })],
      overdue: [customer()],
    })
    const byKey = (k: string) => tasks.find((t) => t.key === k)!
    expect(nextTask(tasks, byKey('invoice:d1'))?.key).toBe('invoice:d2')
    expect(nextTask(tasks, byKey('invoice:d2'))?.key).toBe('invoice:d1')
    expect(nextTask(tasks, byKey('customer:c1'))?.kind).toBe('send_draft')
    expect(nextTask(tasks.filter((t) => t.key === 'job:old' || t.key === 'customer:c1'), byKey('customer:c1'))?.key).toBe('job:old')
    expect(nextTask([byKey('invoice:d1')], byKey('invoice:d1'))).toBeNull()
  })
})

describe('describeTask', () => {
  const one = (over: Parameters<typeof classify>[0]) => classify(over)[0]

  it('every task says what to do, why, and gives a primary step that returns to the list', () => {
    const tasks = classify({
      drafts: [draft()],
      unbilled: [job({ id: 'a' }), job({ id: 'b', stage: 'not_done' }), job({ id: 'c', stage: 'check_archived' })],
      overdue: [customer()],
      paidNoMoney: [paid()],
    })
    for (const t of tasks) {
      const d = describeTask(t)
      expect(d.what.length).toBeGreaterThan(5)
      expect(d.why.length).toBeGreaterThan(20)
      expect(d.primary.href).toMatch(/^\/portal\//)
      if (t.kind !== 'maybe_billed') expect(d.primary.href).toContain('from=accounts')
      expect(KIND_TITLES[t.kind]).toBeTruthy()
    }
  })

  it('a job with no price goes to the edit page first', () => {
    const d = describeTask(one({ unbilled: [job({ jobPrice: null })] }))
    expect(d.primary.href).toBe('/portal/jobs/j1/edit?from=accounts')
    expect(d.amount).toBeNull()
  })

  it('overdue: one invoice → reminder on the invoice; several → one statement; a phone → a call option', () => {
    const single = describeTask(one({ overdue: [customer({ callName: 'Jo', callPhone: '021 555 123' })] }))
    expect(single.primary.href).toBe('/portal/invoices/i527?from=accounts')
    expect(single.others).toContainEqual(expect.objectContaining({ label: 'Call Jo — 021 555 123', href: 'tel:021555123' }))

    const two = [
      { invoiceId: 'i527', invoiceNumber: 'INV-0527', amount: 1000, daysOverdue: 27 },
      { invoiceId: 'i600', invoiceNumber: 'INV-0600', amount: 1005, daysOverdue: 5 },
    ]
    const clientId = '0b7c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d'
    const many = describeTask(one({ overdue: [customer({ clientKey: clientId, invoices: two })] }))
    expect(many.primary.href).toBe(`/portal/clients/${clientId}/statement?from=accounts`)
    expect(many.what).toBe('Chase these payments')
  })

  it('overdue, several invoices but no client record (keyed by name): reminder for the oldest, never a broken statement link', () => {
    const d = describeTask(one({ overdue: [customer({ clientKey: 'B&T Onehunga', invoices: [
      { invoiceId: 'i527', invoiceNumber: 'INV-0527', amount: 1000, daysOverdue: 27 },
      { invoiceId: 'i600', invoiceNumber: 'INV-0600', amount: 1005, daysOverdue: 5 },
    ] })] }))
    expect(d.primary.href).toBe('/portal/invoices/i527?from=accounts')
    expect(d.primary.label).toBe('Send a reminder for the oldest invoice')
    expect(d.others.some((o) => o.href.includes('/statement'))).toBe(false)
  })

  it('maybe billed: searches invoices by street before anything is invoiced', () => {
    const d = describeTask(one({ unbilled: [job({ stage: 'check_archived', address: '107 Main Hwy, Ellerslie, Auckland' })] }))
    expect(d.primary.href).toBe('/portal/invoices?q=107%20Main%20Hwy')
  })

  it('never tells Carol to just mark an overdue invoice paid', () => {
    const d = describeTask(one({ overdue: [customer()] }))
    const words = [d.what, d.why, d.primary.label, d.primary.hint, ...d.others.map((o) => `${o.label} ${o.hint ?? ''}`)].join(' ').toLowerCase()
    expect(words).not.toContain('mark the invoice paid')
    expect(words).not.toContain('mark as paid')
  })
})

describe('toDraftTasks', () => {
  const row = (over: Partial<DraftInputRow> = {}): DraftInputRow => ({
    id: 'd1', invoiceNumber: 'INV-0700', createdAt: '2026-12-01T02:00:00Z', scheduledCleanDate: null,
    address: null, clientName: 'OT', recurring: true, total: 1449, job: null, ...over,
  })

  it('counts every past draft — custom and recurring too, not just job drafts', () => {
    const out = toDraftTasks([row()], TODAY)
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ invoiceNumber: 'INV-0700', workDate: '2026-12-01', daysPast: 10, recurring: true })
  })

  it('uses the job date first, then the clean date, then when it was made', () => {
    expect(toDraftTasks([row({ job: { id: 'j', jobNumber: 'JOB-1', scheduledDate: '2026-12-05' }, scheduledCleanDate: '2026-12-02' })], TODAY)[0].workDate).toBe('2026-12-05')
    expect(toDraftTasks([row({ scheduledCleanDate: '2026-12-02' })], TODAY)[0].workDate).toBe('2026-12-02')
  })

  it('leaves drafts for today’s or future work alone', () => {
    expect(toDraftTasks([row({ job: { id: 'j', jobNumber: 'JOB-1', scheduledDate: '2026-12-20' } })], TODAY)).toEqual([])
    expect(toDraftTasks([row({ createdAt: `${TODAY}T01:00:00Z` })], TODAY)).toEqual([])
  })
})

describe('loadAccountsTasks — never a false all-clear', () => {
  // Minimal Supabase stand-in for the visibility check: from('invoices').select(...).eq(...)
  const supabaseWith = (count: number | null, error: { message: string } | null = null) => ({
    from: () => ({ select: () => ({ eq: () => Promise.resolve({ count, error }) }) }),
  }) as never

  beforeEach(() => {
    loadDraftInvoices.mockResolvedValue([])
    loadUnbilledJobs.mockResolvedValue([])
    loadOverdueByClient.mockResolvedValue([])
    loadPaidWithoutMoney.mockResolvedValue([])
  })

  it('is all clear only when everything loaded, the data is visible and nothing is due', async () => {
    const list = await loadAccountsTasks(supabaseWith(325), TODAY)
    expect(list.dataVisible).toBe(true)
    expect(list.problems).toEqual([])
    expect(isAllClear(list)).toBe(true)
  })

  it('flags "can’t see the data" when no invoices are visible (bad key / permissions)', async () => {
    loadUnbilledJobs.mockResolvedValue([job()]) // even if something slipped through
    const list = await loadAccountsTasks(supabaseWith(0), TODAY)
    expect(list.dataVisible).toBe(false)
    expect(list.tasks).toEqual([])
    expect(list.problems[0].section).toBe('access')
    expect(isAllClear(list)).toBe(false)
  })

  it('flags a failed visibility query the same way', async () => {
    const list = await loadAccountsTasks(supabaseWith(null, { message: 'JWT expired' }), TODAY)
    expect(list.dataVisible).toBe(false)
    expect(list.problems[0].detail).toBe('JWT expired')
  })

  it('keeps the sections that loaded and reports the one that didn’t', async () => {
    loadUnbilledJobs.mockResolvedValue([job()])
    loadOverdueByClient.mockRejectedValue(new Error('timeout'))
    const list = await loadAccountsTasks(supabaseWith(325), TODAY)
    expect(list.tasks.map((t) => t.key)).toEqual(['job:j1'])
    expect(list.problems).toEqual([{ section: 'overdue', message: 'Couldn’t load overdue invoices', detail: 'timeout' }])
    expect(isAllClear(list)).toBe(false)
  })
})
