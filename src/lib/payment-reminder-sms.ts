// What an automated overdue-payment text may say an invoice owes.
//
// The text uses exactly the same figures and exclusions as the email
// reminders (lib/invoice-reminder-candidates): the amount is what the
// customer still has to pay, including GST and net of anything already
// received, and an invoice is left out altogether when it is a test record,
// has nothing left to pay, or is being collected by direct debit right now.

import type { ReminderCandidate } from './invoice-reminder-candidates'

/**
 * The first automatic text goes only to an invoice under this many days
 * overdue. Older ones are Carol's to chase by phone or email — and switching
 * texts on must never text every old overdue invoice at once (while texts
 * are off nothing is logged as sent, so every invoice looks never-texted).
 */
export const FIRST_TEXT_MAX_DAYS_OVERDUE = 30

/** Should an invoice that has never been texted get its first automatic text today? */
export function firstTextDue(daysOverdue: number): boolean {
  return daysOverdue >= 3 && daysOverdue < FIRST_TEXT_MAX_DAYS_OVERDUE
}

/** Invoice id -> amount still owing, formatted for the text ("230.00"). */
export function smsAmountsOwing(candidates: Pick<ReminderCandidate, 'invoiceId' | 'amountDue'>[]): Map<string, string> {
  const out = new Map<string, string>()
  for (const c of candidates) {
    if (c.amountDue > 0) out.set(c.invoiceId, c.amountDue.toFixed(2))
  }
  return out
}
