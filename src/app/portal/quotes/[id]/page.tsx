import { createClient } from '@/lib/supabase-server'
import { quoteChainIds } from '@/lib/quote-conversion-guard'
import { notFound } from 'next/navigation'
import { EditQuoteForm } from './_components/EditQuoteForm'
import { QuoteCustomerDetails } from './_components/QuoteCustomerDetails'
import Link from 'next/link'
import { ArrowLeft, Printer, FileText } from 'lucide-react'
import { RegenerateShareLink } from '../../_components/RegenerateShareLink'
import { customerGreeting, loadPrimaryContactNames } from '@/lib/email-greeting'
import { loadPricingSettings } from '@/lib/pricingSettings'
import { loadResidentialPricingSettings } from '@/lib/residentialPricingSettings'
import { loadVersionChain } from '../_actions-versioning'
import { NotLatestBanner, ArchivedBanner } from './_components/NotLatestBanner'
import { RevisionCreatedBanner } from './_components/RevisionCreatedBanner'
import { VersionHistoryPanel } from './_components/VersionHistoryPanel'
import { ArchiveQuoteButton } from './_components/ArchiveQuoteButton'
import { LifecycleActions } from '../../_components/LifecycleActions'
import { MakeLiveBanner } from '../../_components/MakeLiveBanner'
import { getCleanupAccess } from '@/lib/cleanup-mode'
import { StatusBadge } from '../../_components/StatusBadge'
import { displayQuoteNumber } from '@/lib/quote-versioning'
import { isQuoteConvertible } from '@/lib/quote-status'
import { QuoteWorkflowBar } from './_components/QuoteWorkflowBar'
import { QuoteStatusMessage } from './_components/QuoteStatusMessage'
import { QuoteActionBar } from './_components/QuoteActionBar'
import { QuoteNextStepPanel } from './_components/QuoteNextStepPanel'
import { QuoteLinkedRecords } from './_components/QuoteLinkedRecords'
import { EmailAcceptBlock } from './_components/EmailAcceptBlock'
import { BackToTopButton } from './_components/BackToTopButton'
import { isAdminUser } from '@/lib/is-admin'
import { LockBanner } from '../../_components/LockBanner'
import { AmendmentOverrideButton } from '../../_components/AmendmentOverrideButton'
import { AuditTimelinePanel } from '../../_components/AuditTimelinePanel'

