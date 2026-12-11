'use server'

// Accounts to-do actions — the buttons on a task page. Each one reuses the
// portal's existing action (complete job, create invoice, No charge, archive,
// link invoice, bank match) so there's one set of rules, and adds what the
// centre needs: a required reason, a plain-English result, and an audit row.
//
// Nothing here is automatic: every create / link / archive / match is a tap.
// Bank matching only goes through reconcileBankTransaction (allocations) —
// never the legacy mark-paid flow, which is what creates "paid, no money".

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import { assertAdminAction } from '@/lib/require-admin'
import { createInvoiceFromJobCore } from '@/lib/invoice-from-job'
import { invoiceBalanceDue, invoiceTotalInclGst, loadAllocatedByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'
import { rankBankCandidates } from '@/lib/accounts-tasks/candidates'
import { ARCHIVE_REASONS, NO_CHARGE_REASONS, reasonText } from '@/lib/accounts-tasks/reasons'
import { completeJob } from '@/app/portal/jobs/[id]/_actions'
import { setJobNoCharge } from '@/app/portal/jobs/[id]/_actions-no-charge'
import { archiveJob } from '@/app/portal/_actions/archive'
import { linkInvoiceToJob } from '@/app/portal/clients/_actions-cleanup'
import { reconcileBankTransaction } from '@/app/portal/finance/reconcile/_actions'
import { nzToday } from '@/lib/nz-date'
import { loadAccountsTasks } from '@/lib/accounts-tasks/load'
import { parseTaskKey } from '@/lib/accounts-tasks/links'
import { FOLLOW_UP_MAX_DAYS, FOLLOW_UP_NOTE_MAX, canFollowUp, coversFor, validateFollowUpDate } from '@/lib/accounts-tasks/followups'

export type TaskActionResult =
  | { ok: true; message: string }
  | { error: string; href?: string; hrefLabel?: string }

const round2 = (n: number) => Math.round(n * 100) / 100
const fmtMoney = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)

function refresh(extra: string[] = []) {
  revalidatePath('/portal/accounts', 'layout')
  revalidatePath('/portal')
  revalidatePath('/portal/jobs')
  revalidatePath('/portal/invoices')
  for (const p of extra) revalidatePath(p)
}

/** entity_id is a uuid column; a customer keyed by name (no client record) is audited by its key in `after`. */
async function audit(action: string, table: string, id: string | null, after: Record<string, unknown>) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  await supabase.from('audit_log').insert({
    actor_id: user?.id ?? null, actor_role: 'admin', action,
    entity_table: table, entity_id: id, before: null, after: { ...after, source: 'accounts_todo' },
  })
}

type JobRow = {
  id: string; job_number: string | null; status: string | null; deleted_at: string | null
  job_price: number | null; payment_status: string | null; invoice_id: string | null
  invoice: { status: string | null; deleted_at: string | null } | Array<{ status: string | null; deleted_at: string | null }> | null
}

async function loadJob(jobId: string): Promise<JobRow | null> {
  const supabase = createClient()
  const { data } = await supabase.from('jobs')
    .select('id, job_number, status, deleted_at, job_price, payment_status, invoice_id, invoice:invoices!jobs_invoice_id_fkey ( status, deleted_at )')
    .eq('id', jobId).maybeSingle()
  return (data as unknown as JobRow | null) ?? null
}

const invoiceOf = (j: JobRow) => (Array.isArray(j.invoice) ? j.invoice[0] ?? null : j.invoice)

