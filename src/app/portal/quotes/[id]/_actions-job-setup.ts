'use server'

import { assertAdminAction } from '@/lib/require-admin'

// Phase 5.5.12 — Quote → job setup wizard action.
//
// Replaces the previous "click and pray" path that called
// createJobFromQuote and immediately redirected with a draft job and
// no schedule, no contractor, no payment context.
//
// This action receives the wizard's collected operational details and
// inserts the job in one go, then advances the quote to `converted`
// and audits — same downstream behaviour as the legacy action so the
// workflow bar / proposal lock / share-link logic are untouched.
//
// The legacy `createJobFromQuote(quoteId)` is kept exported alongside
// for any path that still wants the old fallback (none in the UI as
// of 5.5.12, but it stays callable from server actions and admin
// scripts).

import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { assertQuoteConvertible } from '@/lib/quote-conversion-guard'
import { computeQuoteTotal } from '@/lib/quote-total'
import type { JobSetupInput, ReadyContractor, ConvertActionError } from './_lib-job-setup'
import { copyQuoteItemsToJob } from '@/lib/job-items-from-quote'
import { resolveWorkerRate } from '@/lib/contractor-client-rate'
import { loadRateCandidates, todayIso } from '@/lib/contractor-client-rate-data'
import { contractorInsuranceBlock } from '@/lib/contractor-insurance'

type ResidentialItemRow = {
  label: string | null
  price: number | null
  sort_order: number | null
}
type CommercialScopeRow = {
  area_type: string | null
  task_name: string | null
  frequency_label: string | null
  task_group: string | null
  display_order: number | null
  included: boolean | null
}

// Used by the wizard to populate the worker dropdown. Returns ALL
// non-archived contractors with a derived `status` so the UI can
// render `pending_onboarding` ones disabled with a clear hint.
export async function listAssignableContractors(): Promise<ReadyContractor[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('contractors')
    .select('id, full_name, status, hourly_rate, base_hourly_rate, onboarding_status, trial_required, trial_status, access_disabled_at')
    .order('full_name')

  return ((data ?? []) as Array<{
    id: string; full_name: string; status: string | null
    hourly_rate: number | null; base_hourly_rate: number | null
    onboarding_status: string | null; trial_required: boolean | null; trial_status: string | null
    access_disabled_at: string | null
  }>).map((c) => {
    let derived: ReadyContractor['status'] = 'active'
    let blocker: string | null = null

    if (c.access_disabled_at || c.status === 'inactive') {
      derived = 'inactive'
      blocker = 'Contractor is inactive.'
    } else if (c.status === 'onboarding' || c.onboarding_status !== 'complete') {
      derived = 'pending_onboarding'
      blocker = 'Onboarding not complete.'
    } else if (c.trial_required && c.trial_status !== 'passed') {
      derived = 'pending_onboarding'
      blocker = 'Trial not passed yet.'
    } else if (c.status !== 'active' && c.status !== 'ready') {
      derived = 'pending_onboarding'
      blocker = 'Not yet active.'
    }

    return {
      id: c.id,
      full_name: c.full_name,
      hourly_rate: c.hourly_rate ?? null,
      base_hourly_rate: c.base_hourly_rate ?? null,
      status: derived,
      blocker,
    }
  })
}

// Worker rate lookup used by the wizard to display estimated labour
// cost as the operator picks a contractor. Returns null when no rate
// is set so the UI can show the "Rate not set" hint.
export async function getContractorRate(contractorId: string): Promise<{ hourly_rate: number | null }> {
  if (!contractorId) return { hourly_rate: null }
  const supabase = createClient()
  const { data } = await supabase
    .from('contractors')
    .select('hourly_rate, base_hourly_rate')
    .eq('id', contractorId)
    .maybeSingle()
  const r = data as { hourly_rate?: number | null; base_hourly_rate?: number | null } | null
  return { hourly_rate: r?.hourly_rate ?? r?.base_hourly_rate ?? null }
}

