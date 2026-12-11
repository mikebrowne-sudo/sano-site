import { readFileSync } from 'fs'
import { join } from 'path'
import { FIRST_TEXT_MAX_DAYS_OVERDUE, firstTextDue, smsAmountsOwing } from '@/lib/payment-reminder-sms'
import { invoiceBalanceDue } from '@/lib/invoice-balance'

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8')

describe('overdue-payment text: the amount', () => {
  it('uses the balance from the reminder list, to the cent', () => {
    const owing = smsAmountsOwing([
      { invoiceId: 'a', amountDue: 230 },
      { invoiceId: 'b', amountDue: 115.5 },
    ])
    expect(owing.get('a')).toBe('230.00')
    expect(owing.get('b')).toBe('115.50')
  })

  it('leaves out an invoice with nothing left to pay', () => {
    const owing = smsAmountsOwing([{ invoiceId: 'paid', amountDue: 0 }, { invoiceId: 'over', amountDue: -5 }])
    expect(owing.size).toBe(0)
  })

  it('a GST-exclusive $200 invoice owes $230.00, not $200.00', () => {
    const due = invoiceBalanceDue({ base_price: 200, discount: 0, gst_included: false, invoice_items: [] }, 0)
    expect(smsAmountsOwing([{ invoiceId: 'x', amountDue: due }]).get('x')).toBe('230.00')
  })

  it('a half-paid invoice owes the balance, not the full total', () => {
    const due = invoiceBalanceDue({ base_price: 200, discount: 0, gst_included: false, invoice_items: [] }, 115)
    expect(smsAmountsOwing([{ invoiceId: 'x', amountDue: due }]).get('x')).toBe('115.00')
  })
})

// The daily job is one long route; these pin the wiring so the text cannot
// drift back to its own arithmetic.
describe('overdue-payment text: wiring in the daily job', () => {
  const cron = read('src/app/api/cron/daily-notifications/route.ts')
  const taskB = cron.slice(cron.indexOf('════ Task B'), cron.indexOf('════ Task D'))

  it('takes its amounts from the same list as the email reminders', () => {
    expect(taskB).toContain('smsAmountsOwing(await loadReminderCandidates(supabase, today))')
    expect(taskB).toContain('invoice_total:  amountOwing')
  })
  it('skips an invoice the reminder list leaves out (paid up, direct debit in progress, test record)', () => {
    expect(taskB).toMatch(/const amountOwing = owing\.get\(inv\.id\)\s+if \(!amountOwing\) \{\s+summary\.overdue\.skipped\+\+\s+continue/)
  })
  it('no longer adds up the price itself', () => {
    expect(taskB).not.toContain('base_price ?? 0) + addOns')
    expect(taskB).not.toContain('total.toFixed(2)')
  })
})

describe('invoice-sent text: the amount', () => {
  const action = read('src/app/portal/invoices/[id]/_actions.ts')
  it('texts the balance net of part payments, and nothing when none is owing', () => {
    expect(action).toContain('invoiceBalanceDue(full as InvoiceAmountFields, allocated.get(input.invoice_id) ?? 0)')
    expect(action).toContain("if (total <= 0) throw new Error('skip sms: nothing owing')")
  })
})

describe('first automatic text: 3 to 29 days overdue only', () => {
  it('never texts an old invoice for the first time (no switch-on blast)', () => {
    expect(FIRST_TEXT_MAX_DAYS_OVERDUE).toBe(30)
    expect(firstTextDue(2)).toBe(false)
    expect(firstTextDue(3)).toBe(true)
    expect(firstTextDue(29)).toBe(true)
    expect(firstTextDue(30)).toBe(false)
    expect(firstTextDue(120)).toBe(false)
  })
  it('the cron uses it for the first text', () => {
    expect(read('src/app/api/cron/daily-notifications/route.ts')).toContain('shouldSend = firstTextDue(daysOverdue)')
  })
})
