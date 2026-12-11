import {
  buildAccountsTodoEmail, ACCOUNTS_TODO_WEEKDAYS, ACCOUNTS_TODO_RECIPIENTS, ACCOUNTS_TODO_FAILURE_RECIPIENTS,
} from '@/lib/accounts-todo-email'
import { isPaidWithoutMoney, BANK_LAG_DAYS, type PaidNoMoneyInput, type PaidNoMoney } from '@/lib/paid-without-money'
import { groupOverdue, type OverdueRow, type OverdueClientGroup } from '@/lib/overdue-chase'
import { EMAIL_MIN_DAYS, type UnbilledJob } from '@/lib/unbilled-jobs'
import { classifyAccountsTasks, summariseTasks, type ClassifyInput } from '@/lib/accounts-tasks/classify'
import type { AccountsTaskList, DraftInvoice, FollowUp, LoadProblem } from '@/lib/accounts-tasks/types'
import { applyFollowUps } from '@/lib/accounts-tasks/followups'

const TODAY = '2026-12-14' // a Monday
const SITE = 'https://sano.nz'

const job = (over: Partial<UnbilledJob> = {}): UnbilledJob => ({
  id: 'j1', jobNumber: 'JOB-0316', clientName: 'Barfoot & Thompson - Ellerslie', address: '107 Main Highway',
  scheduledDate: '2026-08-19', daysPast: 60, stage: 'not_invoiced', jobPrice: 350,
  invoiceId: null, invoiceNumber: null, recurring: false, ...over,
})

const draft = (over: Partial<DraftInvoice> = {}): DraftInvoice => ({
  invoiceId: 'inv650', invoiceNumber: 'INV-0650', clientName: 'Maria Booysens', address: 'G02/74 Anzac St',
  total: 515, workDate: '2026-12-07', daysPast: 7, jobId: 'j650', jobNumber: 'JOB-0650', recurring: false, ...over,
})

const paidNoMoney = (over: Partial<PaidNoMoney> = {}): PaidNoMoney => ({
  invoiceId: 'i73', invoiceNumber: 'INV-0073', clientName: 'Inga Matiwane', clientPhone: '027 394 3318',
  address: '5/30 Makora Rd', total: 350, datePaid: '2026-06-08', neverIssued: false, ...over,
})

const group = (over: Partial<OverdueClientGroup> = {}): OverdueClientGroup => ({
  clientKey: 'otahuhu', clientName: 'Barfoot & Thompson - Otahuhu', clientPhone: '09 276 4044', total: 1345, oldestDays: 24,
  remindersSent: 0, callName: 'Deepika Gautam', callPhone: '09 276 4044',
  invoices: [{ invoiceId: 'a', invoiceNumber: 'INV-0541', amount: 675, daysOverdue: 24 }, { invoiceId: 'b', invoiceNumber: 'INV-0552', amount: 670, daysOverdue: 24 }],
  ...over,
})

function listOf(input: Partial<ClassifyInput> = {}, problems: LoadProblem[] = [], dataVisible = true, followUps: FollowUp[] = []): AccountsTaskList {
  const all = classifyAccountsTasks({ today: TODAY, drafts: [], unbilled: [], overdue: [], paidNoMoney: [], ...input })
  const { tasks, waiting } = applyFollowUps(all, followUps, TODAY)
  return { today: TODAY, tasks, waiting, problems, dataVisible, summary: summariseTasks(tasks, waiting) }
}

const email = (list: AccountsTaskList) => buildAccountsTodoEmail({ list, siteUrl: SITE })

describe('accounts to-do schedule', () => {
  it('goes to Carol and Mike on Monday + Thursday', () => {
    expect(ACCOUNTS_TODO_WEEKDAYS).toEqual([1, 4])
    expect(new Date(`${TODAY}T12:00:00Z`).getUTCDay()).toBe(1)
    expect(ACCOUNTS_TODO_RECIPIENTS).toEqual(['carol@sano.nz', 'michael@sano.nz'])
  })
})

