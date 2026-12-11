// Every live draft invoice whose work date has passed — keyed by invoice, so
// custom and recurring-contract drafts count too (the job-based unbilled rule
// only saw drafts linked to a job). A draft for future work isn't due yet.

import type { SupabaseClient } from '@supabase/supabase-js'
import { invoiceTotalInclGst, type InvoiceAmountFields } from '../invoice-balance'
import { daysBetween } from '../unbilled-jobs'
import type { DraftInvoice } from './types'

type DraftRow = InvoiceAmountFields & {
  id: string
  invoice_number: string | null
  created_at: string
  job_id: string | null
  recurring_job_id: string | null
  service_address: string | null
  scheduled_clean_date: string | null
  clients: { name: string | null } | Array<{ name: string | null }> | null
}

type JobRow = { id: string; job_number: string | null; scheduled_date: string | null; invoice_id: string | null }

export interface DraftInputRow {
  id: string
  invoiceNumber: string | null
  createdAt: string
  scheduledCleanDate: string | null
  address: string | null
  clientName: string | null
  recurring: boolean
  total: number
  job: { id: string; jobNumber: string | null; scheduledDate: string | null } | null
}

/** Pure: which drafts are due, and their work date. */
export function toDraftTasks(rows: DraftInputRow[], today: string): DraftInvoice[] {
  const out: DraftInvoice[] = []
  for (const r of rows) {
    const workDate = (r.job?.scheduledDate ?? r.scheduledCleanDate ?? r.createdAt).slice(0, 10)
    if (workDate >= today) continue
    out.push({
      invoiceId: r.id,
      invoiceNumber: r.invoiceNumber ?? '—',
      clientName: r.clientName ?? 'No client',
      address: r.address,
      total: r.total,
      workDate,
      daysPast: daysBetween(workDate, today),
      jobId: r.job?.id ?? null,
      jobNumber: r.job?.jobNumber ?? null,
      recurring: r.recurring,
    })
  }
  return out
}

export async function loadDraftInvoices(supabase: SupabaseClient, today: string, scope: 'live' | 'test' = 'live'): Promise<DraftInvoice[]> {
  const { data, error } = await supabase.from('invoices')
    .select('id, invoice_number, created_at, job_id, recurring_job_id, service_address, scheduled_clean_date, base_price, discount, gst_included, invoice_items ( price ), clients ( name )')
    .is('deleted_at', null).eq('is_test', scope === 'test').eq('status', 'draft')
  if (error) throw new Error(`Draft invoices: ${error.message}`)
  const drafts = (data ?? []) as unknown as DraftRow[]
  if (drafts.length === 0) return []

  // The job each draft bills: a job pointing at it (jobs.invoice_id), else the
  // job it points at (invoices.job_id). Drafts are few, so two small queries.
  const ids = drafts.map((d) => d.id)
  const jobIds = drafts.map((d) => d.job_id).filter((x): x is string => !!x)
  const [byInvoice, byId] = await Promise.all([
    supabase.from('jobs').select('id, job_number, scheduled_date, invoice_id').in('invoice_id', ids),
    jobIds.length
      ? supabase.from('jobs').select('id, job_number, scheduled_date, invoice_id').in('id', jobIds)
      : Promise.resolve({ data: [] as JobRow[], error: null }),
  ])
  if (byInvoice.error) throw new Error(`Draft invoices (jobs): ${byInvoice.error.message}`)
  if (byId.error) throw new Error(`Draft invoices (jobs): ${byId.error.message}`)
  const jobForInvoice = new Map(((byInvoice.data ?? []) as JobRow[]).map((j) => [j.invoice_id as string, j]))
  const jobById = new Map(((byId.data ?? []) as JobRow[]).map((j) => [j.id, j]))

  return toDraftTasks(drafts.map((d) => {
    const job = jobForInvoice.get(d.id) ?? (d.job_id ? jobById.get(d.job_id) : undefined) ?? null
    const client = Array.isArray(d.clients) ? d.clients[0] ?? null : d.clients
    return {
      id: d.id,
      invoiceNumber: d.invoice_number,
      createdAt: d.created_at,
      scheduledCleanDate: d.scheduled_clean_date,
      address: d.service_address,
      clientName: client?.name ?? null,
      recurring: !!d.recurring_job_id,
      total: invoiceTotalInclGst(d),
      job: job ? { id: job.id, jobNumber: job.job_number, scheduledDate: job.scheduled_date } : null,
    }
  }), today)
}