/** "Yes, it happened" — mark the job complete (then it's ready to invoice). */
export async function confirmJobHappened(jobId: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const job = await loadJob(jobId)
  if (!job) return { error: 'That job no longer exists.' }
  if (job.deleted_at) return { error: `${job.job_number ?? 'This job'} was archived, so it can’t be marked done.` }
  const name = job.job_number ?? 'The job'
  if (job.status === 'completed' || job.status === 'invoiced') {
    return { ok: true, message: `${name} was already marked done.` }
  }
  const res = await completeJob(jobId)
  if ('error' in res && res.error) return { error: `Couldn’t mark it done: ${res.error}. Try again.` }
  await audit('job.completed', 'jobs', jobId, { status: 'completed', confirmed_happened: true })
  refresh([`/portal/jobs/${jobId}`])
  return {
    ok: true,
    message: job.job_price == null
      ? `${name} is marked done. Next: add its price, then create the invoice.`
      : `${name} is marked done — it’s ready to invoice.`,
  }
}

/**
 * Create the job's invoice and open it to check and send. For a job whose old
 * invoice was archived ("might already be billed") the person must first
 * confirm no other invoice covers the clean.
 */
export async function createInvoiceForTask(jobId: string, opts: { notCoveredConfirmed?: boolean } = {}): Promise<TaskActionResult> {
  await assertAdminAction()
  const job = await loadJob(jobId)
  if (!job) return { error: 'That job no longer exists.' }
  if (job.deleted_at) return { error: `${job.job_number ?? 'This job'} was archived, so it can’t be invoiced.` }
  const inv = invoiceOf(job)
  if (job.invoice_id && inv?.deleted_at && !opts.notCoveredConfirmed) {
    return { error: 'Tick “No other invoice covers this clean” first — this job’s old invoice was archived, so check it isn’t already billed.' }
  }
  if (job.job_price == null) {
    return { error: 'The job has no price yet. Add the price, then create the invoice.', href: `/portal/jobs/${jobId}/edit?from=accounts`, hrefLabel: 'Add the price' }
  }

  const supabase = createClient()
  const made = await createInvoiceFromJobCore(supabase as never, jobId)
  if ('error' in made) {
    return made.existingInvoiceId
      ? { error: made.error, href: `/portal/invoices/${made.existingInvoiceId}?from=accounts`, hrefLabel: 'Open that invoice' }
      : { error: made.error }
  }
  await audit('invoice.created_from_job', 'invoices', made.invoiceId, { job_id: jobId, not_covered_confirmed: !!opts.notCoveredConfirmed })
  refresh([`/portal/jobs/${jobId}`])
  // Open the new invoice with a server redirect, like every other "create
  // invoice" button. A client router.push after this action left the page
  // stuck on "Invoice made" with the router frozen (seen on the test preview).
  redirect(`/portal/invoices/${made.invoiceId}?from=accounts`)
}

/** "It was free" — No charge, with a reason. */
export async function markNoCharge(jobId: string, reasonKey: string, note: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const reason = reasonText(NO_CHARGE_REASONS, reasonKey, note)
  if ('error' in reason) return reason
  const res = await setJobNoCharge(jobId, true, reason.text)
  if ('error' in res) return { error: res.error }
  refresh([`/portal/jobs/${jobId}`])
  return { ok: true, message: `Marked No charge (${reason.text}). It won’t be billed or chased.` }
}

/** "Didn't happen / duplicate / cancelled" — archive the job, with a reason. */
export async function archiveJobWithReason(jobId: string, reasonKey: string, note: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const reason = reasonText(ARCHIVE_REASONS, reasonKey, note)
  if ('error' in reason) return reason
  const res = await archiveJob({ job_id: jobId, reason: reason.text })
  if ('error' in res && res.error) return { error: res.error }
  refresh([`/portal/jobs/${jobId}`])
  return { ok: true, message: `Job archived (${reason.text}). It can be restored from Settings → Archive if needed.` }
}