describe('buildAccountsTodoEmail', () => {
  it('sends nothing only when the list really is empty', () => {
    expect(email(listOf())).toBeNull()
    // jobs under the email threshold don't count
    expect(email(listOf({ unbilled: [job({ daysPast: EMAIL_MIN_DAYS - 1 })] }))).toBeNull()
  })

  it('groups Ready to do then To check, numbered, with plain steps and a big link to the list', () => {
    const e = email(listOf({
      drafts: [draft()],
      unbilled: [
        job(),
        job({ id: 'n', stage: 'not_done', jobNumber: 'JOB-0655', daysPast: 5 }),
        job({ id: 'c', stage: 'check_archived', jobNumber: 'JOB-0324', daysPast: 88 }),
      ],
      overdue: [group()],
      paidNoMoney: [paidNoMoney()],
    }))!
    expect(e.failed).toBe(false)
    expect(e.to).toEqual(ACCOUNTS_TODO_RECIPIENTS)
    expect(e.count).toBe(6)
    expect(e.subject).toBe('Accounts to-do (Mon, 14 Dec): 3 ready, 3 to check')
    const order = ['Ready to do', '1. Send these draft invoices', '2. Invoice these finished jobs', '3. Chase overdue payments',
      'To check', '4. Confirm these jobs happened', '5. Check before invoicing', '6. Marked paid, but no money in the bank']
    let last = -1
    for (const h of order) {
      const at = e.html.indexOf(h)
      expect(at).toBeGreaterThan(last)
      last = at
    }
    expect(e.html).toContain('Open the accounts to-do list')
    expect(e.html).toContain('What to do')
    expect(e.text).toContain('3 ready to do · 3 to check · $1,345.00 overdue from 1 customer')
  })

  it('keeps old records out of the list — one line with a count', () => {
    const e = email(listOf({ unbilled: [job({ id: 'o1', stage: 'not_done', daysPast: 198 }), job({ id: 'o2', stage: 'check_archived', daysPast: 245 })] }))!
    expect(e.count).toBe(0)
    expect(e.text).toContain('OLD RECORDS TO TIDY UP (2)')
    expect(e.text).not.toContain('JOB-0316 —')
  })

  it('never tells Carol to just invoice a check-first job', () => {
    const e = email(listOf({ unbilled: [job({ stage: 'check_archived', daysPast: 20 })] }))!
    expect(e.text).toContain('Don’t create a new invoice straight away')
    expect(e.text).toContain('search for the address')
    expect(e.text).not.toContain('INVOICE THESE FINISHED JOBS')
  })

  it('says who to call for overdue money', () => {
    const e = email(listOf({ overdue: [group()] }))!
    expect(e.text).toContain('Call Deepika Gautam 09 276 4044')
    expect(e.text).toContain('INV-0541 $675.00 (24 days late)')
    expect(e.text).not.toContain('office 09 276 4044') // same number isn't repeated
    expect(e.html).toContain('$1,345.00')

    const solo = email(listOf({ overdue: [group({ clientName: 'Bella Masutti', clientPhone: '021 080 8320', callName: null, callPhone: null })] }))!
    expect(solo.text).toContain('Call 021 080 8320')
    expect(solo.text).not.toContain('Call the office')
  })

  it('only says "cleaned" when the job was marked done', () => {
    const e = email(listOf({ unbilled: [job({ stage: 'not_done', daysPast: 7 }), job({ id: 'x', jobNumber: 'JOB-0634', daysPast: 7 })] }))!
    expect(e.text).toMatch(/JOB-0316 — .*booked for Wed, 19 Aug/)
    expect(e.text).toMatch(/JOB-0634 — .*cleaned Wed, 19 Aug/)
  })

  it('links each item to its Accounts to-do task page (safe once sorted), and escapes text', () => {
    const e = email(listOf({ drafts: [draft({ clientName: 'Smith & <Co>' })], unbilled: [job({ id: 'j9' })] }))!
    expect(e.html).toContain(`${SITE}/portal/accounts/invoice/inv650`)
    expect(e.html).toContain(`${SITE}/portal/accounts/job/j9`)
    expect(e.html).toContain(`href="${SITE}/portal/accounts"`)
    expect(e.html).not.toContain('/portal/alerts')
    expect(e.html).toContain('Smith &amp; &lt;Co&gt;')
    expect(e.html).not.toContain('<Co>')
  })

  it('flags never-sent paid invoices', () => {
    const e = email(listOf({ paidNoMoney: [paidNoMoney({ invoiceNumber: 'INV-0372', neverIssued: true })] }))!
    expect(e.text).toContain('INV-0372')
    expect(e.text).toContain('never sent to the customer')
    expect(e.text).toContain('Paid outside the bank')
    expect(e.text).toContain('Mark as unpaid')
  })

  it('warns when part of the list couldn’t load — even if what did load is empty', () => {
    const e = email(listOf({ overdue: null }, [{ section: 'overdue', message: 'Couldn’t load overdue invoices', detail: 'timeout' }]))!
    expect(e).not.toBeNull()
    expect(e.failed).toBe(false)
    expect(e.text).toContain('SOME OF THE LIST COULDN’T LOAD')
    expect(e.text).toContain('Couldn’t load overdue invoices')
  })

  it('never sends an all-clear when the data can’t be seen — Mike gets a "couldn’t be built" email', () => {
    const e = email(listOf({}, [{ section: 'access', message: 'Can’t see the accounts data', detail: 'no invoices visible' }], false))!
    expect(e.failed).toBe(true)
    expect(e.to).toEqual(ACCOUNTS_TODO_FAILURE_RECIPIENTS)
    expect(e.subject).toContain('couldn’t be built')
    expect(e.text).toContain('does NOT mean everything is sorted')
  })

  it('treats every section failing as a build failure', () => {
    const problems: LoadProblem[] = (['drafts', 'jobs', 'overdue', 'payments'] as const).map((section) => ({ section, message: 'x' }))
    const e = email(listOf({ drafts: null, unbilled: null, overdue: null, paidNoMoney: null }, problems))!
    expect(e.failed).toBe(true)
  })
})

