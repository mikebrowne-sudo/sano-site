import {
  classifyUnbilledJob, daysBetween, sortUnbilled, summariseUnbilled,
  RECURRING_GRACE_DAYS, EMAIL_MIN_DAYS, type UnbilledJob, type UnbilledJobInput,
} from '@/lib/unbilled-jobs'
import { buildUnbilledDigestEmail } from '@/lib/unbilled-jobs-email'
import { getJobAttention } from '@/lib/attention-rules'

const TODAY = '2026-12-10'

const job = (over: Partial<UnbilledJobInput> = {}): UnbilledJobInput => ({
  scheduled_date: '2026-08-19',
  status: 'completed',
  completed_at: null,
  payment_status: 'on_account',
  recurring_job_id: null,
  invoice: null,
  ...over,
})

describe('classifyUnbilledJob', () => {
  it('flags a finished job with no invoice (the JOB-0316 case)', () => {
    expect(classifyUnbilledJob(job(), TODAY)).toBe('not_invoiced')
  })

  it('flags a past job never marked done', () => {
    expect(classifyUnbilledJob(job({ status: 'assigned' }), TODAY)).toBe('not_done')
    expect(classifyUnbilledJob(job({ status: 'in_progress' }), TODAY)).toBe('not_done')
  })

  it('treats completed_at as done even if status lags', () => {
    expect(classifyUnbilledJob(job({ status: 'assigned', completed_at: '2026-08-20T03:00:00Z' }), TODAY)).toBe('not_invoiced')
  })

  it('flags a draft invoice that was never sent (the INV-0650 case)', () => {
    expect(classifyUnbilledJob(job({ status: 'invoiced', invoice: { status: 'draft', deleted_at: null } }), TODAY)).toBe('invoice_draft')
  })

  it('is clear once the invoice is sent or paid', () => {
    expect(classifyUnbilledJob(job({ status: 'invoiced', invoice: { status: 'sent', deleted_at: null } }), TODAY)).toBeNull()
    expect(classifyUnbilledJob(job({ status: 'invoiced', invoice: { status: 'paid', deleted_at: null } }), TODAY)).toBeNull()
  })

  it('still flags a job whose invoice was archived', () => {
    expect(classifyUnbilledJob(job({ status: 'invoiced', invoice: { status: 'paid', deleted_at: '2026-12-10T00:00:00Z' } }), TODAY)).toBe('not_invoiced')
  })

  it('ignores No charge jobs', () => {
    expect(classifyUnbilledJob(job({ payment_status: 'not_required' }), TODAY)).toBeNull()
    expect(classifyUnbilledJob(job({ status: 'assigned', payment_status: 'not_required' }), TODAY)).toBeNull()
  })

  it('ignores today, future and undated jobs', () => {
    expect(classifyUnbilledJob(job({ scheduled_date: TODAY }), TODAY)).toBeNull()
    expect(classifyUnbilledJob(job({ scheduled_date: '2026-12-11' }), TODAY)).toBeNull()
    expect(classifyUnbilledJob(job({ scheduled_date: null }), TODAY)).toBeNull()
  })

  it('flags yesterday (dashboard shows from day 1)', () => {
    expect(classifyUnbilledJob(job({ scheduled_date: '2026-12-09', status: 'assigned' }), TODAY)).toBe('not_done')
  })

  it('gives recurring-contract jobs a grace period for the period invoice', () => {
    const inGrace = '2026-11-20' // 20 days
    const pastGrace = '2026-11-01' // 39 days
    expect(daysBetween(pastGrace, TODAY)).toBeGreaterThanOrEqual(RECURRING_GRACE_DAYS)
    expect(classifyUnbilledJob(job({ scheduled_date: inGrace, recurring_job_id: 'r1' }), TODAY)).toBeNull()
    expect(classifyUnbilledJob(job({ scheduled_date: pastGrace, recurring_job_id: 'r1' }), TODAY)).toBe('not_invoiced')
  })
})

