// Data for sending a payment reminder straight from an Accounts to-do task,
// so Carol doesn't have to open the invoice page to chase.
//
// Same inputs as the reminder panel on the invoice page
// (portal/invoices/[id]/page.tsx): the same greeting, recipient order,
// balance due, card availability and reminder history — built from the same
// shared helpers. If that page's rules change, change them here too.

import type { SupabaseClient } from '@supabase/supabase-js'
import { customerGreeting, loadPrimaryContactNames } from '@/lib/email-greeting'
import { daysSinceChase, loadChases } from '@/lib/recent-chase'
import { invoiceBalanceDue, loadAllocatedByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'
import { clientCardSetting, invoiceOffersCard } from '@/lib/card-payments'
import { canTakeRealPayments } from '@/lib/stripe'
import { daysOverdue } from '@/lib/invoice-reminders'
import type { ReminderHistoryRow } from '@/app/portal/invoices/[id]/_components/SendReminderPanel'

export interface ReminderPanelProps {
  invoiceId: string
  invoiceNumber: string
  greeting: string
  defaultTo: string
  primaryContactEmail: string
  clientCcEmails: string[]
  amountDue: number
  dueDate: string | null
  daysOverdue: number
  cardAvailable: boolean
  clientReference: string | null
  history: ReminderHistoryRow[]
  daysSinceLastChase: number | null
  shareUrl: string
}

type InvoiceRow = InvoiceAmountFields & {
  id: string; invoice_number: string; client_id: string | null; status: string | null; deleted_at: string | null
  share_token: string | null; due_date: string | null; payment_type: string | null; allow_card_payment: boolean | null
  contact_id: string | null; contact_name: string | null; contact_email: string | null
  accounts_contact_name: string | null; accounts_email: string | null; client_reference: string | null
  clients: unknown
}

/** Reminder panel inputs for one overdue invoice; null if it can't be chased (not sent, archived, nothing owing). */
export async function loadReminderPanelProps(supabase: SupabaseClient, invoiceId: string, today: string): Promise<ReminderPanelProps | null> {
  const { data } = await supabase.from('invoices')
    .select(`id, invoice_number, client_id, status, deleted_at, share_token, due_date,
      base_price, discount, gst_included, payment_type, allow_card_payment,
      contact_id, contact_name, contact_email, accounts_contact_name, accounts_email, client_reference,
      clients ( name, allow_card_payment )`)
    .eq('id', invoiceId).maybeSingle()
  const inv = data as unknown as InvoiceRow | null
  if (!inv || inv.status !== 'sent' || inv.deleted_at) return null

  const [clientRes, itemsRes, remRes, allocated, contactRes, primaryNames, chases] = await Promise.all([
    inv.client_id
      ? supabase.from('clients').select('name, company_name, client_type, email, accounts_email, invoice_cc_emails').eq('id', inv.client_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('invoice_items').select('price').eq('invoice_id', invoiceId),
    supabase.from('invoice_reminders').select('stage, sent_at, to_email').eq('invoice_id', invoiceId).order('sent_at'),
    loadAllocatedByInvoice(supabase, [invoiceId]),
    inv.contact_id
      ? supabase.from('contacts').select('full_name').eq('id', inv.contact_id).maybeSingle()
      : Promise.resolve({ data: null }),
    loadPrimaryContactNames(supabase, [inv.client_id]),
    loadChases(supabase, [invoiceId]),
  ])
  const client = clientRes.data as { name: string | null; company_name: string | null; client_type: string | null; email: string | null; accounts_email: string | null; invoice_cc_emails: string[] | null } | null
  const contactName = (contactRes.data as { full_name?: string | null } | null)?.full_name ?? null

  const amountDue = invoiceBalanceDue({ ...inv, invoice_items: (itemsRes.data ?? []) as Array<{ price: number | null }> }, allocated.get(invoiceId) ?? 0)
  if (amountDue <= 0) return null

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  return {
    invoiceId,
    invoiceNumber: inv.invoice_number,
    greeting: customerGreeting([contactName, inv.contact_name, inv.accounts_contact_name, inv.client_id ? primaryNames.get(inv.client_id) : null], client),
    defaultTo: inv.accounts_email || client?.accounts_email || inv.contact_email || client?.email || '',
    primaryContactEmail: inv.contact_email ?? '',
    clientCcEmails: client?.invoice_cc_emails ?? [],
    amountDue,
    dueDate: inv.due_date,
    daysOverdue: Math.max(0, daysOverdue(inv.due_date, today)),
    cardAvailable: canTakeRealPayments() && invoiceOffersCard({ ...inv, client_allow_card_payment: clientCardSetting(inv.clients) }),
    clientReference: inv.client_reference,
    history: (remRes.data ?? []) as ReminderHistoryRow[],
    daysSinceLastChase: chases[0] ? daysSinceChase(chases[0].at, today) : null,
    shareUrl: `${siteUrl}/share/invoice/${inv.share_token}`,
  }
}
