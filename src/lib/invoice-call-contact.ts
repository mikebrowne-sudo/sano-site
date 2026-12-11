// Who to ring about an invoice.
//
// The person who booked the work (e.g. a Barfoot & Thompson property manager)
// is recorded on the job and the quote. Invoices created from a job do NOT
// copy them across, and that's deliberate: invoice.contact_email is part of
// the send / reminder "To" fallback (accounts email → contact email → client
// email), so copying it would redirect a branch's invoices away from its
// accounts inbox to one property manager.
//
// So this resolves a DISPLAY-ONLY contact instead: the invoice's own contact
// first, then the job's contact, then the quote's. Nothing here is written to
// the invoice.

import type { SupabaseClient } from '@supabase/supabase-js'

export type CallContactSource = 'invoice' | 'job' | 'quote'

export interface CallContact {
  name: string | null
  phone: string | null
  email: string | null
  /** Where the contact came from, so the UI can say "from the job". */
  source: CallContactSource
}

export interface CallContactCandidate {
  name?: string | null
  phone?: string | null
  email?: string | null
  source: CallContactSource
}

const clean = (s?: string | null): string | null => {
  const t = (s ?? '').trim()
  return t ? t : null
}

const sameName = (a: string | null, b: string | null) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase()

/**
 * The first candidate with a name or phone wins. A later candidate for the
 * SAME person (same name, or no name) can fill in a missing phone / email —
 * e.g. the invoice has "Monique Baker" with no number, the job's contact
 * record has her mobile. A different person's details are never mixed in.
 */
export function pickCallContact(
  candidates: Array<CallContactCandidate | null | undefined>,
): CallContact | null {
  const list = candidates.filter((c): c is CallContactCandidate => !!c)
  const idx = list.findIndex((c) => clean(c.name) || clean(c.phone))
  if (idx === -1) return null

  const first = list[idx]
  const out: CallContact = {
    name: clean(first.name),
    phone: clean(first.phone),
    email: clean(first.email),
    source: first.source,
  }
  for (const c of list.slice(idx + 1)) {
    if (out.phone && out.email) break
    const n = clean(c.name)
    // A named candidate must be the same person (a nameless first pick never
    // borrows from a named one).
    if (n && !sameName(n, out.name)) continue
    out.phone = out.phone ?? clean(c.phone)
    out.email = out.email ?? clean(c.email)
  }
  return out
}

/** `tel:` href for a typed-in phone number, or null when it has no digits. */
export function telHref(phone: string | null | undefined): string | null {
  const digits = (phone ?? '').replace(/[^\d+]/g, '')
  return /\d/.test(digits) ? `tel:${digits}` : null
}

/** "Monique Baker · 027 555 0303" — for one-line list cells. */
export function callContactLabel(c: CallContact | null | undefined): string | null {
  if (!c) return null
  const parts = [c.name, c.phone].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

export interface InvoiceContactRow {
  id: string
  job_id?: string | null
  quote_id?: string | null
  contact_name?: string | null
  contact_phone?: string | null
  contact_email?: string | null
}

type ContactRec = { id: string; full_name: string | null; phone: string | null; email: string | null }
type QuoteRec = { id: string; contact_id: string | null; contact_name: string | null; contact_phone: string | null; contact_email: string | null }

/**
 * Call contact per invoice id, for a page of invoices. Three small side
 * queries (jobs → contacts, quotes), whatever the page size.
 */
export async function loadCallContacts(
  supabase: SupabaseClient,
  invoices: InvoiceContactRow[],
): Promise<Map<string, CallContact>> {
  const out = new Map<string, CallContact>()
  if (invoices.length === 0) return out

  const uniq = (xs: Array<string | null | undefined>) =>
    Array.from(new Set(xs.filter((x): x is string => !!x)))
  const jobIds = uniq(invoices.map((i) => i.job_id))
  const quoteIds = uniq(invoices.map((i) => i.quote_id))

  const [{ data: jobRows }, { data: quoteRows }] = await Promise.all([
    jobIds.length
      ? supabase.from('jobs').select('id, contact_id').in('id', jobIds)
      : Promise.resolve({ data: [] as Array<{ id: string; contact_id: string | null }> }),
    quoteIds.length
      ? supabase.from('quotes').select('id, contact_id, contact_name, contact_phone, contact_email').in('id', quoteIds)
      : Promise.resolve({ data: [] as QuoteRec[] }),
  ])

  const jobContactId = new Map<string, string>()
  for (const j of (jobRows ?? []) as Array<{ id: string; contact_id: string | null }>) {
    if (j.contact_id) jobContactId.set(j.id, j.contact_id)
  }
  const quoteById = new Map<string, QuoteRec>()
  for (const q of (quoteRows ?? []) as QuoteRec[]) quoteById.set(q.id, q)

  const contactIds = uniq([
    ...Array.from(jobContactId.values()),
    ...Array.from(quoteById.values()).map((q) => q.contact_id),
  ])
  const { data: contactRows } = contactIds.length
    ? await supabase.from('contacts').select('id, full_name, phone, email').in('id', contactIds)
    : { data: [] as ContactRec[] }
  const contactById = new Map<string, ContactRec>()
  for (const c of (contactRows ?? []) as ContactRec[]) contactById.set(c.id, c)

  const fromContact = (id: string | null | undefined, source: CallContactSource): CallContactCandidate | null => {
    const c = id ? contactById.get(id) : undefined
    return c ? { name: c.full_name, phone: c.phone, email: c.email, source } : null
  }

  for (const inv of invoices) {
    const q = inv.quote_id ? quoteById.get(inv.quote_id) : undefined
    const picked = pickCallContact([
      { name: inv.contact_name, phone: inv.contact_phone, email: inv.contact_email, source: 'invoice' },
      fromContact(inv.job_id ? jobContactId.get(inv.job_id) : null, 'job'),
      q ? { name: q.contact_name, phone: q.contact_phone, email: q.contact_email, source: 'quote' } : null,
      fromContact(q?.contact_id, 'quote'),
    ])
    if (picked) out.set(inv.id, picked)
  }
  return out
}
