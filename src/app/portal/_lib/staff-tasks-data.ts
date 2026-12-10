// Loads the live counts behind the staff action-centre checklist.
// Cheap count queries + one pay-approval reconciliation (completed-job
// workers that don't yet have a non-void payable).

import { nzToday } from '@/lib/nz-date'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { StaffTaskCounts } from '@/lib/staff-tasks'
import { loadUnbilledJobs } from '@/lib/unbilled-jobs'

export async function loadStaffTaskCounts(supabase: SupabaseClient): Promise<StaffTaskCounts> {
  const today = nzToday()

  const [draftInv, sentInv, unassigned, jwRes, ciRes, unbilled] = await Promise.all([
    supabase.from('invoices').select('*', { count: 'exact', head: true }).is('deleted_at', null).eq('is_test', false).eq('status', 'draft'),
    supabase.from('invoices').select('id, due_date').is('deleted_at', null).eq('is_test', false).eq('status', 'sent'),
    supabase.from('jobs').select('*', { count: 'exact', head: true }).is('deleted_at', null).eq('is_test', false).is('contractor_id', null).neq('status', 'completed').neq('status', 'invoiced'),
    supabase.from('job_workers').select('job_id, contractor_id, jobs!inner ( status, deleted_at )'),
    // Job-level payables only — an approved extra doesn't approve the clean.
    supabase.from('contractor_invoices').select('job_id, contractor_id').is('job_item_id', null).neq('status', 'void'),
    // Fail soft: a broken unbilled query must not take the dashboard down.
    loadUnbilledJobs(supabase, today).catch(() => []),
  ])

  // Pay approvals = a worker on a completed/invoiced (live) job who has no
  // active payable yet for that (job, contractor). Mirrors the pending-
  // approvals worklist's "not already approved" rule.
  const ciKeys = new Set(
    ((ciRes.data ?? []) as Array<{ job_id: string | null; contractor_id: string | null }>)
      .filter((c) => c.job_id && c.contractor_id)
      .map((c) => `${c.job_id}::${c.contractor_id}`),
  )
  const payApprovals = ((jwRes.data ?? []) as Array<{
    job_id: string
    contractor_id: string
    jobs: { status: string | null; deleted_at: string | null } | { status: string | null; deleted_at: string | null }[] | null
  }>).filter((w) => {
    const j = Array.isArray(w.jobs) ? w.jobs[0] : w.jobs
    if (!j || j.deleted_at) return false
    if (j.status !== 'completed' && j.status !== 'invoiced') return false
    return !ciKeys.has(`${w.job_id}::${w.contractor_id}`)
  }).length

  const invoicesOverdue = ((sentInv.data ?? []) as Array<{ due_date: string | null }>)
    .filter((i) => i.due_date && i.due_date < today).length

  return {
    payApprovals,
    unassignedJobs: unassigned.count ?? 0,
    // Draft-invoice jobs are already counted in "Send draft invoices".
    jobsNotBilled: unbilled.filter((j) => j.stage !== 'invoice_draft').length,
    invoicesOverdue,
    invoicesToSend: draftInv.count ?? 0,
  }
}
