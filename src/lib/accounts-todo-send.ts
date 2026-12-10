// Loads the shared task list (lib/accounts-tasks) and builds the Accounts
// to-do email (lib/accounts-todo-email). Used by the Mon + Thu cron (task G)
// and the "Email it now" button, so both always send exactly the same list.

import type { SupabaseClient } from '@supabase/supabase-js'
import { loadAccountsTasks } from './accounts-tasks/load'
import { buildAccountsTodoEmail } from './accounts-todo-email'

/** Audit action written after every send (cron or manual); the cron skips if one exists in the last 20h. */
export const ACCOUNTS_TODO_SENT_ACTION = 'accounts_todo.sent'

export async function loadAccountsTodoEmail(supabase: SupabaseClient, today: string) {
  const list = await loadAccountsTasks(supabase, today)
  const email = buildAccountsTodoEmail({ list, siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://sano.nz' })
  return { list, email }
}