export async function createJobFromQuoteWithSetup(
  quoteId: string,
  setup: JobSetupInput,
): Promise<ConvertActionError | void> {
  await assertAdminAction()
  const supabase = createClient()

  // Phase 5.5.16 — refuse double-conversion. Catches the most common
  // duplication path: rapid double-click on the wizard "Create job"
  // button or browser back+resubmit. Phase quote-flow-clarity —
  // surface guard.existing so the UI can render an "Open existing
  // job" CTA instead of just a text error.
  const guard = await assertQuoteConvertible(supabase, quoteId, 'job')
  if ('error' in guard) return { error: guard.error, existing: guard.existing }

  const { data: quote, error: qErr } = await supabase
    .from('quotes')
    .select(`
      id, status, client_id, service_category, payment_type,
      service_address, notes, generated_scope,
      frequency, scope_size,
      scheduled_clean_date, estimated_hours, allowed_hours,
      base_price, discount,
      contact_id, site_id,
      property_type, bedrooms, bathrooms, condition_tags,
      occupancy, pets, parking, stairs, condition_level, access_notes,
      quote_number, version_number, is_latest_version,
      clients ( payment_type, payment_terms )
    `)
    .eq('id', quoteId)
    .single()

  if (qErr || !quote) return { error: `Quote not found: ${qErr?.message ?? 'missing row'}` }
  if (quote.status !== 'accepted') return { error: 'Only accepted quotes can be converted to a job.' }
  if (!quote.is_latest_version) return { error: 'Only the latest quote version can be converted to a job.' }

  // The cleaner becomes a worker on the job, so the insurance rule for
  // assigning one on the job page applies here too — checked before anything
  // is written.
  if (setup.contractor_id) {
    const insuranceError = await contractorInsuranceBlock(supabase, setup.contractor_id)
    if (insuranceError) return { error: insuranceError }
  }

  // Pull both scope shapes so we can snapshot whichever applies.
  const [{ data: residentialItems }, { data: commercialScope }] = await Promise.all([
    supabase.from('quote_items').select('label, description, price, sort_order').eq('quote_id', quoteId).order('sort_order'),
    supabase.from('commercial_scope_items')
      .select('area_type, task_name, frequency_label, task_group, display_order, included')
      .eq('quote_id', quoteId).order('display_order'),
  ])

  // Phase 5.5.16 — allowed_hours is now first-class on the quote. Prefer
  // it over estimated_hours (operator's allotment vs the engine's guess);
  // wizard can still override per-job with a captured reason.
  const allowedHours =
    setup.allowed_hours
    ?? quote.allowed_hours
    ?? quote.estimated_hours
    ?? null

  // Phase 5.5.16 — carry the client price across automatically. The
  // quote already holds the agreed number; staff should never need to
  // re-enter it on the job afterwards just to unblock invoicing.
  // Includes the quote's priced add-on lines. Carrying only
  // base_price − discount silently dropped them, and the invoice then copied
  // job_price faithfully — so a $1,080 quote produced a $600 invoice with
  // nothing obviously wrong on it. See lib/quote-total.
  const jobPrice = computeQuoteTotal(quote, residentialItems)

  const scopeSnapshot = {
    source_quote_id: quote.id,
    source_quote_number: quote.quote_number,
    source_version_number: quote.version_number,
    service_category: quote.service_category,
    frequency: quote.frequency,
    scope_size: quote.scope_size,
    estimated_hours: quote.estimated_hours,
    allowed_hours: allowedHours,
    generated_scope: quote.generated_scope,
    property_type: quote.property_type ?? null,
    bedrooms: quote.bedrooms ?? null,
    bathrooms: quote.bathrooms ?? null,
    condition_tags: quote.condition_tags ?? [],
    occupancy: setup.occupancy ?? quote.occupancy ?? null,
    pets: setup.pets ?? quote.pets ?? null,
    parking: setup.parking ?? quote.parking ?? null,
    stairs: setup.stairs ?? quote.stairs ?? null,
    condition_level: setup.condition_level ?? quote.condition_level ?? null,
    residential_items: (residentialItems ?? []).map((r: ResidentialItemRow) => ({
      label: r.label ?? '', price: r.price ?? 0, sort_order: r.sort_order ?? 0,
    })),
    commercial_scope: (commercialScope ?? [])
      .filter((r: CommercialScopeRow) => r.included !== false)
      .map((r: CommercialScopeRow) => ({
        area_type: r.area_type ?? '', task_name: r.task_name ?? '',
        frequency_label: r.frequency_label ?? '', task_group: r.task_group ?? null,
        display_order: r.display_order ?? 0,
      })),
    created_at: new Date().toISOString(),
  }

  // ── Payment status derivation ─────────────────────────────────────
  // Quote.payment_type values today are 'cash_sale' | 'on_account'
  // (5.5.11 maps client.payment_type='prepaid' → 'cash_sale' on quote
  // create). The job_status derivation:
  //   payment_type='cash_sale' + no override → status='draft',
  //                                              payment_status='payment_pending'
  //                                              (client owes money before work)
  //   payment_type='cash_sale' + override   → status='assigned' (or 'draft'
  //                                              if no contractor),
  //                                              payment_status='payment_pending'
  //                                              (override reason captured in
  //                                              audit_log under payment_override_reason)
  //   payment_type='on_account'             → status='assigned' (or 'draft'),
  //                                              payment_status='on_account'
  //
  // Phase 5.5.16 fix — earlier code wrote 'awaiting_payment' / 'exception',
  // both of which fail jobs_payment_status_check. The constraint only
  // accepts: 'not_required' | 'on_account' | 'invoice_sent' |
  // 'payment_pending' | 'paid'. Both prepaid paths now collapse to
  // 'payment_pending'; the override-vs-no-override distinction is
  // preserved separately in the audit log.
  const isPrepaid = quote.payment_type === 'cash_sale'
  const overrideAllowed = !!setup.payment_override?.allow
  const overrideReason  = setup.payment_override?.reason?.trim() || null

  let jobStatus: 'draft' | 'assigned' = setup.contractor_id ? 'assigned' : 'draft'
  let paymentStatus: 'on_account' | 'payment_pending' = 'on_account'
  if (isPrepaid && !overrideAllowed) {
    jobStatus = 'draft'
    paymentStatus = 'payment_pending'
  } else if (isPrepaid && overrideAllowed) {
    paymentStatus = 'payment_pending'
  }

  const description = quote.generated_scope?.trim()
    || summariseCommercialScope(scopeSnapshot.commercial_scope)
    || quote.notes
    || null

  // ── Insert the job ────────────────────────────────────────────────
  const { data: job, error: jErr } = await supabase
    .from('jobs')
    .insert({
      client_id: quote.client_id,
      quote_id: quote.id,
      contact_id: setup.contact_id ?? quote.contact_id ?? null,
      site_id: setup.site_id ?? quote.site_id ?? null,
      title: jobTitleForQuote(quote.quote_number, quote.service_category),
      description,
      address: setup.address ?? quote.service_address ?? null,
      access_instructions: setup.access_instructions?.trim() || null,
      scheduled_date: setup.scheduled_date ?? quote.scheduled_clean_date ?? null,
      scheduled_time: setup.scheduled_time?.trim() || null,
      duration_estimate: setup.duration_estimate?.trim() || null,
      allowed_hours: allowedHours,
      job_price: jobPrice,
      contractor_id: setup.contractor_id ?? null,
      contractor_price: setup.contractor_price ?? null,
      internal_notes: setup.internal_notes?.trim() || quote.notes || null,
      status: jobStatus,
      payment_status: paymentStatus,
      source: 'quote',
      occupancy: setup.occupancy ?? quote.occupancy ?? null,
      pets: setup.pets ?? quote.pets ?? null,
      parking: setup.parking ?? quote.parking ?? null,
      stairs: setup.stairs ?? quote.stairs ?? null,
      condition_level: setup.condition_level ?? quote.condition_level ?? null,
      scope_snapshot: scopeSnapshot,
    })
    .select('id, job_number')
    .single()

  if (jErr || !job) {
    return { error: `Failed to create job: ${jErr?.message ?? 'insert returned no row'}` }
  }

  // The lead cleaner must also be a worker on the job — job_workers is what
  // pay, hours confirmation and labour cost read. Same row as creating a job by
  // hand: the job's hours, the agreed per-client rate (else their profile
  // rate), hourly. If it can't be added, remove the job rather than leave one
  // that can never be paid or edited.
  if (setup.contractor_id) {
    const serviceDate = setup.scheduled_date ?? quote.scheduled_clean_date ?? todayIso()
    const candidates = await loadRateCandidates(supabase as never, [setup.contractor_id], quote.client_id, serviceDate)
    const c = candidates[setup.contractor_id]
    const { error: wErr } = await supabase.from('job_workers').insert({
      job_id: job.id,
      contractor_id: setup.contractor_id,
      hours_allocated: allowedHours ?? null,
      pay_rate: c ? resolveWorkerRate(null, c.clientRate, c.contractorRate).rate : null,
      pay_type: 'hourly',
    })
    if (wErr) {
      await supabase.from('jobs').delete().eq('id', job.id as string)
      return { error: `Couldn’t add the cleaner to the job (${wErr.message}), so no job was created. Please try again.` }
    }
  }

  // Carry the quote's add-ons onto the job as job_items (source = 'quote').
  // Their CHARGE is already inside job_price / the invoice, so they are not
  // billed again — they exist so a quoted extra (a carpet clean) can be given a
  // contractor and a set amount on the job page. Best-effort: never fail the
  // conversion over the pay-side copy.
  {
    const { data: { user: itemUser } } = await supabase.auth.getUser()
    const copyRes = await copyQuoteItemsToJob(
      supabase as never,
      job.id as string,
      residentialItems as never,
      itemUser?.id ?? null,
    )
    if (copyRes.error) {
      console.error('[quote->job] could not copy quote add-ons to job_items:', copyRes.error)
    }
  }

  // ── Mark quote converted (mirrors the legacy path) ─────────────────
  const { data: priorQuote } = await supabase
    .from('quotes').select('status, accepted_at').eq('id', quoteId).single()
  await supabase.from('quotes').update({ status: 'converted' }).eq('id', quoteId)

  const { data: { user } } = await supabase.auth.getUser()
  await supabase.from('audit_log').insert({
    actor_id: user?.id ?? null,
    actor_role: 'staff',
    action: 'quote.converted_to_job',
    entity_table: 'quotes',
    entity_id: quoteId,
    before: { status: priorQuote?.status ?? null },
    after: {
      status: 'converted',
      accepted_at_preserved: priorQuote?.accepted_at ?? null,
      job_id: job.id,
      job_number: job.job_number,
      job_status: jobStatus,
      payment_status: paymentStatus,
      payment_override_reason: overrideAllowed ? overrideReason : null,
      contractor_id: setup.contractor_id ?? null,
    },
  })

  redirect(`/portal/jobs/${job.id}`)
}

function jobTitleForQuote(quoteNumber: string | null, serviceCategory: string | null): string {
  const prefix = serviceCategory === 'commercial' ? 'Commercial clean' : 'Clean'
  return quoteNumber ? `${prefix} — ${quoteNumber}` : prefix
}

function summariseCommercialScope(items: Array<{ area_type: string; task_name: string }>): string {
  if (!items.length) return ''
  const areas = new Set<string>()
  for (const i of items) {
    if (i.area_type) areas.add(i.area_type)
  }
  if (areas.size === 0) return `${items.length} scoped tasks`
  return `${areas.size} area${areas.size === 1 ? '' : 's'} · ${items.length} task${items.length === 1 ? '' : 's'}`
}
