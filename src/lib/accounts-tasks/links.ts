// Where a task's links go. One place, so the email, dashboard and pages agree.

import type { AccountsTask } from './types'

/** The accounts to-do list in the portal. */
export const ACCOUNTS_LIST_PATH = '/portal/alerts'

/** The record a task is about (job, invoice, or the customer's oldest overdue invoice). */
export function taskRecordPath(t: AccountsTask): string {
  switch (t.kind) {
    case 'send_draft': return `/portal/invoices/${t.draft.invoiceId}`
    case 'payment_not_found': return `/portal/invoices/${t.payment.invoiceId}`
    case 'chase_overdue': return `/portal/invoices/${t.customer.invoices[0]?.invoiceId ?? ''}`
    default: return `/portal/jobs/${t.job.id}`
  }
}

/** Where tapping a task should land. */
export function taskPath(t: AccountsTask): string {
  return taskRecordPath(t)
}
