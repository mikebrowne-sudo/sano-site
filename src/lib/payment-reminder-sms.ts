// What an automated overdue-payment text may say an invoice owes.
//
// The text uses exactly the same figures and exclusions as the email
// reminders (lib/invoice-reminder-candidates): the amount is what the
// customer still has to pay, including GST and net of anything already
// received, and an invoice is left out altogether when it is a test record,
// has nothing left to pay, or is being collected by direct debit right now.

import type { ReminderCandidate } from './invoice-reminder-candidates'

/** Invoice id -> amount still owing, formatted for the text ("230.00"). */
export function smsAmountsOwing(candidates: Pick<ReminderCandidate, 'invoiceId' | 'amountDue'>[]): Map<string, string> {
  const out = new Map<string, string>()
  for (const c of candidates) {
    if (c.amountDue > 0) out.set(c.invoiceId, c.amountDue.toFixed(2))
  }
  return out
}
