// Loads live data and builds the Accounts to-do email (lib/accounts-todo-email).
// Shared by the Mon + Thu cron (task G) and the Alerts page "Email it now"
// button, so both always send exactly the same list.

import type { SupabaseClient } from '@supabase/supabase-js'
import { loadUnbilledJobs } from './unbilled-jobs'
import { loadOverdueByClient } from './overdue-chase'
import { loadPaidWithoutMoney } from './paid-without-money'
import { buildAccountsTodoEmail } from './accounts-todo-email'

/** Audit action written after every send (cron or manual); the cron skips if one exists in the last 20h. */
export const ACCOUNTS_TODO_SENT_ACTION = 'accounts_todo.sent'

export async function loadAccountsTodoEmail(supabase: SupabaseClient, today: string) {
  const [overdue, unbilled, paidNoMoney] = await Promise.all([
    loadOverdueByClient(supabase, today),
    loadUnbilledJobs(supabase, today),
    loadPaidWithoutMoney(supabase),
  ])
  return buildAccountsTodoEmail({
    overdue, unbilled, paidNoMoney, today,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://sano.nz',
  })
}
