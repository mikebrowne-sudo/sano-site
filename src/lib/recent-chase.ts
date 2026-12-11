// Chase history for overdue invoices — reminder emails, sent statements that
// list the invoice, and overdue texts — so chases of one invoice go at least
// MIN_DAYS_BETWEEN_REMINDERS (7) days apart wherever they're sent from:
//   - the schedule waits for the gap (invoice-reminders reminderStatus), so
//     bulk "All due" and the reminder panel only offer one once it's passed;
//   - the Accounts to-do parks a customer chased in the last 7 days;
//   - a manual send inside the gap asks first ("A reminder was sent 3 days
//     ago by Carol … Send another anyway?") — it never blocks for good;
//   - the daily cron's overdue text waits for the gap too.
// Also catches Mike and Carol chasing the same customer minutes apart: a
// statement to the customer in the last 15 minutes asks first even when it
// didn't list this invoice.

import type { SupabaseClient } from '@supabase/supabase-js'
import { MIN_DAYS_BETWEEN_REMINDERS, daysOverdue } from './invoice-reminders'
import { nzToday } from './nz-date'

export const RESEND_GUARD_MINUTES = 15

export interface RecentChase {
  kind: 'reminder' | 'statement' | 'text'
  at: string
  by: string | null
}

export interface InvoiceChase extends RecentChase {
  invoiceId: string
}

/** NZ calendar date ('YYYY-MM-DD') of a timestamp. */
export function nzDateOf(iso: string): string {
  return nzToday(new Date(iso))
}

/** Whole NZ calendar days from a chase to today. */
export function daysSinceChase(at: string, today: string): number {
  return daysOverdue(nzDateOf(at), today)
}

/**
 * Every reminder email, sent statement and sent overdue text for these
 * invoices, newest first. Best effort: a table that can't be read just adds
 * nothing (the guard then errs towards sending, as before).
 */
export async function loadChases(supabase: SupabaseClient, invoiceIds: string[]): Promise<InvoiceChase[]> {
  const ids = Array.from(new Set(invoiceIds.filter(Boolean)))
  if (ids.length === 0) return []
  const [rem, stm, sms] = await Promise.all([
    supabase.from('invoice_reminders').select('invoice_id, sent_at, sent_by').in('invoice_id', ids),
    supabase.from('statements').select('invoice_ids, sent_at, sent_by').not('sent_at', 'is', null).overlaps('invoice_ids', ids),
    supabase.from('notification_logs').select('related_invoice_id, sent_at')
      .eq('type', 'payment_reminder').eq('status', 'sent').in('related_invoice_id', ids),
  ])
  const want = new Set(ids)
  const out: InvoiceChase[] = []
  for (const r of (rem.data ?? []) as Array<{ invoice_id: string; sent_at: string | null; sent_by: string | null }>) {
    if (r.sent_at) out.push({ invoiceId: r.invoice_id, kind: 'reminder', at: r.sent_at, by: r.sent_by })
  }
  for (const s of (stm.data ?? []) as Array<{ invoice_ids: string[] | null; sent_at: string | null; sent_by: string | null }>) {
    for (const id of s.invoice_ids ?? []) {
      if (s.sent_at && want.has(id)) out.push({ invoiceId: id, kind: 'statement', at: s.sent_at, by: s.sent_by })
    }
  }
  for (const n of (sms.data ?? []) as Array<{ related_invoice_id: string | null; sent_at: string | null }>) {
    if (n.sent_at && n.related_invoice_id) out.push({ invoiceId: n.related_invoice_id, kind: 'text', at: n.sent_at, by: null })
  }
  return out.sort((a, b) => b.at.localeCompare(a.at))
}

/** Each invoice's most recent chase (invoices never chased are left out). */
export function lastChaseByInvoice(chases: InvoiceChase[]): Map<string, InvoiceChase> {
  const out = new Map<string, InvoiceChase>()
  for (const c of chases) {
    const cur = out.get(c.invoiceId)
    if (!cur || c.at > cur.at) out.set(c.invoiceId, c)
  }
  return out
}

/** Plain-English note, e.g. "A reminder was sent 3 days ago by Carol." */
export function recentChaseNote(c: RecentChase, nowMs: number, who: string | null): string {
  const mins = Math.max(0, Math.floor((nowMs - Date.parse(c.at)) / 60_000))
  const days = daysSinceChase(c.at, nzToday(new Date(nowMs)))
  const hours = Math.floor(mins / 60)
  const ago = mins < 1 ? 'just now'
    : mins < 60 ? (mins === 1 ? '1 minute ago' : `${mins} minutes ago`)
    : days <= 0 ? (hours === 1 ? '1 hour ago' : `${hours} hours ago`)
    : days === 1 ? 'yesterday'
    : `${days} days ago`
  const what = c.kind === 'text' ? 'An overdue text' : `A ${c.kind}`
  const gap = mins >= RESEND_GUARD_MINUTES ? ` Reminders go at least ${MIN_DAYS_BETWEEN_REMINDERS} days apart.` : ''
  return `${what} was sent ${ago}${who ? ` by ${who}` : ''}.${gap}`
}

/**
 * The chase that should make a send ask first: the latest reminder, statement
 * or text to any of these invoices inside the 7-day gap (NZ calendar days), or
 * a statement to this customer in the last 15 minutes. Null = fine to send.
 */
export async function findRecentChase(
  supabase: SupabaseClient,
  target: { invoiceIds: string[]; clientId?: string | null },
  nowMs: number = Date.now(),
): Promise<RecentChase | null> {
  const today = nzToday(new Date(nowMs))
  const since = new Date(nowMs - RESEND_GUARD_MINUTES * 60_000).toISOString()
  const [chases, stm] = await Promise.all([
    loadChases(supabase, target.invoiceIds),
    target.clientId
      ? supabase.from('audit_log').select('created_at, actor_id')
        .eq('action', 'client.statement_sent').eq('entity_id', target.clientId).gte('created_at', since)
        .order('created_at', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] as Array<{ created_at: string; actor_id: string | null }> }),
  ])
  const options: RecentChase[] = []
  const latest = chases.find((c) => daysSinceChase(c.at, today) < MIN_DAYS_BETWEEN_REMINDERS)
  if (latest) options.push({ kind: latest.kind, at: latest.at, by: latest.by })
  const s = ((stm.data ?? []) as Array<{ created_at: string; actor_id: string | null }>)[0]
  if (s) options.push({ kind: 'statement', at: s.created_at, by: s.actor_id })
  return options.sort((a, b) => b.at.localeCompare(a.at))[0] ?? null
}