describe('isPaidWithoutMoney', () => {
  const base: PaidNoMoneyInput = {
    status: 'paid', date_paid: '2026-10-05', stripe_payment_intent_id: null, autopay_status: null,
    hasAllocation: false, confirmedOutsideBank: false,
  }
  const FEED = '2026-12-09'

  it('flags a paid invoice with no bank or card payment (INV-0475)', () => {
    expect(isPaidWithoutMoney(base, FEED)).toBe(true)
  })

  it('clears once a bank payment is matched, it was paid by card, or it was confirmed outside the bank', () => {
    expect(isPaidWithoutMoney({ ...base, hasAllocation: true }, FEED)).toBe(false)
    expect(isPaidWithoutMoney({ ...base, stripe_payment_intent_id: 'pi_1' }, FEED)).toBe(false)
    expect(isPaidWithoutMoney({ ...base, autopay_status: 'succeeded' }, FEED)).toBe(false)
    expect(isPaidWithoutMoney({ ...base, confirmedOutsideBank: true }, FEED)).toBe(false)
  })

  it('waits for the bank import to catch up', () => {
    expect(isPaidWithoutMoney({ ...base, date_paid: '2026-12-08' }, FEED)).toBe(false)
    const old = new Date(Date.parse(`${FEED}T00:00:00Z`) - BANK_LAG_DAYS * 86_400_000).toISOString().slice(0, 10)
    expect(isPaidWithoutMoney({ ...base, date_paid: old }, FEED)).toBe(true)
    expect(isPaidWithoutMoney(base, null)).toBe(false)
  })

  it('ignores invoices that are not paid', () => {
    expect(isPaidWithoutMoney({ ...base, status: 'sent' }, FEED)).toBe(false)
  })
})

