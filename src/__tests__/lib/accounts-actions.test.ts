/** @jest-environment node */

// Accounts to-do (PR 3): the rules behind the task buttons — possible
// covering invoices, possible bank payments, reasons, the 15-minute resend
// note, activity labels — plus the create-invoice safety net (one live invoice
// per job → a friendly message, and a test job makes a test invoice).

jest.mock('@/lib/card-payments', () => ({ applyQuoteCardPayment: jest.fn().mockResolvedValue({ applied: false }) }))

import { bankWindow, rankBankCandidates, rankCoverCandidates, streetKey, type BankLineInput, type CoverInvoiceInput } from '@/lib/accounts-tasks/candidates'
import { ARCHIVE_REASONS, NO_CHARGE_REASONS, reasonText } from '@/lib/accounts-tasks/reasons'
import { recentChaseNote } from '@/lib/recent-chase'
import { activityLabel, activityText, collapseRepeats, dropStatementEchoes } from '@/lib/accounts-tasks/activity'
import { staffNameFromEmail } from '@/lib/staff-names'
import { taskPath } from '@/lib/accounts-tasks/links'
import { createInvoiceFromJobCore } from '@/lib/invoice-from-job'
import type { AccountsTask } from '@/lib/accounts-tasks/types'

const inv = (over: Partial<CoverInvoiceInput> = {}): CoverInvoiceInput => ({
  invoiceId: 'i1', invoiceNumber: 'INV-0601', status: 'paid', total: 350, date: '2026-09-14',
  address: '12 Smith St, Ponsonby', linkedJobId: null, linkedJobNumber: null, ...over,
})

describe('rankCoverCandidates', () => {
  const job = { id: 'j1', date: '2026-09-14', address: '12 Smith Street, Ponsonby' }

  it('keeps live invoices within 21 days, same address first, then nearest', () => {
    const out = rankCoverCandidates({ ...job, address: '12 Smith St, Ponsonby' }, [
      inv({ invoiceId: 'far', date: '2026-10-20' }),                         // 36 days — out
      inv({ invoiceId: 'other-addr', date: '2026-09-14', address: '9 Queen St' }),
      inv({ invoiceId: 'same-addr', date: '2026-09-20' }),
      inv({ invoiceId: 'cancelled', status: 'cancelled' }),
      inv({ invoiceId: 'mine', linkedJobId: 'j1' }),                          // already this job's
    ])
    expect(out.map((c) => c.invoiceId)).toEqual(['same-addr', 'other-addr'])
    expect(out[0]).toMatchObject({ sameAddress: true, daysApart: 6 })
  })

  it('still lists an invoice already linked to another job (so Carol can see it’s a duplicate)', () => {
    const out = rankCoverCandidates(job, [inv({ linkedJobId: 'j2', linkedJobNumber: 'JOB-0300' })])
    expect(out).toHaveLength(1)
    expect(out[0].linkedJobNumber).toBe('JOB-0300')
  })

  it('compares the street part of addresses loosely', () => {
    expect(streetKey('12A Smith St, Ponsonby, Auckland')).toBe('12asmithst')
    expect(streetKey(null)).toBe('')
  })
})

describe('rankBankCandidates', () => {
  const line = (over: Partial<BankLineInput> = {}): BankLineInput => ({
    id: 'b1', date: '2026-06-10', amount: 350, payee: 'INGA', memo: 'INV-0073', allocated: 0, ...over,
  })
  const target = { amount: 350, from: '2026-04-24', to: '2026-07-23', anchor: '2026-06-08' }

  it('matches the exact amount to the cent, unallocated, inside the window, nearest first', () => {
    const out = rankBankCandidates(target, [
      line({ id: 'later', date: '2026-07-01' }),
      line({ id: 'near', date: '2026-06-09' }),
      line({ id: 'cents-off', amount: 350.5 }),
      line({ id: 'used', allocated: 350 }),
      line({ id: 'outside', date: '2026-08-01' }),
    ])
    expect(out.map((c) => c.id)).toEqual(['near', 'later'])
  })

  it('finds a bigger payment whose unallocated remainder is exactly the amount', () => {
    const out = rankBankCandidates(target, [line({ id: 'part', amount: 700, allocated: 350 })])
    expect(out.map((c) => c.id)).toEqual(['part'])
    expect(out[0].unallocated).toBe(350)
  })

  it('ignores a nothing amount', () => {
    expect(rankBankCandidates({ ...target, amount: 0 }, [line()])).toEqual([])
  })

  it('windows: paid ±45 days (never past today); overdue from 45 days before due up to today', () => {
    expect(bankWindow('paid', '2026-06-08', '2026-12-11')).toEqual({ from: '2026-04-24', to: '2026-07-23' })
    expect(bankWindow('paid', '2026-12-01', '2026-12-11')).toEqual({ from: '2026-10-17', to: '2026-12-11' })
    expect(bankWindow('overdue', '2026-09-01', '2026-12-11')).toEqual({ from: '2026-07-18', to: '2026-12-11' })
  })
})

