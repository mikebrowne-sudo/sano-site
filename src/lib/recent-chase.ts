// "Sent 4 minutes ago by Carol — send another?" — stops Mike and Carol both
// chasing the same customer minutes apart. A reminder or statement sent to
// any of these invoices / this customer in the last 15 minutes makes the
// send ask first. It never blocks for good: "Send another" goes through.

import type { SupabaseClient } from '@supabase/supabase-js'

export const RESEND_GUARD_MINUTES = 15

export interface RecentChase {
  kind: 'reminder' | 'statement'
  at: string
  by: string | null
}

/** Plain-English note, e.g. "A reminder was sent 4 minutes ago by Carol." */
export function recentChaseNote(c: RecentChase, nowMs: number, who: string | null): string {
  const mins = Math.max(0, Math.floor((nowMs - Date.parse(c.at)) / 60_000))
  const ago = mins < 1 ? 'just now' : mins === 1 ? '1 minute ago' : `${mins} minutes ago`
  return `A ${c.kind} was sent ${ago}${who ? ` by ${who}` : ''}.`
}

/** The most recent reminder (to these invoices) or statement (to this customer) in the guard window. */
export async function findRecentChase(
  supabase: SupabaseClient,
  target: { invoiceIds: string[]; clientId?: string | null },
  nowMs: number = Date.now(),
): Promise<RecentChase | null> {
  const since = new Date(nowMs - RESEND_GUARD_MINUTES * 60_000).toISOString()
  const [rem, stm] = await Promise.all([
    target.invoiceIds.length
      ? supabase.from('invoice_reminders').select('sent_at, sent_by')
        .in('invoice_id', target.invoiceIds).gte('sent_at', since)
        .order('sent_at', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] as Array<{ sent_at: string; sent_by: string | null }> }),
    target.clientId
      ? supabase.from('audit_log').select('created_at, actor_id')
        .eq('action', 'client.statement_sent').eq('entity_id', target.clientId).gte('created_at', since)
        .order('created_at', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] as Array<{ created_at: string; actor_id: string | null }> }),
  ])
  const r = ((rem.data ?? []) as Array<{ sent_at: string; sent_by: string | null }>)[0]
  const s = ((stm.data ?? []) as Array<{ created_at: string; actor_id: string | null }>)[0]
  const options: RecentChase[] = []
  if (r) options.push({ kind: 'reminder', at: r.sent_at, by: r.sent_by })
  if (s) options.push({ kind: 'statement', at: s.created_at, by: s.actor_id })
  return options.sort((a, b) => b.at.localeCompare(a.at))[0] ?? null
}