describe('groupOverdue', () => {
  const row = (over: Partial<OverdueRow>): OverdueRow => ({
    invoiceId: 'x', invoiceNumber: 'INV-1', clientKey: 'c1', clientName: 'B&T Takapuna', clientPhone: '027 889 3560',
    amount: 200, daysOverdue: 10, remindersSent: 0, contact: null, ...over,
  })

  it('one line per client, biggest total first, calling the oldest invoice’s contact', () => {
    const groups = groupOverdue([
      row({ invoiceId: 'a', invoiceNumber: 'INV-0419', amount: 400, daysOverdue: 55, contact: { name: 'Monique Baker', phone: '027 889 3560', email: null, source: 'job' } }),
      row({ invoiceId: 'b', invoiceNumber: 'INV-0286', amount: 200, daysOverdue: 116, remindersSent: 2, contact: { name: 'Cathy Al-jawhar', phone: '021771215', email: null, source: 'job' } }),
      row({ invoiceId: 'c', clientKey: 'c2', clientName: 'B&T Onehunga', clientPhone: '09 634 1662', amount: 2005, daysOverdue: 24 }),
    ])
    expect(groups.map((g) => g.clientName)).toEqual(['B&T Onehunga', 'B&T Takapuna'])
    expect(groups.map((g) => g.clientKey)).toEqual(['c2', 'c1'])
    const tak = groups[1]
    expect(tak.total).toBe(600)
    expect(tak.oldestDays).toBe(116)
    expect(tak.remindersSent).toBe(2)
    expect(tak.callName).toBe('Cathy Al-jawhar')
    expect(tak.invoices.map((i) => i.invoiceNumber)).toEqual(['INV-0286', 'INV-0419'])
    expect(groups[0].callName).toBeNull()
  })
})

describe('accounts to-do email — follow up later', () => {
  const parked = (over: Partial<FollowUp> = {}): FollowUp => ({
    id: 'f1', taskKey: 'customer:otahuhu', followUpOn: '2026-12-18', note: 'Promised to pay Friday',
    covers: { invoiceIds: ['a', 'b'], amount: 1345 }, createdBy: 'u1', createdAt: '2026-12-11T01:00:00Z', ...over,
  })

  it('leaves a parked customer out of the list and adds one Waiting line', () => {
    const e = email(listOf({ overdue: [group()], paidNoMoney: [paidNoMoney()] }, [], true, [parked()]))!
    expect(e.html).toContain('Waiting to follow up (1)')
    expect(e.html).not.toContain('Barfoot &amp; Thompson - Otahuhu')
    expect(e.text).toContain('WAITING TO FOLLOW UP (1)')
    expect(e.text).toContain('1 waiting to follow up')
  })

  it('still sends when the only thing left is parked (never invisible)', () => {
    const e = email(listOf({ overdue: [group()] }, [], true, [parked()]))
    expect(e).not.toBeNull()
    expect(e!.html).toContain('Waiting to follow up (1)')
  })

  it('says why a task is back and repeats the note', () => {
    const e = email(listOf({ overdue: [group()] }, [], true, [parked({ followUpOn: '2026-12-14' })]))!
    expect(e.text).toContain('Follow-up due')
    expect(e.text).toContain('Promised to pay Friday')
  })

  it('brings a customer back early when another invoice goes overdue', () => {
    const g = group({ total: 1500, invoices: [...group().invoices, { invoiceId: 'c', invoiceNumber: 'INV-0600', amount: 155, daysOverdue: 2 }] })
    const e = email(listOf({ overdue: [g] }, [], true, [parked()]))!
    expect(e.text).toContain('Back early — another invoice went overdue')
    expect(e.html).not.toContain('Waiting to follow up')
  })

  it('a follow-up dates failure alone does not trigger the failure email', () => {
    const e = email(listOf({ overdue: [group()] }, [{ section: 'followups', message: 'Couldn’t load follow-up dates' }]))!
    expect(e.failed).toBe(false)
    expect(e.html).toContain('Barfoot &amp; Thompson - Otahuhu')
  })
})
