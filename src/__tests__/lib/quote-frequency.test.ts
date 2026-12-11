import { generateQuoteScope } from '@/lib/quote-wording'
import { recurringFrequencyFromQuote } from '@/lib/recurring-frequency'
import * as wording from '@/lib/quote-wording'

describe('times per week on a commercial quote', () => {
  const base = { service_category: 'commercial' as const, service_type_code: 'maintenance', frequency: 'x_per_week' }

  it('says how many visits a week when the number is known', () => {
    expect(generateQuoteScope({ ...base, x_per_week: 3 })).toContain('Visits run 3 times per week')
  })
  it('says nothing about visits when it is not', () => {
    expect(generateQuoteScope({ ...base, x_per_week: null })).not.toContain('times per week')
  })
  it('is the same text every time for the same number, so reopening a quote does not change it', () => {
    expect(generateQuoteScope({ ...base, x_per_week: 5 })).toBe(generateQuoteScope({ ...base, x_per_week: 5 }))
  })
})

describe('recurring contract frequency from a quote', () => {
  it.each(['weekly', 'fortnightly', 'monthly'])('keeps %s', (f) => {
    expect(recurringFrequencyFromQuote(f)).toBe(f)
  })
  it('several visits a week is a weekly contract (the days come from service days)', () => {
    expect(recurringFrequencyFromQuote('x_per_week')).toBe('weekly')
  })
  it.each([null, undefined, '', 'one_off', 'One-off', 'Monthly '])('never produces a value the database rejects (%p)', (f) => {
    expect(['weekly', 'fortnightly', 'monthly']).toContain(recurringFrequencyFromQuote(f as string | null))
  })
  it('accepts older capitalised values', () => {
    expect(recurringFrequencyFromQuote('Monthly')).toBe('monthly')
  })
})

describe('the support-line chips', () => {
  it('are gone: they stopped affecting quote wording in April 2026', () => {
    expect((wording as Record<string, unknown>).SUPPORT_LINE_OPTIONS).toBeUndefined()
  })
})
