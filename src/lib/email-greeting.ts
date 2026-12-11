// Greeting resolver for customer-facing quote / invoice emails.
//
// Goal: greet the actual contact PERSON ("Hi Jamie,"), never the
// company / account / branch ("Hi Barfoot,", "Hi Wendell,"). When no
// person-like name is available we fall back to a safe "Hi there,".
//
// Deliberately conservative: if a candidate name looks like a company or
// branch (contains "&", a " - " branch split, a company keyword, or it
// just equals the account name) we skip it rather than risk a bad
// greeting. A skipped candidate falls through to the next, then to the
// fallback. Recipient routing is unaffected — this only picks the name.

import type { SupabaseClient } from '@supabase/supabase-js'

const FALLBACK = 'Hi there,'

// Initials and titles aren't a first name ("M Gunton", "J. Smith", "Mrs
// Lee") — skip to the next candidate rather than say "Hi M,".
const NOT_A_FIRST_NAME = /^(?:[a-z]|mr|mrs|ms|miss|dr)\.?$/i

// Words that mark a name as a company / branch / agency rather than a
// person. Word-boundary matched so real names like "Holly" or "Grouper"
// don't trip "holdings" / "group".
const COMPANY_HINTS = /\b(property|properties|barfoot|thompson|ray\s*white|harcourt|wendell|limited|ltd|management|realty|real\s*estate|rentals?|body\s*corporate|enterprises|group|holdings|company|scouts|trust)\b/i

/** Does this string look like a real person's name (worth greeting)? */
export function isPersonName(name?: string | null, accountName?: string | null): boolean {
  const n = (name ?? '').trim()
  if (!n) return false
  if (accountName && n.toLowerCase() === accountName.trim().toLowerCase()) return false
  if (n.includes('&')) return false
  if (/\s[-–—]\s/.test(n)) return false // "Company - Branch"
  if (COMPANY_HINTS.test(n)) return false
  return true
}

/** The first name to greet, or null if the candidate isn't person-like. */
export function greetingFirstName(name?: string | null, accountName?: string | null): string | null {
  if (!isPersonName(name, accountName)) return null
  const first = (name as string).trim().split(/\s+/)[0]
  if (NOT_A_FIRST_NAME.test(first)) return null
  // "bella" → "Bella"; a name typed with any capitals is left as typed.
  return first === first.toLowerCase() ? first.charAt(0).toUpperCase() + first.slice(1) : first
}

/**
 * Resolve the email greeting line from an ordered list of candidate
 * names (best first). Returns "Hi <FirstName>," for the first person-like
 * candidate, otherwise "Hi there,". `accountName` is the client/account
 * name, used to reject candidates that merely echo it.
 */
export function resolveGreeting(
  candidates: Array<string | null | undefined>,
  accountName?: string | null,
): string {
  for (const c of candidates) {
    const first = greetingFirstName(c, accountName)
    if (first) return `Hi ${first},`
  }
  return FALLBACK
}

export interface GreetingClient {
  name?: string | null
  company_name?: string | null
  client_type?: string | null
}

/**
 * The greeting for a customer email (invoice, reminder, statement, quote).
 *
 * Tries the contact names in order (best first — the document's own
 * contact, then the client's primary contact), then the client's own name,
 * which for residential clients IS the person. Never greets the business:
 * the company name, or a short / branch form of it ("Kauri Cafe" for
 * "Kauri Cafe Ltd"), is skipped, as is a company account's own name when it
 * has no separate company name. Falls back to "Hi there,".
 */
export function customerGreeting(
  contactNames: Array<string | null | undefined>,
  client: GreetingClient | null | undefined,
): string {
  const clientName = (client?.name ?? '').trim()
  const business = ((client?.company_name ?? '').trim() || (client?.client_type === 'company' ? clientName : '')).toLowerCase()
  const isBusiness = (n: string | null | undefined) => {
    const v = (n ?? '').trim().toLowerCase()
    return !!v && !!business && (v === business || business.startsWith(`${v} `) || v.startsWith(`${business} `))
  }
  return resolveGreeting([...contactNames, clientName].filter((n) => !isBusiness(n)), null)
}

/** Each client's primary contact name (the earliest, if there are several). */
export async function loadPrimaryContactNames(
  supabase: SupabaseClient, clientIds: Array<string | null | undefined>,
): Promise<Map<string, string>> {
  const ids = Array.from(new Set(clientIds.filter((id): id is string => !!id)))
  const out = new Map<string, string>()
  if (!ids.length) return out
  const { data } = await supabase
    .from('contacts')
    .select('client_id, full_name')
    .in('client_id', ids)
    .eq('contact_type', 'primary')
    .order('created_at', { ascending: true })
  for (const c of (data ?? []) as Array<{ client_id: string; full_name: string | null }>) {
    if (c.full_name?.trim() && !out.has(c.client_id)) out.set(c.client_id, c.full_name)
  }
  return out
}
