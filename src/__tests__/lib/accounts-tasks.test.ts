import { classifyAccountsTasks, summariseTasks } from '@/lib/accounts-tasks/classify'
import { toDraftTasks, type DraftInputRow } from '@/lib/accounts-tasks/drafts'
import { taskPath } from '@/lib/accounts-tasks/links'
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
    expect(s).toEqual({ total: 5, ready: 3, check: 1, old: 1, overdueTotal: 3695.5, overdueCustomers: 2 })
  })

  it('links each task to its record', () => {
    const paths = Object.fromEntries(
      classify({ drafts: [draft()], unbilled: [job()], overdue: [customer()], paidNoMoney: [paid()] }).map((t) => [t.key, taskPath(t)]))
    expect(paths).toEqual({
      'customer:c1': '/portal/invoices/i527', // the customer's oldest overdue invoice
      'invoice:inv650': '/portal/invoices/inv650',
      'invoice:i73': '/portal/invoices/i73',
      'job:j1': '/portal/jobs/j1',
    })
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
