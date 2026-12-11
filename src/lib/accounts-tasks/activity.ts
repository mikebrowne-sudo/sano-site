// "Recent activity" on an Accounts to-do task: what's been done to the record
// lately and by whom — so Mike and Carol can see the other already acted.

import type { SupabaseClient } from '@supabase/supabase-js'

const LABELS: Record<string, string> = {
  'job.completed': 'Marked done',
  'job.no_charge_set': 'Marked No charge',
  'job.no_charge_cleared': 'No charge removed',
  'job.archived': 'Job archived',
  'job.restored': 'Job restored',
  'job.schedule_changed': 'Date changed',
  'invoice.created_from_job': 'Invoice made',
  'invoice.linked': 'Invoice linked to the job',
  'invoice.reminder_sent': 'Reminder sent',
  'invoice.marked_paid': 'Marked paid',
  'invoice.marked_unpaid': 'Marked unpaid',
  'invoice.paid_outside_bank': 'Confirmed paid outside the bank',
  'invoice.bank_matched': 'Matched to a bank payment',
  'invoice.archived': 'Invoice archived',
  'invoice.restored': 'Invoice restored',
  'invoice.details_amended': 'Invoice details changed',
  'client.statement_sent': 'Statement sent',
  'accounts.follow_up_set': 'Parked to follow up later',
  'accounts.follow_up_cleared': 'Brought back to the list',
}

export interface ActivityRow { action: string; at: string; by: string | null; reason: string | null }

/** "Marked No charge — Family or friends"; unknown actions get a tidy fallback. */
export function activityLabel(action: string, reason: string | null): string {
  const base = LABELS[action]
    ?? action.split('.').pop()!.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
  return reason ? `${base} — ${reason}` : base
}

export async function loadActivity(supabase: SupabaseClient, entityIds: string[], limit = 6): Promise<ActivityRow[]> {
  const ids = Array.from(new Set(entityIds.filter(Boolean)))
  if (ids.length === 0) return []
  const { data, error } = await supabase.from('audit_log')
    .select('action, created_at, actor_id, after')
    .in('entity_id', ids)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) return []
  return ((data ?? []) as Array<{ action: string; created_at: string; actor_id: string | null; after: Record<string, unknown> | null }>)
    .map((r) => ({
      action: r.action,
      at: r.created_at,
      by: r.actor_id,
      reason: typeof r.after?.reason === 'string' ? (r.after.reason as string) : null,
    }))
}
