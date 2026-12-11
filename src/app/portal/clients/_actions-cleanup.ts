'use server'

// Phase 5.5.10 — CRM cleanup actions: archive / safe-delete / merge,
// plus the small fix helpers for the data-issue banners.
//
// All actions are admin-only and audit-logged. Merge is the most
// destructive operation but never deletes data — the loser is archived
// and every quote / job / invoice / contact / site is moved by FK
// update, so the operation is reversible by un-archiving + redirecting
// new records back to the loser if needed.
//
// Read-only helpers (`getClientLinkCounts`, `findPossibleDuplicates`)
// and shared types live in `_lib-cleanup.ts` so this file can stay a
// pure server-action module — Next.js 14 raises a server-side
// exception if a "use server" file exports anything other than async
// functions.

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { getClientLinkCounts } from './_lib-cleanup'
import type { ClientLinkCounts } from './_lib-cleanup'
import { isAdminUser } from '@/lib/is-admin'
import { structuredBranchFields } from '@/lib/account-cleanup'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function requireAdmin(supabase: any): Promise<{ user: { id: string } } | { error: string }> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated.' }
  if (!isAdminUser(user)) return { error: 'Admin only.' }
  return { user: { id: user.id } }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function writeAudit(supabase: any, userId: string, entityId: string | null, before: Record<string, unknown>, after: Record<string, unknown>, action: string, entityTable: string) {
  await supabase.from('audit_log').insert({
    actor_id: userId,
    actor_role: 'admin',
    action,
    entity_table: entityTable,
    entity_id: entityId,
    before, after,
  })
}

// ── Archive / unarchive ────────────────────────────────────────────

export async function archiveClient(clientId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const { data: c } = await supabase
    .from('clients')
    .select('id, is_archived')
    .eq('id', clientId)
    .maybeSingle()
  if (!c) return { error: 'Client not found.' }
  if ((c as { is_archived?: boolean }).is_archived) return { error: 'Client is already archived.' }

  const nowIso = new Date().toISOString()
  const { error } = await supabase
    .from('clients')
    .update({ is_archived: true, archived_at: nowIso })
    .eq('id', clientId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, clientId,
    { is_archived: false },
    { is_archived: true, archived_at: nowIso },
    'client.archived', 'clients',
  )
  revalidatePath('/portal/clients')
  revalidatePath(`/portal/clients/${clientId}`)
  return { ok: true }
}

// ── Structure a branch account (company + branch + display) ─────────
// One-record, explicit, structured tidy for a company-led account split
// across name + company_name (e.g. name "Barfoot & Thompson" +
// company_name "Greenlane"). It does NOT flatten — it preserves the
// parent brand and the branch separately and sets a clean display name:
//   company_name = "Barfoot & Thompson"   (parent brand)
//   branch_name  = "Greenlane"            (branch)
//   name         = "Barfoot & Thompson - Greenlane"  (display)
// Reversible (audit keeps before/after); links are by id, so
// quotes/jobs/invoices are unaffected.

export async function applyProposedAccountName(clientId: string): Promise<{ ok: true; name: string } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const { data: c } = await supabase
    .from('clients')
    .select('id, name, company_name, branch_name')
    .eq('id', clientId)
    .maybeSingle()
  if (!c) return { error: 'Client not found.' }
  const row = c as { name: string | null; company_name: string | null; branch_name: string | null }

  if (row.branch_name && row.branch_name.trim()) {
    return { error: 'This account is already structured (it has a branch).' }
  }

  const fields = structuredBranchFields(row.name, row.company_name)
  if (!fields) return { error: 'No safe structured tidy to apply for this account.' }

  const { error } = await supabase
    .from('clients')
    .update({ name: fields.display, company_name: fields.company, branch_name: fields.branch })
    .eq('id', clientId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, clientId,
    { name: row.name, company_name: row.company_name, branch_name: row.branch_name ?? null },
    { name: fields.display, company_name: fields.company, branch_name: fields.branch },
    'client.branch_structured', 'clients',
  )
  revalidatePath('/portal/clients')
  revalidatePath('/portal/clients/cleanup')
  revalidatePath(`/portal/clients/${clientId}`)
  return { ok: true, name: fields.display }
}