describe('daysBetween', () => {
  it('counts calendar days, ignoring time of day', () => {
    expect(daysBetween('2026-12-09', TODAY)).toBe(1)
    expect(daysBetween('2026-08-19T23:00:00+00', TODAY)).toBe(113)
  })
})

const u = (over: Partial<UnbilledJob>): UnbilledJob => ({
  id: 'j', jobNumber: 'JOB-0001', clientName: 'Client', address: '1 Street',
  scheduledDate: '2026-12-01', daysPast: 9, stage: 'not_invoiced', jobPrice: 100,
  invoiceId: null, invoiceNumber: null, recurring: false, ...over,
})

describe('sortUnbilled / summariseUnbilled', () => {
  it('puts money-ready work first, oldest first', () => {
    const sorted = sortUnbilled([
      u({ id: 'a', stage: 'not_done', scheduledDate: '2026-08-01' }),
      u({ id: 'b', stage: 'invoice_draft', scheduledDate: '2026-12-07' }),
      u({ id: 'c', stage: 'not_invoiced', scheduledDate: '2026-12-02' }),
      u({ id: 'd', stage: 'not_invoiced', scheduledDate: '2026-08-19' }),
    ])
    expect(sorted.map((j) => j.id)).toEqual(['d', 'c', 'b', 'a'])
  })

  it('totals known prices and counts unpriced jobs', () => {
    const s = summariseUnbilled([u({ jobPrice: 350 }), u({ jobPrice: 515, stage: 'invoice_draft' }), u({ jobPrice: null, stage: 'not_done' })])
    expect(s).toEqual({ total: 3, byStage: { not_invoiced: 1, invoice_draft: 1, not_done: 1 }, knownValue: 865, missingPrice: 1 })
  })
})

describe('buildUnbilledDigestEmail', () => {
  it('sends nothing on a clean day', () => {
    expect(buildUnbilledDigestEmail([], 'https://sano.nz')).toBeNull()
  })

  it(`only lists jobs ${EMAIL_MIN_DAYS}+ days past`, () => {
    expect(buildUnbilledDigestEmail([u({ daysPast: EMAIL_MIN_DAYS - 1 })], 'https://sano.nz')).toBeNull()
    const e = buildUnbilledDigestEmail([u({ daysPast: EMAIL_MIN_DAYS - 1 }), u({ id: 'old', jobNumber: 'JOB-0316', daysPast: 113, jobPrice: 350 })], 'https://sano.nz/')!
    expect(e.count).toBe(1)
    expect(e.subject).toBe('Unbilled work: 1 past job not invoiced ($350.00)')
    expect(e.html).toContain('https://sano.nz/portal/jobs/old')
    expect(e.text).toContain('JOB-0316')
  })

  it('links drafts to the invoice and escapes client text', () => {
    const e = buildUnbilledDigestEmail([
      u({ stage: 'invoice_draft', invoiceId: 'inv1', invoiceNumber: 'INV-0650', clientName: 'Smith & <Co>' }),
    ], 'https://sano.nz')!
    expect(e.html).toContain('https://sano.nz/portal/invoices/inv1')
    expect(e.html).toContain('INV-0650')
    expect(e.html).toContain('Smith &amp; &lt;Co&gt;')
    expect(e.html).not.toContain('<Co>')
  })

  it('says "no price" rather than $0 for unpriced jobs', () => {
    const e = buildUnbilledDigestEmail([u({ jobPrice: null, stage: 'not_done' })], 'https://sano.nz')!
    expect(e.subject).toBe('Unbilled work: 1 past job not invoiced')
    expect(e.text).toContain('no price')
  })
})

describe('getJobAttention — No charge', () => {
  it('does not ask to invoice a completed No charge job', () => {
    const base = { status: 'completed', scheduled_date: '2026-12-01', contractor_id: 'c1' }
    expect(getJobAttention(base).reasons).toContain('Ready to invoice')
    expect(getJobAttention({ ...base, payment_status: 'not_required' })).toEqual({ needsAttention: false, reasons: [] })
  })
})
