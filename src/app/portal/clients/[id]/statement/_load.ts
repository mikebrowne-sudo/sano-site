// Everything the "Send statement" form needs for one client. Shared by the
// statement page and the Accounts to-do task page (which sends a statement
// in place), so both draft the same email to the same people.

import type { SupabaseClient } from '@supabase/supabase-js'
import { loadOutstandingStatementLines } from '@/lib/statement-data'
import { buildStatementEmail, statementTotal, type StatementLine } from '@/lib/statements'
import { resolveGreeting } from '@/lib/email-greeting'

export interface PastStatement { statement_number: string; sent_at: string; total: number; share_token: string }

export interface StatementFormProps {
  clientId: string
  lines: StatementLine[]
  defaultTo: string
  defaultAlsoTo: string
  greeting: string
  defaultSubject: string
  defaultMessage: string
  autopayStatus: string
  past: PastStatement[]
}

/** The client's name and the form's inputs; null if there's no such client. */
/**
 * Greet a person, never the business ("Hi Kauri,"). Candidates: the primary
 * contact, then the client name (often the person, even on company accounts).
 * Anything that is the business name, or a short form of it ("Kauri Cafe" for
 * "Kauri Cafe Ltd", "Barfoot & Thompson" for a branch), is skipped.
 */
export function statementGreeting(
  contactName: string | null | undefined, clientName: string | null | undefined, companyName: string | null | undefined,
): string {
  const business = (companyName ?? '').trim().toLowerCase()
  const isBusiness = (n: string | null | undefined) => {
    const v = (n ?? '').trim().toLowerCase()
    return !!v && !!business && (v === business || business.startsWith(`${v} `) || v.startsWith(`${business} `))
  }
  return resolveGreeting([contactName, clientName].filter((n) => !isBusiness(n)), null)
}

export async function loadStatementFormProps(
  supabase: SupabaseClient, clientId: string,
): Promise<{ clientName: string; props: StatementFormProps } | null> {
  const { data: client } = await supabase
    .from('clients')
    .select('id, name, email, accounts_email, invoice_cc_emails, autopay_status, company_name')
    .eq('id', clientId)
    .maybeSingle()
  if (!client) return null

  const [lines, { data: contacts }, { data: past }] = await Promise.all([
    loadOutstandingStatementLines(supabase, clientId),
    // Some clients have several primary contacts — take the first, not none.
    supabase.from('contacts').select('full_name').eq('client_id', clientId).eq('contact_type', 'primary').order('created_at', { ascending: true }).limit(1),
    supabase.from('statements').select('statement_number, sent_at, total, share_token').eq('client_id', clientId).not('sent_at', 'is', null).order('sent_at', { ascending: false }).limit(5),
  ])

  const greeting = statementGreeting(contacts?.[0]?.full_name as string | null | undefined, client.name as string | null, client.company_name as string | null)
  const autopayActive = client.autopay_status === 'active'
  const draft = buildStatementEmail({ greeting, total: statementTotal(lines), count: lines.length, autopayActive })

  return {
    clientName: client.name as string,
    props: {
      clientId,
      lines,
      defaultTo: ((client.accounts_email || client.email) as string | null)?.trim() ?? '',
      defaultAlsoTo: ((client.invoice_cc_emails as string[] | null) ?? []).join(', '),
      greeting,
      defaultSubject: draft.subject,
      defaultMessage: draft.message,
      autopayStatus: (client.autopay_status as string | null) ?? 'none',
      past: (past ?? []) as PastStatement[],
    },
  }
}