describe('reasonText', () => {
  it('needs a reason, and a note for Other', () => {
    expect(reasonText(NO_CHARGE_REASONS, '', '')).toEqual({ error: 'Pick a reason first.' })
    expect(reasonText(ARCHIVE_REASONS, 'other', '  ')).toEqual({ error: 'Add a short note saying why.' })
    expect(reasonText(ARCHIVE_REASONS, 'duplicate', '')).toEqual({ text: 'Duplicate' })
    expect(reasonText(NO_CHARGE_REASONS, 'reclean', ' kitchen redo ')).toEqual({ text: 'Re-clean or complaint — kitchen redo' })
  })
})

describe('recentChaseNote', () => {
  const now = Date.parse('2026-12-11T01:00:00Z')
  it('says how long ago and who', () => {
    expect(recentChaseNote({ kind: 'reminder', at: '2026-12-11T00:56:00Z', by: 'u' }, now, 'Carol')).toBe('A reminder was sent 4 minutes ago by Carol.')
    expect(recentChaseNote({ kind: 'statement', at: '2026-12-11T00:59:30Z', by: null }, now, null)).toBe('A statement was sent just now.')
    expect(recentChaseNote({ kind: 'reminder', at: '2026-12-11T00:59:00Z', by: 'me' }, now, 'you')).toBe('A reminder was sent 1 minute ago by you.')
  })
})

describe('activity + names', () => {
  it('labels known actions, with the reason; tidies unknown ones', () => {
    expect(activityLabel('job.no_charge_set', 'Family or friends')).toBe('Marked No charge — Family or friends')
    expect(activityLabel('client.statement_sent', null)).toBe('Statement sent')
    expect(activityLabel('job.some_new_thing', null)).toBe('Some new thing')
    expect(activityLabel('invoice.sent', null)).toBe('Invoice sent')
    expect(activityLabel('invoice.sent', null, 'statement')).toBe('Invoice sent on a statement')
  })
  it('drops the per-invoice rows a statement send also logs', () => {
    const st = { action: 'client.statement_sent', at: '2026-12-11T04:19:30Z', by: 'u', reason: null }
    const echo = { action: 'invoice.sent', at: '2026-12-11T04:19:31Z', by: 'u', reason: null, source: 'statement' }
    const own = { action: 'invoice.sent', at: '2026-12-11T04:19:31Z', by: 'u', reason: null, source: null }
    const old = { ...echo, at: '2026-12-01T00:00:00Z' }
    expect(dropStatementEchoes([st, echo, echo, own, old])).toEqual([st, own, old])
    expect(dropStatementEchoes([echo, own])).toEqual([echo, own])
  })
  it('shows a combined reminder once, with the invoice count', () => {
    const a = { action: 'invoice.reminder_sent', at: '2026-12-11T04:54:02Z', by: 'u', reason: null }
    const b = { ...a, at: '2026-12-11T04:54:01Z' }
    const later = { ...a, at: '2026-12-11T05:30:00Z' }
    const st = { action: 'client.statement_sent', at: '2026-12-11T04:19:30Z', by: 'u', reason: null }
    const rows = collapseRepeats([later, a, b, st, st])
    expect(rows.map(activityText)).toEqual(['Reminder sent', 'Reminder sent (2 invoices)', 'Statement sent', 'Statement sent'])
  })
  it('turns staff emails into first names', () => {
    expect(staffNameFromEmail('michael@sano.nz')).toBe('Mike')
    expect(staffNameFromEmail('Carol@sano.nz')).toBe('Carol')
    expect(staffNameFromEmail('jo.smith@example.nz')).toBe('Jo')
    expect(staffNameFromEmail(null)).toBeNull()
  })
})

