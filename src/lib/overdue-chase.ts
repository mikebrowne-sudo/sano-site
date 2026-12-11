// Overdue invoices grouped into one line per client, with who to ring —
// the "chase overdue money" part of the Accounts to-do email. Builds on the
// reminder candidates (balance net of part payments, reminders sent) and the
// invoice call contact (lib/invoice-call-contact).

import type { SupabaseClient } from '@supabase/supabase-js'
import { loadReminderCandidates } from './invoice-reminder-candidates'
import { MIN_DAYS_BETWEEN_REMINDERS } from './invoice-reminders'
import { loadCallContacts, type CallContact, type InvoiceContactRow } from './invoice-call-contact'

export interface OverdueRow {
  invoiceId: string
  invoiceNumber: string
  clientKey: string
  clientName: string
  clientPhone: string | null
  amount: number
  daysOverdue: number
  remindersSent: number
  /** Sent statements that listed this invoice — a chase as much as a reminder. */
  statementsSent?: number
  /** NZ date of its last reminder, statement or text; null = never chased. */
  lastChasedOn?: string | null
  daysSinceLastChase?: number | null
  contact: CallContact | null
}

export interface OverdueClientGroup {
  /** Stable customer key (client_id) — the task key is `customer:<clientKey>`. */
  clientKey: string
  clientName: string
  clientPhone: string | null
  total: number
  oldestDays: number
  remindersSent: number
  statementsSent?: number
  /** Most recent chase of any of their invoices (NZ date). */
  lastChasedOn?: string | null
  /**
   * Every invoice was chased in the last 7 days: days until the first one can
   * be chased again (the to-do parks them till then). Null = chase now.
   */
  waitDays?: number | null
  callName: string | null
  callPhone: string | null
  invoices: Array<{ invoiceId: string; invoiceNumber: string; amount: number; daysOverdue: number }>
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Pure: group by client, biggest total first; call the oldest invoice's contact. */
export function groupOverdue(rows: OverdueRow[]): OverdueClientGroup[] {
  const by = new Map<string, OverdueRow[]>()
  for (const r of rows) by.set(r.clientKey, [...(by.get(r.clientKey) ?? []), r])

  const out: OverdueClientGroup[] = []
  for (const list of Array.from(by.values())) {
    const oldestFirst = [...list].sort((a, b) => b.daysOverdue - a.daysOverdue)
    const caller = oldestFirst.find((r) => r.contact?.phone) ?? oldestFirst.find((r) => r.contact?.name) ?? null
    const since = list.map((r) => r.daysSinceLastChase ?? null)
    const allRecent = since.every((d) => d !== null && d < MIN_DAYS_BETWEEN_REMINDERS)
    const chasedOn = list.map((r) => r.lastChasedOn ?? null).filter((d): d is string => !!d).sort()
    out.push({
      clientKey: list[0].clientKey,
      clientName: list[0].clientName,
      clientPhone: list[0].clientPhone,
      total: round2(list.reduce((s, r) => s + r.amount, 0)),
      oldestDays: oldestFirst[0].daysOverdue,
      remindersSent: Math.max(...list.map((r) => r.remindersSent)),
      statementsSent: Math.max(...list.map((r) => r.statementsSent ?? 0)),
      lastChasedOn: chasedOn[chasedOn.length - 1] ?? null,
      waitDays: allRecent ? MIN_DAYS_BETWEEN_REMINDERS - Math.max(...(since as number[])) : null,
      callName: caller?.contact?.name ?? null,
      callPhone: caller?.contact?.phone ?? null,
      invoices: oldestFirst.map((r) => ({ invoiceId: r.invoiceId, invoiceNumber: r.invoiceNumber, amount: r.amount, daysOverdue: r.daysOverdue })),
    })
  }
  return out.sort((a, b) => b.total - a.total)
}

type Extra = InvoiceContactRow & {
  client_id: string | null
  is_test: boolean | null
  clients: { name: string | null; phone: string | null } | Array<{ name: string | null; phone: string | null }> | null
}

export async function loadOverdueByClient(supabase: SupabaseClient, today: string, scope: 'live' | 'test' = 'live'): Promise<OverdueClientGroup[]> {
  const candidates = await loadReminderCandidates(supabase, today, undefined, scope)
  if (candidates.length === 0) return []

  const { data, error } = await supabase.from('invoices')
    .select('id, client_id, job_id, quote_id, contact_name, contact_phone, contact_email, is_test, clients ( name, phone )')
    .in('id', candidates.map((c) => c.invoiceId))
  if (error) throw new Error(`Overdue chase: ${error.message}`)
  const extra = new Map(((data ?? []) as unknown as Extra[]).map((r) => [r.id, r]))
  const contacts = await loadCallContacts(supabase, Array.from(extra.values()))

  // Statements count as a chase too. Best effort: a failure here just means
  // no statement count, never a missing task.
  const statementsSent = new Map<string, number>()
  const { data: stms } = await supabase.from('statements').select('invoice_ids')
    .not('sent_at', 'is', null).overlaps('invoice_ids', candidates.map((c) => c.invoiceId))
  for (const s of (stms ?? []) as Array<{ invoice_ids: string[] | null }>) {
    for (const id of s.invoice_ids ?? []) statementsSent.set(id, (statementsSent.get(id) ?? 0) + 1)
  }

  const rows: OverdueRow[] = []
  for (const c of candidates) {
    const x = extra.get(c.invoiceId)
    if (!x || !!x.is_test !== (scope === 'test')) continue
    const client = Array.isArray(x.clients) ? x.clients[0] ?? null : x.clients
    rows.push({
      invoiceId: c.invoiceId,
      invoiceNumber: c.invoiceNumber,
      clientKey: x.client_id ?? c.clientName,
      clientName: client?.name ?? c.clientName,
      clientPhone: client?.phone?.trim() || null,
      amount: c.amountDue,
      daysOverdue: c.daysOverdue,
      remindersSent: c.sentCount,
      statementsSent: statementsSent.get(c.invoiceId) ?? 0,
      lastChasedOn: c.lastChasedOn,
      daysSinceLastChase: c.daysSinceLastChase,
      contact: contacts.get(c.invoiceId) ?? null,
    })
  }
  return groupOverdue(rows)
}
