// Unbilled work — jobs dated before today that haven't produced a SENT invoice.
//
// Why this exists: JOB-0316 (B&T Ellerslie, $350, done 23 Aug 2026) sat as
// "Ready to invoice" for almost four months, because nothing pushed it at
// anyone — it only showed on screens nobody happened to open. This is the
// single rule behind the dashboard to-do, the Alerts "Unbilled work" list and
// the daily email, so all three always agree.
//
// Stages:
//   not_done      — the date has passed but it was never marked done
//                   (it may not have happened, or nobody tapped "Mark complete")
//   not_invoiced  — done, but there's no live invoice
//   invoice_draft — an invoice exists but it's still a draft (never sent)
//   check_archived — its only invoice was ARCHIVED. Usually a duplicate job
//                   whose clean was billed on another invoice — so the action
//                   is "check first", never "create an invoice" (that risks
//                   double-billing the client).
//
// NOT flagged:
//   - no-charge jobs (payment_status 'not_required' — the job page's
//     "No charge" button: family cleans, free re-cleans, tests)
//   - archived / test jobs
//   - jobs whose live invoice is sent or paid
//   - recurring-contract jobs until RECURRING_GRACE_DAYS have passed: they're
//     billed on the weekly / monthly period invoice, which links them when
//     it's raised, so they'd false-alarm in between.

import type { SupabaseClient } from '@supabase/supabase-js'
import { nzToday } from './nz-date'

export type UnbilledStage = 'not_done' | 'not_invoiced' | 'invoice_draft' | 'check_archived'

/** Recurring jobs get this long for their period invoice to pick them up. */
export const RECURRING_GRACE_DAYS = 35

/**
 * The daily email only lists jobs at least this many days past. Jobs are
 * normally invoiced ~2 days after the clean (80% within 6), so listing
 * yesterday's jobs every morning would be noise that gets ignored. The
 * dashboard and Alerts still show them from day 1.
 */
export const EMAIL_MIN_DAYS = 3

export const STAGE_LABELS: Record<UnbilledStage, string> = {
  not_done: 'Not marked done',
  not_invoiced: 'Done — no invoice',
  invoice_draft: 'Invoice not sent',
  check_archived: 'Check first — invoice archived',
}

export const STAGE_NEXT_STEP: Record<UnbilledStage, string> = {
  not_done: 'Confirm it happened, then mark done',
  not_invoiced: 'Create the invoice',
  invoice_draft: 'Send the draft invoice',
  check_archived: 'Check whether another invoice already covers it',
}

export interface UnbilledJobInput {
  scheduled_date: string | null
  status: string | null
  completed_at?: string | null
  payment_status: string | null
  recurring_job_id: string | null
  /** The invoice the job points at (jobs.invoice_id), or null. */
  invoice: { status: string | null; deleted_at: string | null } | null
}

/** Whole days from `fromYmd` to `toYmd` (both YYYY-MM-DD). */
export function daysBetween(fromYmd: string, toYmd: string): number {
  const a = Date.parse(`${fromYmd.slice(0, 10)}T00:00:00Z`)
  const b = Date.parse(`${toYmd.slice(0, 10)}T00:00:00Z`)
  return Math.round((b - a) / 86_400_000)
}

export function classifyUnbilledJob(j: UnbilledJobInput, today: string): UnbilledStage | null {
  const date = j.scheduled_date?.slice(0, 10)
  if (!date || date >= today) return null
  if (j.payment_status === 'not_required') return null
  if (j.recurring_job_id && daysBetween(date, today) < RECURRING_GRACE_DAYS) return null

  if (j.invoice?.deleted_at) return 'check_archived'
  if (j.invoice) return j.invoice.status === 'draft' ? 'invoice_draft' : null

  const done = j.status === 'completed' || j.status === 'invoiced' || !!j.completed_at
  return done ? 'not_invoiced' : 'not_done'
}

export interface UnbilledJob {
  id: string
  jobNumber: string
  clientName: string
  address: string | null
  scheduledDate: string
  daysPast: number
  stage: UnbilledStage
  jobPrice: number | null
  invoiceId: string | null
  invoiceNumber: string | null
  recurring: boolean
}

const STAGE_ORDER: Record<UnbilledStage, number> = { not_invoiced: 0, invoice_draft: 1, not_done: 2, check_archived: 3 }