export async function unarchiveClient(clientId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const { error } = await supabase
    .from('clients')
    .update({ is_archived: false, archived_at: null })
    .eq('id', clientId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, clientId,
    { is_archived: true },
    { is_archived: false, archived_at: null },
    'client.unarchived', 'clients',
  )
  revalidatePath('/portal/clients')
  revalidatePath(`/portal/clients/${clientId}`)
  return { ok: true }
}

// ── Safe delete (only when no linked documents) ────────────────────

export async function safeDeleteClient(clientId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const links = await getClientLinkCounts(clientId)
  if ('error' in links) return links
  if (links.quotes > 0 || links.jobs > 0 || links.invoices > 0) {
    return { error: 'This client has existing records. Archive instead.' }
  }

  // Contacts / sites cascade via FK ON DELETE CASCADE — that's expected
  // for a client we're hard-deleting (they have no documents to point
  // at the children).
  const { error } = await supabase.from('clients').delete().eq('id', clientId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, clientId,
    { exists: true }, { exists: false },
    'client.deleted', 'clients',
  )
  revalidatePath('/portal/clients')
  return { ok: true }
}

// ── Merge clients (source → target). Source is archived after move. ──

export async function mergeClients(input: {
  sourceId: string
  targetId: string
}): Promise<{ ok: true; moved: ClientLinkCounts } | { error: string }> {
  if (input.sourceId === input.targetId) return { error: 'Source and target must differ.' }
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const [{ data: src }, { data: tgt }] = await Promise.all([
    supabase.from('clients').select('id, name, is_archived').eq('id', input.sourceId).maybeSingle(),
    supabase.from('clients').select('id, name, is_archived').eq('id', input.targetId).maybeSingle(),
  ])
  if (!src) return { error: 'Source client not found.' }
  if (!tgt) return { error: 'Target client not found.' }
  if ((tgt as { is_archived?: boolean }).is_archived) {
    return { error: 'Target client is archived. Unarchive it before merging.' }
  }

  // Move FK references. Each table's update is idempotent; running the
  // merge twice is harmless because the second pass finds zero rows.
  const tables = ['quotes', 'jobs', 'invoices', 'contacts', 'sites'] as const
  const moved: ClientLinkCounts = { quotes: 0, jobs: 0, invoices: 0, contacts: 0, sites: 0 }
  for (const table of tables) {
    const { data, error } = await supabase
      .from(table)
      .update({ client_id: input.targetId })
      .eq('client_id', input.sourceId)
      .select('id')
    if (error) return { error: `Move ${table} failed: ${error.message}` }
    moved[table] = (data ?? []).length
  }

  // Archive the source rather than delete it — keeps audit history
  // intact and the merge is reversible by an admin.
  const nowIso = new Date().toISOString()
  await supabase
    .from('clients')
    .update({ is_archived: true, archived_at: nowIso })
    .eq('id', input.sourceId)

  await writeAudit(supabase, auth.user.id, input.sourceId,
    { client_name: (src as { name?: string }).name ?? null },
    { merged_into: input.targetId, target_name: (tgt as { name?: string }).name ?? null, moved },
    'client.merged', 'clients',
  )

  revalidatePath('/portal/clients')
  revalidatePath(`/portal/clients/${input.sourceId}`)
  revalidatePath(`/portal/clients/${input.targetId}`)
  return { ok: true, moved }
}

// ── Data-fix helpers (used by the cleanup dashboard + job/invoice UI) ──

