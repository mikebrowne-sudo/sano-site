/** @jest-environment node */

jest.mock('@/lib/monthly-invoice-create', () => ({
  createMonthlyInvoiceCore: jest.fn(),
  defaultServiceLabel: jest.fn(),
  scheduleInvoiceNote: jest.fn(),
}))
jest.mock('@/app/portal/recurring-jobs/_lib/send-recurring-invoice', () => ({
  sendRecurringInvoiceEmail: jest.fn(),
}))

import { recurringInvoicePaymentType } from '@/app/portal/recurring-jobs/_lib/generate-recurring-invoice'

describe('recurringInvoicePaymentType', () => {
  it('never passes the client-only "prepaid" through to an invoice', () => {
    for (const arrears of [true, false]) {
      expect(['cash_sale', 'on_account']).toContain(recurringInvoicePaymentType('prepaid', arrears))
    }
  })

  it('keeps a prepaid client billed in advance paying up front', () => {
    expect(recurringInvoicePaymentType('prepaid', false)).toBe('cash_sale')
  })

  it('bills a prepaid client in arrears on account (the work is already done)', () => {
    expect(recurringInvoicePaymentType('prepaid', true)).toBe('on_account')
  })

  it('leaves on-account and unset clients on account', () => {
    expect(recurringInvoicePaymentType('on_account', false)).toBe('on_account')
    expect(recurringInvoicePaymentType('on_account', true)).toBe('on_account')
    expect(recurringInvoicePaymentType(null, false)).toBe('on_account')
  })
})
