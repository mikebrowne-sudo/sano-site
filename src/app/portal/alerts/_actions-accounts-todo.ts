'use server'

// "Email it now" for the Accounts to-do list — sends the same email the
// Mon + Thu cron sends (lib/accounts-todo-send), straight away, to Carol + Mike.
// Admin only. Writes the same audit marker, so the cron won't send a second
// copy within ~20h. Never reports "nothing to do" unless the list really
// loaded and really is empty.

import { assertAdminAction } from '@/lib/require-admin'
import { createClient } from '@/lib/supabase-server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { nzToday } from '@/lib/nz-date'
import { sendInternalEmail } from '@/lib/resend'
import { loadAccountsTodoEmail, ACCOUNTS_TODO_SENT_ACTION } from '@/lib/accounts-todo-send'

export type SendAccountsTodoResult =
  | { ok: true; count: number; to: string[]; warning?: string }
  | { ok: true; count: 0; nothing: true }
  | { error: string }

export async function sendAccountsTodoNow(): Promise<SendAccountsTodoResult> {
  await assertAdminAction()
  try {
    const { data: { user } } = await createClient().auth.getUser()
    // Service client: the list must match the cron's exactly (RLS-free reads).
    const supabase = getServiceSupabase()
    const { list, email } = await loadAccountsTodoEmail(supabase, nzToday())
    if (!email) return { ok: true, count: 0, nothing: true }

    await sendInternalEmail({ to: email.to, subject: email.subject, html: email.html, text: email.text })
    await supabase.from('audit_log').insert({
      actor_id: user?.id ?? null,
      actor_role: 'admin',
      action: ACCOUNTS_TODO_SENT_ACTION,
      entity_table: 'invoices',
      entity_id: null,
      before: null,
      after: { listed: email.count, to: email.to, subject: email.subject, manual: true, failed_build: email.failed },
    })
    const warning = email.failed
      ? 'The list couldn’t be built, so only Mike was emailed about the problem.'
      : list.problems.length
        ? `Sent, but part of the list couldn’t load: ${list.problems.map((p) => p.message).join('; ')}.`
        : undefined
    return { ok: true, count: email.count, to: email.to, warning }
  } catch (e) {
    return { error: `Couldn't send it: ${(e as Error).message}` }
  }
}