export async function fixJobClientToMatchQuote(jobId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const { data: j } = await supabase
    .from('jobs')
    .select('id, client_id, quote_id, quotes ( client_id )')
    .eq('id', jobId)
    .maybeSingle()
  if (!j) return { error: 'Job not found.' }
  const job = j as unknown as { id: string; client_id: string; quote_id: string | null; quotes: { client_id: string } | null }
  if (!job.quote_id || !job.quotes) return { error: 'Job has no linked quote.' }
  if (job.client_id === job.quotes.client_id) return { error: 'Job already matches the quote\'s client.' }

  const newClient = job.quotes.client_id
  const { error } = await supabase
    .from('jobs')
    .update({ client_id: newClient })
    .eq('id', jobId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, jobId,
    { client_id: job.client_id },
    { client_id: newClient, fix: 'match_quote_client' },
    'job.fixed', 'jobs',
  )
  revalidatePath(`/portal/jobs/${jobId}`)
  revalidatePath('/portal/cleanup')
  return { ok: true }
}

export async function unlinkJobQuote(jobId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const { data: j } = await supabase.from('jobs').select('quote_id, source').eq('id', jobId).maybeSingle()
  if (!j) return { error: 'Job not found.' }
  const job = j as { quote_id: string | null; source: string | null }
  if (!job.quote_id) return { error: 'Job already has no quote link.' }

  const { error } = await supabase
    .from('jobs')
    .update({ quote_id: null, source: 'manual' })
    .eq('id', jobId)
  if (error) return { error: error.message }

  await writeAudit(supabase, auth.user.id, jobId,
    { quote_id: job.quote_id, source: job.source },
    { quote_id: null, source: 'manual', fix: 'unlink_quote' },
    'job.fixed', 'jobs',
  )
  revalidatePath(`/portal/jobs/${jobId}`)
  revalidatePath('/portal/cleanup')
  return { ok: true }
}

export async function linkInvoiceToJob(input: { invoiceId: string; jobId: string }): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const auth = await requireAdmin(supabase)
  if ('error' in auth) return auth

  const [{ data: inv }, { data: job }] = await Promise.all([
    supabase.from('invoices').select('id, client_id, job_id, source, deleted_at').eq('id', input.invoiceId).maybeSingle(),
    supabase.from('jobs').select('id, client_id, invoice_id').eq('id', input.jobId).maybeSingle(),
  ])
  if (!inv) return { error: 'Invoice not found.' }
  if (!job) return { error: 'Job not found.' }
  const i = inv as { id: string; client_id: string; job_id: string | null; source: string | null; deleted_at: string | null }
  const j = job as { id: string; client_id: string; invoice_id: string | null }

  // An archived invoice can't cover a job — linking it would hide the job
  // from Accounts to-do while nothing live bills it.
  if (i.deleted_at) return { error: 'That invoice is archived, so it can’t cover this job. Pick a live invoice.' }

  if (i.client_id !== j.client_id) {
    return { error: 'Invoice and job belong to different clients.' }
  }
  if (i.job_id && i.job_id !== j.id) {
    return { error: 'Invoice is already linked to a different job.' }
  }

  // Link both directions (invoice.job_id, jobs.invoice_id). Sequential
  // so any error short-circuits cleanly.
  const invUp = await supabase.from('invoices').update({ job_id: j.id, source: 'job' }).eq('id', i.id)
  if (invUp.error) return { error: `Failed to link invoice: ${invUp.error.message}` }
  if (j.invoice_id !== i.id) {
    const jobUp = await supabase.from('jobs').update({ invoice_id: i.id }).eq('id', j.id)
    if (jobUp.error) return { error: `Failed to link job back: ${jobUp.error.message}` }
  }

  await writeAudit(supabase, auth.user.id, i.id,
    { job_id: i.job_id, source: i.source },
    { job_id: j.id, source: 'job' },
    'invoice.linked', 'invoices',
  )
  revalidatePath(`/portal/invoices/${i.id}`)
  revalidatePath(`/portal/jobs/${j.id}`)
  revalidatePath('/portal/cleanup')
  return { ok: true }
}