export default async function QuoteDetailPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams?: { override?: string; revised_from?: string; revised_status?: string }
}) {
  const supabase = createClient()
  // Perf — auth + cleanup gate are independent, so run them concurrently.
  // Per-record lifecycle controls still only render when cleanup mode is
  // enabled (admin-only setting).
  const [{ data: { user } }, cleanup] = await Promise.all([
    supabase.auth.getUser(),
    getCleanupAccess(supabase),
  ])
  const isAdmin = isAdminUser(user)
  const canCleanup = cleanup.canCleanup

  // Load quote
  const { data: quote, error } = await supabase
    .from('quotes')
    .select(`
      id,
      quote_number,
      client_id,
      status,
      property_category,
      type_of_clean,
      service_type,
      frequency,
      scope_size,
      service_category,
      service_type_code,
      property_type,
      bedrooms,
      bathrooms,
      site_type,
      areas_included,
      condition_tags,
      addons_wording,
      generated_scope,
      structured_scope,
      description_edited,
      service_address,
      preferred_dates,
      scheduled_clean_date,
      notes,
      base_price,
      discount,
      gst_included,
      payment_type,
      share_token,
      date_issued,
      valid_until,
      created_at,
      pricing_mode,
      estimated_hours,
      override_hours,
      allowed_hours,
      pricing_breakdown,
      is_price_overridden,
      override_price,
      override_reason,
      override_confirmed,
      override_confirmed_by,
      override_confirmed_at,
      calculated_price,
      contact_id,
      site_id,
      occupancy,
      pets,
      parking,
      stairs,
      condition_level,
      access_notes,
      contact_name,
      contact_email,
      contact_phone,
      accounts_contact_name,
      accounts_email,
      client_reference,
      requires_po,
      version_number,
      parent_quote_id,
      is_latest_version,
      version_note,
      deleted_at,
      is_test,
      deleted_by
    `)
    .eq('id', params.id)
    .single()

  if (error || !quote) notFound()

  // Load quote items, all clients, current client email, (for commercial
  // quotes) the commercial detail row + scope items, and the Phase 3A
  // pricing settings — all in parallel. Settings never throw (loader
  // falls back to in-code constants on any error).
  const [
    { data: items },
    { data: clients },
    { data: currentClient },
    { data: commercialDetails },
    { data: commercialScope },
    pricingSettings,
    residentialPricingSettings,
  ] = await Promise.all([
    supabase
      .from('quote_items')
      .select('id, label, description, price, sort_order')
      .eq('quote_id', params.id)
      .order('sort_order'),
    supabase
      .from('clients')
      .select('id, name, company_name')
      .order('name'),
    supabase
      .from('clients')
      .select('name, company_name, client_type, phone, email')
      .eq('id', quote.client_id)
      .single(),
    supabase
      .from('commercial_quote_details')
      .select('*')
      .eq('quote_id', params.id)
      .maybeSingle(),
    supabase
      .from('commercial_scope_items')
      .select('*')
      .eq('quote_id', params.id)
      .order('display_order'),
    loadPricingSettings(supabase),
    loadResidentialPricingSettings(supabase),
  ])

  // Phase quote-flow-clarity: pull the linked job + invoice for this
  // quote so the detail page can surface "Open job / Open invoice"
  // alongside the next-step CTAs. Both are nullable; both queries
  // are short and only run for one quote.
  // Any version of the quote counts: a job made from v2 still belongs to v3.
  const chainIds = await quoteChainIds(supabase, params.id)
  const [{ data: linkedJob }, { data: linkedInvoice }] = await Promise.all([
    supabase
      .from('jobs')
      .select('id, job_number, status, scheduled_date')
      .in('quote_id', chainIds)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('invoices')
      .select('id, invoice_number, status, due_date')
      .in('quote_id', chainIds)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  // Phase 6 — load the version chain so we can render the history panel
  // and resolve where to point the "Open vN" CTA when this isn't the latest.
  const versionChain = await loadVersionChain(quote.id)
  const latestVersion = versionChain.find((v) => v.is_latest_version) ?? null

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const shareUrl = `${siteUrl}/share/quote/${quote.share_token}`
  const displayNumber = displayQuoteNumber({
    quote_number: quote.quote_number as string,
    version_number: quote.version_number as number,
  })
  const isArchived = quote.deleted_at != null
  const canConvert = quote.is_latest_version && isQuoteConvertible(quote.status, true)
  const isCommercial = quote.service_category === 'commercial'
  const quoteStatus = (quote.status as string | null) ?? 'draft'
  const itemCount = (items?.length ?? 0) + (commercialScope?.length ?? 0)
  const isAccepted = quoteStatus === 'accepted'

  // Post-fork confirmation. Set by the redirect after a save that forked a
  // new version. Only trusted to render the banner when the params are
  // internally consistent with the row we actually loaded — this row must be
  // the latest draft, and its version must be exactly one above the source.
  // That keeps a hand-edited / stale / shared URL from claiming a version was
  // created when it wasn't.
  const revisedFromRaw = searchParams?.revised_from
  const revisedFrom = revisedFromRaw ? Number.parseInt(revisedFromRaw, 10) : NaN
  const currentVersionNumber = (quote.version_number as number | null) ?? 1
  const showRevisionBanner =
    Number.isFinite(revisedFrom) &&
    revisedFrom > 0 &&
    currentVersionNumber === revisedFrom + 1 &&
    quote.is_latest_version === true &&
    quoteStatus === 'draft' &&
    !isArchived
  const revisedFromVersionRow = showRevisionBanner
    ? versionChain.find((v) => v.version_number === revisedFrom) ?? null
    : null

  // Phase 5B — invoice-existence lock + admin override.
  // The form is locked when any invoice exists on this quote's chain.
  // Admin can opt into override via ?override=1; the banner renders
  // the trigger that sets that flag.
  const lockedByInvoice = !!linkedInvoice?.id
  const overrideRequested = searchParams?.override === '1'
  const overrideActive = lockedByInvoice && isAdmin && overrideRequested

  // Email greeting — greet the contact PERSON, never the company/account
  // name. Prefer the linked contact, then the quote's snapshot contact,
  // then the client's primary contact, then the client's own name when
  // it's a person; fall back to "Hi there,". (Recipient routing is unchanged.)
  const [linkedContactName, primaryNames] = await Promise.all([
    quote.contact_id
      ? supabase.from('contacts').select('full_name').eq('id', quote.contact_id as string).maybeSingle()
          .then(({ data }) => (data?.full_name as string | null) ?? null)
      : Promise.resolve(null),
    loadPrimaryContactNames(supabase, [quote.client_id as string | null]),
  ])
  const greeting = customerGreeting(
    [linkedContactName, quote.contact_name as string | null, quote.client_id ? primaryNames.get(quote.client_id as string) : null],
    currentClient,
  )

  // Stage 2A — account contacts for the contact picker on the edit form.
  const { data: accountContacts } = await supabase
    .from('contacts')
    .select('id, client_id, full_name, contact_type, email, phone')

  return (
    <div>
      <Link
        href="/portal/quotes"
        className="inline-flex items-center gap-1.5 text-sm text-sage-600 hover:text-sage-800 transition-colors mb-4"
      >
        <ArrowLeft size={14} />
        Back to quotes
      </Link>

      {/* Quote header — number + status badge + supplementary buttons
          for document-view actions (preview / PDF / print / regen /
          archive). Primary workflow actions (Send, Mark Accepted,
          Convert) are now hosted by the sticky QuoteActionBar at the
          bottom of the viewport so they're always within reach. */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-2xl font-bold text-sage-800 truncate">{displayNumber}</h1>
          <StatusBadge kind="quote" status={quote.status ?? 'draft'} size="md" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isCommercial && (
            <>
              <a
                href={`/portal/quotes/${params.id}/proposal/preview`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-sage-200 text-sage-700 font-medium px-4 py-2.5 rounded-lg text-sm hover:bg-sage-50 transition-colors"
              >
                <FileText size={16} />
                Preview Proposal
              </a>
              <a
                href={`/api/proposals/${params.id}/pdf`}
                title="Download PDF (rendered server-side via Puppeteer)"
                className="inline-flex items-center gap-2 border border-sage-200 text-sage-700 font-medium px-4 py-2.5 rounded-lg text-sm hover:bg-sage-50 transition-colors"
              >
                <FileText size={16} />
                Download PDF
              </a>
            </>
          )}
          <a
            href={`/portal/quotes/${params.id}/print`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-sage-200 text-sage-700 font-medium px-4 py-2.5 rounded-lg text-sm hover:bg-sage-50 transition-colors"
          >
            <Printer size={16} />
            Print
          </a>
          <RegenerateShareLink table="quotes" id={quote.id} />
          {isAdmin && !isArchived && (
            <ArchiveQuoteButton
              quoteId={quote.id}
              quoteDisplayNumber={displayNumber}
              quoteStatus={quote.status ?? 'draft'}
            />
          )}
        </div>
      </div>

      {isAdmin && (
        <MakeLiveBanner
          entity="quote"
          id={quote.id as string}
          isTest={!!(quote as { is_test?: boolean }).is_test}
          isArchived={isArchived}
        />
      )}

      {isAdmin && canCleanup && (
        <div className="mb-4">
          <LifecycleActions
            entity="quote"
            id={quote.id as string}
            isArchived={isArchived}
            isTest={!!(quote as { is_test?: boolean }).is_test}
          />
        </div>
      )}

      <QuoteWorkflowBar status={quoteStatus} itemCount={itemCount} />
      <QuoteStatusMessage
        status={quoteStatus}
        itemCount={itemCount}
        isArchived={isArchived}
        versionNumber={currentVersionNumber}
      />

      {/* Phase quote-flow-clarity: clickable linked-record badges
          (job + invoice) — visible whenever either downstream record
          exists, regardless of quote status. Operators can jump
          straight to the related record without hunting in Jobs or
          Invoices. */}
      <QuoteLinkedRecords
        job={linkedJob ? {
          id: (linkedJob as { id: string }).id,
          job_number: (linkedJob as { job_number: string | null }).job_number ?? null,
          status: (linkedJob as { status: string | null }).status ?? null,
          scheduled_date: (linkedJob as { scheduled_date: string | null }).scheduled_date ?? null,
        } : null}
        invoice={linkedInvoice ? {
          id: (linkedInvoice as { id: string }).id,
          invoice_number: (linkedInvoice as { invoice_number: string | null }).invoice_number ?? null,
          status: (linkedInvoice as { status: string | null }).status ?? null,
          due_date: (linkedInvoice as { due_date: string | null }).due_date ?? null,
        } : null}
      />

      {isArchived && <ArchivedBanner deletedAt={quote.deleted_at as string} />}
      {showRevisionBanner && (
        <RevisionCreatedBanner
          fromVersion={revisedFrom}
          fromStatus={searchParams?.revised_status ?? ''}
          newVersion={currentVersionNumber}
          fromVersionId={(revisedFromVersionRow?.id as string | undefined) ?? null}
          isCommercial={isCommercial}
        />
      )}
      {!quote.is_latest_version && latestVersion && (
        <NotLatestBanner
          currentVersion={quote.version_number as number}
          latestVersionId={latestVersion.id as string}
          latestVersionNumber={latestVersion.version_number as number}
        />
      )}

      {/* Accepted quotes get the full "What next?" panel above the
          form. Non-accepted quotes keep the standard editing surface
          with the sticky action bar at the bottom. */}
      {isAccepted && !isArchived && (
        <QuoteNextStepPanel
          quoteId={quote.id}
          isConvertible={canConvert}
          isCommercial={isCommercial}
          jobSetupSeed={{
            quoteId: quote.id,
            serviceAddress:     (quote.service_address as string | null) ?? null,
            scheduledCleanDate: (quote.scheduled_clean_date as string | null) ?? null,
            estimatedHours:     (quote.estimated_hours as number | null) ?? null,
            allowedHours:       (quote as { allowed_hours?: number | null }).allowed_hours ?? null,
            paymentType:        ((quote.payment_type as 'cash_sale' | 'on_account' | null) ?? null),
            basePrice:          (quote.base_price as number | null) ?? null,
            contactId:          (quote as { contact_id?: string | null }).contact_id ?? null,
            siteId:             (quote as { site_id?: string | null }).site_id ?? null,
            notes:              (quote.notes as string | null) ?? null,
            occupancy:          (quote as { occupancy?: string | null }).occupancy ?? null,
            pets:               (quote as { pets?: string | null }).pets ?? null,
            parking:            (quote as { parking?: string | null }).parking ?? null,
            stairs:             (quote as { stairs?: string | null }).stairs ?? null,
            conditionLevel:     (quote as { condition_level?: string | null }).condition_level ?? null,
            accessNotes:        (quote as { access_notes?: string | null }).access_notes ?? null,
          }}
        />
      )}

      <QuoteCustomerDetails
        name={currentClient?.name ?? null}
        phone={currentClient?.phone ?? null}
        email={currentClient?.email ?? null}
        serviceAddress={quote.service_address ?? null}
        contactName={quote.contact_name ?? null}
        contactEmail={quote.contact_email ?? null}
        accountsEmail={quote.accounts_email ?? null}
        clientReference={quote.client_reference ?? null}
        requiresPo={quote.requires_po ?? null}
        clientId={quote.client_id ?? null}
      />

      <VersionHistoryPanel chain={versionChain} currentId={quote.id} />

      {/* Phase 5B — invoice-existence lock banner. Renders above the
          edit form whenever a linked invoice exists. Admin sees an
          "Edit anyway" affordance that opens the override modal. */}
      {lockedByInvoice && !overrideActive && linkedInvoice && (
        <LockBanner
          invoiceNumber={linkedInvoice.invoice_number ?? ''}
          invoiceHref={`/portal/invoices/${linkedInvoice.id}`}
          override={
            isAdmin ? (
              <AmendmentOverrideButton
                invoiceNumber={linkedInvoice.invoice_number ?? ''}
                entity="quote"
                entityId={params.id}
              />
            ) : undefined
          }
        />
      )}

      <div id="edit-quote-form">
        <EditQuoteForm
          quote={quote}
          clients={clients ?? []}
          contacts={accountContacts ?? []}
          items={items ?? []}
          commercialDetails={commercialDetails ?? null}
          commercialScope={commercialScope ?? []}
          pricingSettings={pricingSettings}
          residentialPricingSettings={residentialPricingSettings}
          lockedByInvoice={lockedByInvoice}
          overrideActive={overrideActive}
        />
      </div>

      <QuoteActionBar
        quoteId={quote.id}
        quoteDisplayNumber={displayNumber}
        status={quoteStatus}
        isArchived={isArchived}
        isLatestVersion={quote.is_latest_version as boolean}
        versionNumber={currentVersionNumber}
        isCommercial={isCommercial}
        shareUrl={shareUrl}
        clientEmail={currentClient?.email ?? ''}
        greeting={greeting}
        staffEmail={user?.email ?? ''}
        primaryContactEmail={quote.contact_email ?? ''}
        accountsEmail={quote.accounts_email ?? ''}
        clientReference={quote.client_reference ?? ''}
        paymentType={(quote as { payment_type?: string | null }).payment_type ?? null}
      />

      {/* Copy-paste email accept-block (for sending from your own inbox). */}
      <div className="mt-6">
        <EmailAcceptBlock shareUrl={shareUrl} quoteNumber={displayNumber} clientName={currentClient?.name ?? null} />
      </div>

      {/* Phase 5B — read-only audit timeline (includes amendment events). */}
      <AuditTimelinePanel
        supabase={supabase}
        entityTable="quotes"
        entityId={quote.id as string}
        className="mt-8"
      />

      <BackToTopButton />
    </div>
  )
}
