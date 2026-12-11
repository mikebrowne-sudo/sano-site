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
  'invoice.sent': 'Invoice sent',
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

export interface ActivityRow { action: string; at: string; by: string | null; reason: string | null; source?: string | null; count?: number }

/** "Marked No charge — Family or friends"; unknown actions get a tidy fallback. */
export function activityLabel(action: string, reason: string | null, source?: string | null): string {
  const base = action === 'invoice.sent' && source === 'statement' ? 'Invoice sent on a statement'
    : action === 'invoice.sent' && source === 'recurring_auto' ? 'Invoice auto-sent (recurring)'
    : LABELS[action] ?? action.split('.').pop()!.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
  return reason ? `${base} — ${reason}` : base
}

/**
 * One email about several invoices (a combined reminder) logs a row per
 * invoice. Show it once: "Reminder sent (2 invoices)". Rows are newest first;
 * repeats = same invoice action, person and reason within 2 minutes.
 */
export function collapseRepeats(rows: ActivityRow[]): ActivityRow[] {
  const out: ActivityRow[] = []
  for (const r of rows) {
    const prev = out[out.length - 1]
    if (prev && r.action.startsWith('invoice.') && prev.action === r.action && prev.by === r.by
      && prev.reason === r.reason && prev.source === r.source
      && Math.abs(Date.parse(prev.at) - Date.parse(r.at)) <= 2 * 60_000) {
      prev.count = (prev.count ?? 1) + 1
      continue
    }
    out.push({ ...r })
  }
  return out
}

/** "Reminder sent" → "Reminder sent (2 invoices)" when collapsed. */
export function activityText(r: ActivityRow): string {
  const base = activityLabel(r.action, r.reason, r.source)
  return r.count && r.count > 1 ? `${base} (${r.count} invoices)` : base
}

/**
 * A statement logs "Statement sent" on the customer plus "Invoice sent" on
 * every invoice in it. Where the list already shows the statement, the
 * per-invoice rows only repeat it — drop them (within 5 minutes of it).
 */
export function dropStatementEchoes(rows: ActivityRow[]): ActivityRow[] {
  const statements = rows.filter((r) => r.action === 'client.statement_sent').map((r) => Date.parse(r.at))
  if (statements.length === 0) return rows
  return rows.filter((r) => !(r.action === 'invoice.sent' && r.source === 'statement'
    && statements.some((t) => Math.abs(Date.parse(r.at) - t) <= 5 * 60_000)))
}

export async function loadActivity(supabase: SupabaseClient, entityIds: string[], limit = 6): Promise<ActivityRow[]> {
  const ids = Array.from(new Set(entityIds.filter(Boolean)))
  if (ids.length === 0) return []
  const { data, error } = await supabase.from('audit_log')
    .select('action, created_at, actor_id, after')
    .in('entity_id', ids)
    .order('created_at', { ascending: false })
    .limit(limit * 3)
  if (error) return []
  const rows = ((data ?? []) as Array<{ action: string; created_at: string; actor_id: string | null; after: Record<string, unknown> | null }>)
    .map((r) => ({
      action: r.action,
      at: r.created_at,
      by: r.actor_id,
      reason: typeof r.after?.reason === 'string' ? (r.after.reason as string) : null,
      source: typeof r.after?.source === 'string' ? (r.after.source as string) : null,
    }))
  return collapseRepeats(dropStatementEchoes(rows)).slice(0, limit)
}
