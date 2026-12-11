// Overdue invoices that can be chased, with everything the bulk "Send
// reminders" needs per invoice: who it goes to, the greeting, the balance and
// where it sits on the 3 / 10 / 21-day schedule (held back until 7 days after
// its last reminder, statement or text — lib/recent-chase). One source for the Alerts
// list AND the send action (which re-loads, so nothing stale is trusted).
//
// Recipient + greeting follow the single-invoice reminder exactly:
//   to       = invoice accounts email → client accounts email → invoice contact → client email
//   greeting = linked contact → invoice contact → accounts contact → primary
//              contact → the client when it's a person → "Hi there," (lib/email-greeting)

import type { SupabaseClient } from '@supabase/supabase-js'
import { invoiceBalanceDue, loadAllocatedByInvoice, type InvoiceAmountFields } from './invoice-balance'
import { daysOverdue, reminderStatus, nextReminderStage, type ReminderStage, type ReminderStatus } from './invoice-reminders'
import { customerGreeting, loadPrimaryContactNames } from './email-greeting'
import { clientCardSetting, invoiceOffersCard } from './card-payments'
import { canTakeRealPayments } from './stripe'
import { daysSinceChase, lastChaseByInvoice, loadChases, nzDateOf } from './recent-chase'

export interface ReminderCandidate {
  invoiceId: string
  invoiceNumber: string
  clientName: string
  to: string
  /** The client's "Also send invoices to" list. */
  cc: string[]
  greeting: string
  amountDue: number
  dueDate: string | null
  daysOverdue: number
  sentCount: number
  /** NZ date of the last reminder email, statement or text for this invoice; null = never chased. */
  lastChasedOn: string | null
  /** Whole days since then (null = never) — under 7 holds the next reminder back. */
  daysSinceLastChase: number | null
  /** Stage the next reminder would be. */
  stage: ReminderStage
  status: ReminderStatus
  cardAvailable: boolean
  clientReference: string | null
  shareToken: string
}

type Row = InvoiceAmountFields & {
  id: string
  invoice_number: string
  client_id: string | null
  due_date: string | null
  share_token: string
  client_reference: string | null
  payment_type: string | null
  allow_card_payment: boolean | null
  contact_id: string | null
  contact_name: string | null
  contact_email: string | null
  accounts_contact_name: string | null
  accounts_email: string | null
  clients: { name: string | null; company_name: string | null; client_type: string | null; email: string | null; accounts_email: string | null; allow_card_payment: boolean | null; invoice_cc_emails: string[] | null } | null
}

export async function loadReminderCandidates(
  supabase: SupabaseClient,
  today: string,
  onlyIds?: string[],
  /** Real invoices only by default — test invoices never appear in (or get sent by) bulk reminders. */
  scope: 'live' | 'test' = 'live',
): Promise<ReminderCandidate[]> {
  let q = supabase
    .from('invoices')
    .select(`
      id, invoice_number, client_id, due_date, share_token, client_reference, payment_type, allow_card_payment,
      base_price, discount, gst_included, invoice_items ( price ),
      contact_id, contact_name, contact_email, accounts_contact_name, accounts_email,
      clients ( name, company_name, client_type, email, accounts_email, allow_card_payment, invoice_cc_emails )
    `)
    .is('deleted_at', null)
    .eq('is_test', scope === 'test')
    .eq('status', 'sent')
    .lt('due_date', today)
    .order('due_date', { ascending: true })
  if (onlyIds) q = q.in('id', onlyIds.length ? onlyIds : ['00000000-0000-0000-0000-000000000000'])
  const { data } = await q
  const rows = (data ?? []) as unknown as Row[]
  if (rows.length === 0) return []

  const ids = rows.map((r) => r.id)
  const contactIds = Array.from(new Set(rows.map((r) => r.contact_id).filter((x): x is string => !!x)))
  const [allocated, chases, { data: contacts }, primaryNames] = await Promise.all([
    loadAllocatedByInvoice(supabase, ids),
    loadChases(supabase, ids),
    contactIds.length
      ? supabase.from('contacts').select('id, full_name').in('id', contactIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
    loadPrimaryContactNames(supabase, rows.map((r) => r.client_id)),
  ])
  // Being collected by direct debit right now: don't chase it. Read on its own
  // and ignored if the autopay columns aren't there yet (hand-run migration).
  const { data: debiting, error: debitErr } = await supabase.from('invoices').select('id').in('id', ids).eq('autopay_status', 'processing')
  const beingDebited = new Set(debitErr ? [] : ((debiting ?? []) as { id: string }[]).map((r) => r.id))

  const sent = new Map<string, number>()
  for (const c of chases) if (c.kind === 'reminder') sent.set(c.invoiceId, (sent.get(c.invoiceId) ?? 0) + 1)
  const lastChase = lastChaseByInvoice(chases)
  const contactName = new Map(((contacts ?? []) as { id: string; full_name: string | null }[]).map((c) => [c.id, c.full_name]))
  const liveCard = canTakeRealPayments()

  const out: ReminderCandidate[] = []
  for (const r of rows) {
    if (beingDebited.has(r.id)) continue
    const amountDue = invoiceBalanceDue(r, allocated.get(r.id) ?? 0)
    if (amountDue <= 0) continue
    const client = Array.isArray(r.clients) ? (r.clients[0] ?? null) : r.clients
    const days = Math.max(0, daysOverdue(r.due_date, today))
    const count = sent.get(r.id) ?? 0
    const last = lastChase.get(r.id) ?? null
    const since = last ? daysSinceChase(last.at, today) : null
    out.push({
      invoiceId: r.id,
      invoiceNumber: r.invoice_number,
      clientName: client?.name ?? '—',
      to: (r.accounts_email || client?.accounts_email || r.contact_email || client?.email || '').trim(),
      cc: client?.invoice_cc_emails ?? [],
      greeting: customerGreeting(
        [r.contact_id ? contactName.get(r.contact_id) : null, r.contact_name, r.accounts_contact_name, r.client_id ? primaryNames.get(r.client_id) : null],
        client,
      ),
      amountDue,
      dueDate: r.due_date,
      daysOverdue: days,
      sentCount: count,
      lastChasedOn: last ? nzDateOf(last.at) : null,
      daysSinceLastChase: since,
      stage: nextReminderStage(count),
      status: reminderStatus(days, count, since),
      cardAvailable: liveCard && invoiceOffersCard({ ...r, client_allow_card_payment: clientCardSetting(client) }),
      clientReference: r.client_reference,
      shareToken: r.share_token,
    })
  }
  return out
}