describe('task links', () => {
  it('links each record to its own task page', () => {
    expect(taskPath({ key: 'job:j1' } as AccountsTask)).toBe('/portal/accounts/job/j1')
    expect(taskPath({ key: 'customer:Jo Smith' } as AccountsTask)).toBe('/portal/accounts/customer/Jo%20Smith')
    expect(taskPath({ key: 'nonsense' } as AccountsTask)).toBe('/portal/accounts')
  })
})

// ── createInvoiceFromJobCore safety net ─────────────────────────

type Op = { kind: 'select' | 'insert' | 'update'; payload?: unknown }
type Handler = (op: Op) => { data: unknown; error: unknown }

function fakeSupabase(handlers: Record<string, Handler>) {
  const inserts: Array<{ table: string; payload: unknown }> = []
  const client = {
    from(table: string) {
      const op: Op = { kind: 'select' }
      const result = () => Promise.resolve(handlers[table]?.(op) ?? { data: null, error: null })
      const b: Record<string, unknown> = {}
      for (const m of ['select', 'eq', 'is', 'in', 'order', 'limit', 'gte', 'lte', 'not', 'neq']) b[m] = () => b
      b.insert = (p: unknown) => { op.kind = 'insert'; op.payload = p; inserts.push({ table, payload: p }); return b }
      b.update = (p: unknown) => { op.kind = 'update'; op.payload = p; return b }
      b.single = result
      b.maybeSingle = result
      b.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => result().then(ok, bad)
      return b
    },
  }
  return { client, inserts }
}

const JOB = {
  client_id: 'c1', quote_id: null, invoice_id: null, title: 'Clean', description: 'Kitchen', address: '12 Smith St',
  scheduled_date: '2026-12-01', completed_at: null, job_price: 350, payment_status: 'on_account',
  client_reference: null, requires_po: false, is_test: false,
}

const baseHandlers = (job: Record<string, unknown>): Record<string, Handler> => ({
  jobs: (op) => (op.kind === 'select' ? { data: job, error: null } : { data: null, error: null }),
  clients: () => ({ data: { payment_type: 'on_account', payment_terms: null }, error: null }),
  job_items: () => ({ data: [], error: null }),
})

describe('createInvoiceFromJobCore', () => {
  it('turns the one-live-invoice-per-job rule into a plain message that points at the invoice', async () => {
    const { client } = fakeSupabase({
      ...baseHandlers(JOB),
      invoices: (op) => (op.kind === 'insert'
        ? { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "invoices_one_live_per_job"' } }
        : { data: { id: 'inv-existing', invoice_number: 'INV-0700' }, error: null }),
    })
    const res = await createInvoiceFromJobCore(client as never, 'j1')
    expect(res).toEqual({
      error: 'INV-0700 was already created for this job a moment ago — open it instead of making another.',
      existingInvoiceId: 'inv-existing',
    })
  })

  it('makes a TEST invoice from a test job (never a live one)', async () => {
    const { client, inserts } = fakeSupabase({
      ...baseHandlers({ ...JOB, is_test: true }),
      invoices: (op) => (op.kind === 'insert' ? { data: { id: 'new-inv' }, error: null } : { data: null, error: null }),
    })
    const res = await createInvoiceFromJobCore(client as never, 'j1')
    expect(res).toEqual({ invoiceId: 'new-inv' })
    expect(inserts.find((i) => i.table === 'invoices')?.payload).toMatchObject({ job_id: 'j1', is_test: true })
  })

  it('a prepaid client with no quote gets a cash-sale invoice (not the client-only "prepaid")', async () => {
    const { client, inserts } = fakeSupabase({
      ...baseHandlers(JOB),
      clients: () => ({ data: { payment_type: 'prepaid', payment_terms: null }, error: null }),
      invoices: (op) => (op.kind === 'insert' ? { data: { id: 'new-inv' }, error: null } : { data: null, error: null }),
    })
    await createInvoiceFromJobCore(client as never, 'j1')
    expect(inserts.find((i) => i.table === 'invoices')?.payload).toMatchObject({ payment_type: 'cash_sale' })
  })

  it('a live job still makes a live invoice', async () => {
    const { client, inserts } = fakeSupabase({
      ...baseHandlers(JOB),
      invoices: (op) => (op.kind === 'insert' ? { data: { id: 'new-inv' }, error: null } : { data: null, error: null }),
    })
    await createInvoiceFromJobCore(client as never, 'j1')
    expect(inserts.find((i) => i.table === 'invoices')?.payload).toMatchObject({ is_test: false })
  })
})