/** "This invoice already covers it" — link an existing live invoice to the job. */
export async function linkCoveringInvoice(jobId: string, invoiceId: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const res = await linkInvoiceToJob({ invoiceId, jobId })
  if ('error' in res) {
    if (/different job/i.test(res.error)) {
      return { error: 'That invoice already covers a different job — so this job is probably a duplicate. Archive it as a duplicate instead.' }
    }
    if (/invoices_one_live_per_job|duplicate key/i.test(res.error)) {
      return { error: 'This job already has a live invoice linked. Refresh the page to see it.' }
    }
    return { error: res.error }
  }
  refresh([`/portal/jobs/${jobId}`, `/portal/invoices/${invoiceId}`])
  return { ok: true, message: 'Linked — that invoice now covers this job, so it’s billed.' }
}

/**
 * "That's the payment" — allocate a bank credit to the invoice through the
 * normal bank reconciliation (reconcileBankTransaction). Re-checks the line
 * still has the money free. Test invoices are never matched to real bank lines.
 */
export async function matchBankPayment(invoiceId: string, lineId: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const supabase = createClient()
  const { data: invRow } = await supabase.from('invoices')
    .select('id, invoice_number, status, deleted_at, is_test, base_price, discount, gst_included, invoice_items ( price )')
    .eq('id', invoiceId).maybeSingle()
  const inv = invRow as (InvoiceAmountFields & { id: string; invoice_number: string | null; status: string | null; deleted_at: string | null; is_test: boolean }) | null
  if (!inv || inv.deleted_at) return { error: 'That invoice no longer exists or was archived.' }
  if (inv.is_test) return { error: 'Test invoices can’t be matched to real bank payments.' }
  if (inv.status !== 'sent' && inv.status !== 'paid') return { error: 'Only sent or paid invoices can be matched to a bank payment.' }

  const allocated = (await loadAllocatedByInvoice(supabase, [inv.id])).get(inv.id) ?? 0
  const amount = inv.status === 'paid'
    ? round2(invoiceTotalInclGst(inv) - allocated)
    : invoiceBalanceDue(inv, allocated)
  if (amount <= 0) return { error: `${inv.invoice_number ?? 'This invoice'} is already fully matched to payments.` }

  const { data: lineRow } = await supabase.from('bank_transactions')
    .select('id, txn_date, amount, payee, memo, direction').eq('id', lineId).maybeSingle()
  const line = lineRow as { id: string; txn_date: string; amount: number; payee: string | null; memo: string | null; direction: string } | null
  if (!line || line.direction !== 'in') return { error: 'That bank payment couldn’t be found.' }
  const { data: allocs } = await supabase.from('invoice_payment_allocations')
    .select('amount_allocated').eq('bank_transaction_id', lineId).is('reversed_at', null)
  const lineAllocated = round2(((allocs ?? []) as Array<{ amount_allocated: number }>).reduce((s, a) => s + Number(a.amount_allocated ?? 0), 0))
  const date = line.txn_date.slice(0, 10)
  const ok = rankBankCandidates({ amount, from: date, to: date, anchor: date }, [{
    id: line.id, date, amount: Number(line.amount ?? 0), payee: line.payee, memo: line.memo, allocated: lineAllocated,
  }])
  if (ok.length === 0) return { error: `That bank payment no longer has ${fmtMoney(amount)} free to match. Refresh the page.` }

  const res = await reconcileBankTransaction(lineId, [{ invoiceId: inv.id, amount }], date)
  if (!res.ok) return { error: res.error ?? 'Couldn’t match the payment. Try again.' }
  await audit('invoice.bank_matched', 'invoices', inv.id, { bank_transaction_id: lineId, amount, txn_date: date })
  refresh([`/portal/invoices/${inv.id}`, '/portal/finance/reconcile'])
  return { ok: true, message: `Matched ${fmtMoney(amount)} to the bank payment on ${new Date(`${date}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'UTC' })}.` }
}

// ─────────────────────────── Follow up later ───────────────────────────

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const fmtDay = (ymd: string) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Clear (never delete) any open follow-up on this task. Returns how many were cleared. */
async function clearOpenFollowUps(taskKey: string, userId: string | null): Promise<{ count: number; error?: string }> {
  const supabase = createClient()
  const { count, error } = await supabase.from('accounts_followups')
    .update({ cleared_at: new Date().toISOString(), cleared_by: userId }, { count: 'exact' })
    .eq('task_key', taskKey).is('cleared_at', null)
  return error ? { count: 0, error: error.message } : { count: count ?? 0 }
}

/**
 * "Follow up later": park an overdue customer or a payment-not-found invoice
 * until a date (at most 30 days away). Nothing on the invoice changes. It
 * comes back on the date, or sooner if another invoice goes overdue or the
 * amount owing goes up — so what it covers is worked out here, from the
 * live records, not taken from the page.
 */
export async function setFollowUp(taskKey: string, followUpOn: string, note: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const k = parseTaskKey(taskKey)
  if (!k || k.type === 'job') return { error: 'Only overdue customers and payment checks can be followed up later.' }
  const today = nzToday()
  const dateError = validateFollowUpDate(followUpOn, today)
  if (dateError) return { error: dateError }
  const cleanNote = (note ?? '').trim().slice(0, FOLLOW_UP_NOTE_MAX) || null

  const supabase = createClient()
  const list = await loadAccountsTasks(supabase, today)
  const task = [...list.tasks, ...list.waiting.map((w) => w.task)].find((t) => t.key === taskKey)
  if (!task || !canFollowUp(task.kind)) {
    const unsure = !list.dataVisible || list.problems.some((p) => p.section === 'overdue' || p.section === 'payments')
    return { error: unsure
      ? 'Couldn’t check this one right now — refresh and try again.'
      : 'This one doesn’t need following up any more — it’s been sorted. Refresh the list.' }
  }
  const covers = coversFor(task)

  const { data: { user } } = await supabase.auth.getUser()
  const cleared = await clearOpenFollowUps(taskKey, user?.id ?? null)
  if (cleared.error) return { error: `Couldn’t save the follow-up (${cleared.error}). Try again — if it keeps happening, tell Mike.` }
  const { error } = await supabase.from('accounts_followups').insert({
    task_key: taskKey, follow_up_on: followUpOn, note: cleanNote, covers, created_by: user?.id ?? null,
  })
  if (error) return { error: `Couldn’t save the follow-up (${error.message}). Try again — if it keeps happening, tell Mike.` }

  await audit('accounts.follow_up_set', k.type === 'customer' ? 'clients' : 'invoices', UUID.test(k.id) ? k.id : null, {
    task_key: taskKey, follow_up_on: followUpOn, note: cleanNote, covers,
    reason: `back on ${fmtDay(followUpOn)}${cleanNote ? ` — ${cleanNote}` : ''}`,
  })
  refresh()
  return {
    ok: true,
    message: `Parked until ${fmtDay(followUpOn)} — it’s in “Waiting to follow up” and comes back to the list by itself (sooner if ${task.kind === 'chase_overdue' ? 'another invoice goes overdue or the amount goes up' : 'anything changes'}). Max ${FOLLOW_UP_MAX_DAYS} days.`,
  }
}

/** Bring a parked task back to the list now (or clear a follow-up note that's come due). */
export async function clearFollowUp(taskKey: string): Promise<TaskActionResult> {
  await assertAdminAction()
  const k = parseTaskKey(taskKey)
  if (!k || k.type === 'job') return { error: 'That link is broken — go back to the list.' }
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const cleared = await clearOpenFollowUps(taskKey, user?.id ?? null)
  if (cleared.error) return { error: `Couldn’t bring it back (${cleared.error}). Try again — if it keeps happening, tell Mike.` }
  if (cleared.count === 0) return { ok: true, message: 'It’s already back on the list.' }
  await audit('accounts.follow_up_cleared', k.type === 'customer' ? 'clients' : 'invoices', UUID.test(k.id) ? k.id : null, { task_key: taskKey })
  refresh()
  return { ok: true, message: 'Back on the list.' }
}