/** Money-first ordering: done-not-invoiced, unsent drafts, not-done, then check-first; oldest first within each. */
export function sortUnbilled(list: UnbilledJob[]): UnbilledJob[] {
  return [...list].sort((a, b) =>
    STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage] || a.scheduledDate.localeCompare(b.scheduledDate))
}

export function summariseUnbilled(list: UnbilledJob[]) {
  const byStage: Record<UnbilledStage, number> = { not_done: 0, not_invoiced: 0, invoice_draft: 0, check_archived: 0 }
  let knownValue = 0
  let missingPrice = 0
  for (const j of list) {
    byStage[j.stage] += 1
    if (j.jobPrice != null) knownValue += j.jobPrice
    else missingPrice += 1
  }
  return { total: list.length, byStage, knownValue: Math.round(knownValue * 100) / 100, missingPrice }
}

type Row = {
  id: string
  job_number: string | null
  status: string | null
  payment_status: string | null
  scheduled_date: string | null
  completed_at: string | null
  job_price: number | string | null
  address: string | null
  recurring_job_id: string | null
  invoice_id: string | null
  clients: { name: string | null; company_name: string | null } | Array<{ name: string | null; company_name: string | null }> | null
  invoice: { invoice_number: string | null; status: string | null; deleted_at: string | null }
    | Array<{ invoice_number: string | null; status: string | null; deleted_at: string | null }> | null
}

const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

const SELECT = `
  id, job_number, status, payment_status, scheduled_date, completed_at, job_price,
  address, recurring_job_id, invoice_id,
  clients ( name, company_name ),
  invoice:invoices!invoice_id ( invoice_number, status, deleted_at )
`

/**
 * Every unbilled past job. Two bounded queries rather than scanning all
 * history: jobs with no invoice, plus jobs pointing at a draft or archived
 * invoice (a short list).
 */
export async function loadUnbilledJobs(
  supabase: SupabaseClient,
  today: string = nzToday(),
  /** 'test' = only is_test jobs (the app always uses 'live'). */
  scope: 'live' | 'test' = 'live',
): Promise<UnbilledJob[]> {
  const isTest = scope === 'test'
  const [noInvoice, flaggedInvoices] = await Promise.all([
    supabase.from('jobs').select(SELECT)
      .is('deleted_at', null).eq('is_test', isTest)
      .lt('scheduled_date', today)
      .is('invoice_id', null),
    supabase.from('invoices').select('id')
      .or('status.eq.draft,deleted_at.not.is.null'),
  ])
  if (noInvoice.error) throw new Error(`Unbilled jobs: ${noInvoice.error.message}`)
  if (flaggedInvoices.error) throw new Error(`Unbilled jobs (invoices): ${flaggedInvoices.error.message}`)

  const flaggedIds = ((flaggedInvoices.data ?? []) as Array<{ id: string }>).map((r) => r.id)
  let linked: Row[] = []
  if (flaggedIds.length > 0) {
    const res = await supabase.from('jobs').select(SELECT)
      .is('deleted_at', null).eq('is_test', isTest)
      .lt('scheduled_date', today)
      .in('invoice_id', flaggedIds)
    if (res.error) throw new Error(`Unbilled jobs (linked): ${res.error.message}`)
    linked = (res.data ?? []) as unknown as Row[]
  }

  const out: UnbilledJob[] = []
  for (const r of [...((noInvoice.data ?? []) as unknown as Row[]), ...linked]) {
    const inv = one(r.invoice)
    const stage = classifyUnbilledJob({
      scheduled_date: r.scheduled_date,
      status: r.status,
      completed_at: r.completed_at,
      payment_status: r.payment_status,
      recurring_job_id: r.recurring_job_id,
      invoice: r.invoice_id && inv ? { status: inv.status, deleted_at: inv.deleted_at } : null,
    }, today)
    if (!stage || !r.scheduled_date) continue
    const client = one(r.clients)
    out.push({
      id: r.id,
      jobNumber: r.job_number ?? '—',
      // client.name is the specific one ("Barfoot & Thompson - Takapuna").
      clientName: client?.name ?? client?.company_name ?? 'No client',
      address: r.address,
      scheduledDate: r.scheduled_date.slice(0, 10),
      daysPast: daysBetween(r.scheduled_date, today),
      stage,
      jobPrice: r.job_price == null ? null : Number(r.job_price),
      invoiceId: stage === 'invoice_draft' ? r.invoice_id : null,
      invoiceNumber: stage === 'invoice_draft' ? (inv?.invoice_number ?? null) : null,
      recurring: !!r.recurring_job_id,
    })
  }
  return sortUnbilled(out)
}
