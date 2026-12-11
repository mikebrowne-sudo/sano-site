import { createClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { AccountsReturnBar } from '../../accounts/_components/AccountsReturnBar'
import { ArrowLeft, Download, Printer, AlertTriangle } from 'lucide-react'
import { SendInvoicePanel } from './_components/SendInvoicePanel'
import { EditInvoiceDetailsButton } from './_components/EditInvoiceDetailsButton'
import { EditInvoiceFinancials } from './_components/EditInvoiceFinancials'
import { MarkAsPaidButton } from './_components/MarkAsPaidButton'
import { RegenerateShareLink } from '../../_components/RegenerateShareLink'
import { ArchiveInvoiceButton } from './_components/ArchiveInvoiceButton'
import { InvoiceJobButton } from './_components/InvoiceJobButton'
import { InvoiceLinkBanner } from './_components/InvoiceLinkBanner'
import { InvoiceLinkedRecords } from './_components/InvoiceLinkedRecords'
import { LifecycleActions } from '../../_components/LifecycleActions'
import { MakeLiveBanner } from '../../_components/MakeLiveBanner'
import { getCleanupAccess } from '@/lib/cleanup-mode'
import { isAdminUser } from '@/lib/is-admin'
import { Panel } from '../../_components/Panel'
import { customerGreeting, loadPrimaryContactNames } from '@/lib/email-greeting'
import { StatusBadge } from '../../_components/StatusBadge'
import { computeInvoiceDisplayStatus } from '@/lib/quote-status'
import { CustomInvoiceBadge } from '../_components/CustomInvoiceBadge'
import clsx from 'clsx'
import { stripeModeWarning } from '@/lib/stripe'
import { clientCardSetting, invoiceOffersCard } from '@/lib/card-payments'
import { CardPaymentToggle } from './_components/CardPaymentToggle'
import { SendReminderPanel, type ReminderHistoryRow } from './_components/SendReminderPanel'
import { InvoiceAutopayPanel } from './_components/InvoiceAutopayPanel'
import { InvoiceEmailHistory } from './_components/InvoiceEmailHistory'
import { loadInvoiceEmailHistory } from '@/lib/invoice-email-history'
import { canTakeRealPayments } from '@/lib/stripe'
import { nzToday } from '@/lib/nz-date'
import { daysSinceChase, loadChases } from '@/lib/recent-chase'
import { daysOverdue } from '@/lib/invoice-reminders'
import { loadCallContacts, telHref } from '@/lib/invoice-call-contact'
import { PAID_OUTSIDE_BANK_ACTION } from '@/lib/paid-without-money'
import { PaidNoMoneyPanel } from './_components/PaidNoMoneyPanel'
import { invoiceBalanceDue, invoicePaymentSummary, invoiceTotalInclGst, loadAllocatedByInvoice, loadBankPaidDateByInvoice, type InvoiceAmountFields } from '@/lib/invoice-balance'

function fmt(dollars: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(dollars)
}

function fmtDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function InvoiceDetailPage({ params, searchParams }: { params: { id: string }; searchParams?: { from?: string } }) {
  const supabase = createClient()
  // Perf — auth + cleanup gate are independent of the id-keyed invoice
  // and items reads, so run all four concurrently instead of stacking.
  // Phase 5.5.14 — cleanup mode still gates the per-record lifecycle UI.
  const [{ data: { user } }, cleanup, { data: invoice, error }, { data: items }] = await Promise.all([
    supabase.auth.getUser(),
    getCleanupAccess(supabase),
    supabase
      .from('invoices')
      .select(`
        id, invoice_number, quote_id, client_id, status,
        property_category, type_of_clean, service_type,
        frequency, scope_size, service_address, notes, service_description,
        base_price, discount, gst_included, payment_type, allow_card_payment, share_token,
        date_issued, due_date, date_paid,
        created_at,
        is_price_overridden, override_price, override_reason, override_confirmed,
        override_confirmed_by, override_confirmed_at, calculated_price,
        contact_id, contact_name, contact_email, contact_phone,
        accounts_contact_name, accounts_email,
        bill_to_name, bill_to_attention,
        client_reference, requires_po,
        job_id, source,
        deleted_at,
        is_test,
        source,
        clients ( name, company_name, allow_card_payment )
      `)
      .eq('id', params.id)
      .single(),
    supabase
      .from('invoice_items')
      .select('id, label, description, price, sort_order')
      .eq('invoice_id', params.id)
      .order('sort_order'),
  ])
  const isAdmin = isAdminUser(user)
  const canCleanup = cleanup.canCleanup

  if (error || !invoice) notFound()

  // Phase 3 perf — the candidate-jobs query is only consumed by the
  // unlinked-invoice banner (admin-only, renders when `invoice.job_id`
  // is null). Previously it ran on every visit. Now it only fires when
  // the banner would actually render, which is the common case for
  // legacy/custom invoices and never for jobs-flow invoices.
  const invoiceUnlinked = !((invoice as { job_id?: string | null }).job_id)
  const needsCandidateJobs = isAdmin && invoiceUnlinked

  const [{ data: clientRecord }, { data: linkedJob }, { data: linkedQuote }, { data: candidateJobs }, callContacts] = await Promise.all([
    supabase
      .from('clients')
      .select('name, company_name, client_type, email, phone, accounts_email, invoice_cc_emails')
      .eq('id', invoice.client_id)
      .single(),
    supabase
      .from('jobs')
      .select('id, job_number, status, scheduled_date')
      .eq('invoice_id', params.id)
      // A monthly invoice links many jobs; limit(1) keeps maybeSingle() from
      // erroring to null (which would offer "Create job" and duplicate one).
      .order('scheduled_date')
      .limit(1)
      .maybeSingle(),
    // Phase 1 follow-up: fetch the source quote for the linked-record
    // strip near the header. invoice.quote_id is the one-way pointer
    // populated by both convertToInvoice and createInvoiceFromJob.
    invoice.quote_id
      ? supabase
          .from('quotes')
          .select('id, quote_number, status')
          .eq('id', invoice.quote_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    // Phase 5.5.10 — for the unlinked-invoice banner: jobs that belong
    // to the same client and aren't already attached to another invoice.
    needsCandidateJobs
      ? supabase
          .from('jobs')
          .select('id, job_number, status, scheduled_date')
          .eq('client_id', invoice.client_id)
          .is('deleted_at', null)
          .or(`invoice_id.is.null,invoice_id.eq.${params.id}`)
          .order('scheduled_date', { ascending: false, nullsFirst: false })
      : Promise.resolve({ data: [] as Array<{ id: string; job_number: string; status: string; scheduled_date: string | null }> }),
    // Who to ring about this invoice — the invoice's own contact, else the
    // person who booked the job / quote (display only; see lib).
    loadCallContacts(supabase, [invoice]),
  ])
  const callContact = callContacts.get(invoice.id) ?? null
  const clientPhone = (clientRecord as { phone?: string | null } | null)?.phone?.trim() || null
  const digitsOf = (p: string | null) => (p ?? '').replace(/\D/g, '')
  // The client's own number, unless it's the contact's number again
  // (B&T Takapuna's client phone IS Monique's mobile).
  const showClientPhone = !!clientPhone && digitsOf(clientPhone) !== digitsOf(callContact?.phone ?? null)
  const linkCandidates = (candidateJobs ?? []) as { id: string; job_number: string; status: string; scheduled_date: string | null }[]

  const client = invoice.clients as unknown as { name: string; company_name: string | null } | null
  const addons = items ?? []
  const addonsTotal = addons.reduce((sum, i) => sum + (i.price ?? 0), 0)
  const total = (invoice.base_price ?? 0) + addonsTotal - (invoice.discount ?? 0)

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const shareUrl = `${siteUrl}/share/invoice/${invoice.share_token}`

  // Null when Stripe can take real cards; a sentence explaining why not otherwise.
  const stripeWarning = stripeModeWarning()

  // Email greeting — greet the contact PERSON, never the company/account
  // name. Prefer the linked contact, then the invoice's snapshot contact,
  // then the accounts contact, then the client's primary contact, then the
  // client's own name when it's a person; fall back to "Hi there,".
  // (Recipient routing is unchanged.)
  const [linkedContactName, primaryNames] = await Promise.all([
    invoice.contact_id
      ? supabase.from('contacts').select('full_name').eq('id', invoice.contact_id as string).maybeSingle()
          .then(({ data }) => (data?.full_name as string | null) ?? null)
      : Promise.resolve(null),
    loadPrimaryContactNames(supabase, [invoice.client_id as string | null]),
  ])
  const greeting = customerGreeting(
    [linkedContactName, invoice.contact_name as string | null, invoice.accounts_contact_name as string | null, primaryNames.get(invoice.client_id as string)],
    clientRecord,
  )

  const serviceLines: { label: string; value: string }[] = []
  if (invoice.property_category) serviceLines.push({ label: 'Property', value: invoice.property_category })
  if (invoice.type_of_clean) serviceLines.push({ label: 'Clean type', value: invoice.type_of_clean })
  if (invoice.service_type) serviceLines.push({ label: 'Service', value: invoice.service_type })
  if (invoice.frequency) serviceLines.push({ label: 'Frequency', value: invoice.frequency })
  if (invoice.scope_size) serviceLines.push({ label: 'Size', value: invoice.scope_size })
  if (invoice.service_address) serviceLines.push({ label: 'Address', value: invoice.service_address })

  // Payment reminders — only for a sent, unpaid, live invoice. History read
  // separately so a missing table (before its migration) just hides history.
  const canChase = invoice.status === 'sent' && !invoice.deleted_at
  let reminderHistory: ReminderHistoryRow[] = []
  let amountOwed = 0
  let daysSinceLastChase: number | null = null
  if (canChase) {
    const [{ data: rem }, allocated, chases] = await Promise.all([
      supabase.from('invoice_reminders').select('stage, sent_at, to_email').eq('invoice_id', invoice.id).order('sent_at'),
      loadAllocatedByInvoice(supabase, [invoice.id as string]),
      loadChases(supabase, [invoice.id as string]),
    ])
    reminderHistory = (rem ?? []) as ReminderHistoryRow[]
    daysSinceLastChase = chases[0] ? daysSinceChase(chases[0].at, nzToday()) : null
    amountOwed = invoiceBalanceDue({ ...(invoice as InvoiceAmountFields), invoice_items: items ?? [] }, allocated.get(invoice.id as string) ?? 0)
  }

  // Payments received — drives the Send email wording (paid / part-paid).
  // Email history (sends + reminders) for the bottom-of-page record.
  const [allocHereMap, bankDatesHere, emailHistory] = await Promise.all([
    loadAllocatedByInvoice(supabase, [invoice.id as string]),
    loadBankPaidDateByInvoice(supabase, [invoice.id as string]),
    loadInvoiceEmailHistory(supabase, invoice.id as string),
  ])
  const sentBeforeTracking =
    (invoice.status === 'sent' || invoice.status === 'paid')
    && !emailHistory.some((e) => e.kind === 'invoice')
    && (invoice.created_at as string) < '2026-10-24'
  const allocatedHere = allocHereMap.get(invoice.id as string) ?? 0
  const amountFields = { ...(invoice as InvoiceAmountFields), invoice_items: items ?? [] }
  const paySummary = invoicePaymentSummary({ ...amountFields, status: invoice.status as string, date_paid: (invoice.date_paid as string | null) ?? null }, allocatedHere, bankDatesHere.get(invoice.id as string) ?? null)
  const balanceHere = Math.max(0, Math.round((invoiceTotalInclGst(amountFields) - paySummary.paid) * 100) / 100)

  // Direct debit (automatic payments). Read on its own and fail soft: the
  // columns come from a hand-run migration.
  let autopay: { client: string; status: string | null; error: string | null; requestedAt: string | null } | null = null
  if (isAdmin && !invoice.deleted_at) {
    const { data: ap, error: apErr } = await supabase
      .from('invoices')
      .select('autopay_status, autopay_error, autopay_requested_at, clients ( autopay_status )')
      .eq('id', invoice.id)
      .maybeSingle()
    if (!apErr && ap) {
      const c = (Array.isArray(ap.clients) ? ap.clients[0] : ap.clients) as { autopay_status?: string | null } | null
      const clientStatus = c?.autopay_status ?? 'none'
      if (clientStatus !== 'none' || ap.autopay_status) {
        autopay = { client: clientStatus, status: (ap.autopay_status as string | null) ?? null, error: (ap.autopay_error as string | null) ?? null, requestedAt: (ap.autopay_requested_at as string | null) ?? null }
      }
    }
  }

  // Paid, but no money found (lib/paid-without-money): marked paid with no
  // bank or card payment behind it. Staff record what actually happened.
  let paidNoMoney: { neverIssued: boolean; confirmed: { label: string; note: string | null; at: string } | null } | null = null
  if (isAdmin && !invoice.deleted_at && invoice.status === 'paid' && allocatedHere === 0) {
    const [{ data: cardRow }, { data: conf }] = await Promise.all([
      supabase.from('invoices').select('stripe_payment_intent_id, autopay_status').eq('id', invoice.id).maybeSingle(),
      supabase.from('audit_log').select('after, created_at')
        .eq('action', PAID_OUTSIDE_BANK_ACTION).eq('entity_id', invoice.id)
        .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    ])
    const card = !!(cardRow as { stripe_payment_intent_id?: string | null } | null)?.stripe_payment_intent_id
      || (cardRow as { autopay_status?: string | null } | null)?.autopay_status === 'succeeded'
    if (!card) {
      const a = (conf as { after?: { how_label?: string; note?: string | null } | null } | null)?.after ?? null
      paidNoMoney = {
        neverIssued: !invoice.date_issued,
        confirmed: conf ? { label: a?.how_label ?? 'Paid outside the bank', note: a?.note ?? null, at: (conf as { created_at: string }).created_at } : null,
      }
    }
  }

  // Overdue logic (UI only)
  const displayStatus = computeInvoiceDisplayStatus(invoice.status, invoice.due_date)
  const isOverdue = displayStatus === 'overdue'
  const showMarkPaid = displayStatus !== 'paid' && displayStatus !== 'cancelled' && invoice.status !== 'draft' && !invoice.deleted_at

  return (
    <div>
      <AccountsReturnBar from={searchParams?.from} type="invoice" id={params.id} />
      <Link
        href="/portal/invoices"
        className="inline-flex items-center gap-1.5 text-sm text-sage-600 hover:text-sage-800 transition-colors mb-4"
      >
        <ArrowLeft size={14} />
        Back to invoices
      </Link>

      {isAdmin && invoiceUnlinked && (
        <InvoiceLinkBanner invoiceId={invoice.id as string} jobs={linkCandidates} />
      )}

      {isAdmin && (
        <MakeLiveBanner
          entity="invoice"
          id={invoice.id as string}
          isTest={!!(invoice as { is_test?: boolean }).is_test}
          isArchived={!!invoice.deleted_at}
        />
      )}

      {isAdmin && canCleanup && (
        <div className="mb-4">
          <LifecycleActions
            entity="invoice"
            id={invoice.id as string}
            isArchived={!!invoice.deleted_at}
            isTest={!!(invoice as { is_test?: boolean }).is_test}
          />
        </div>
      )}

      {/* Phase 1 follow-up: clickable linked-record chips (source
          quote + linked job). Mirrors the QuoteLinkedRecords strip on
          the quote detail page so the visual language stays consistent
          across detail surfaces. Empty when no related records exist. */}
      <InvoiceLinkedRecords
        quote={linkedQuote ? {
          id: (linkedQuote as { id: string }).id,
          quote_number: (linkedQuote as { quote_number: string | null }).quote_number ?? null,
          status: (linkedQuote as { status: string | null }).status ?? null,
        } : null}
        job={linkedJob ? {
          id: (linkedJob as { id: string }).id,
          job_number: (linkedJob as { job_number: string | null }).job_number ?? null,
          status: (linkedJob as { status: string | null }).status ?? null,
          scheduled_date: (linkedJob as { scheduled_date: string | null }).scheduled_date ?? null,
        } : null}
      />

      {/* Header: identity + status on the left, the two primary actions
          (Mark as Paid, Send) on the right; document tools sit in a quiet
          row underneath instead of crowding one long line. Wraps on narrow
          screens rather than overflowing. */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl tracking-tight font-bold text-sage-800">{invoice.invoice_number}</h1>
          <StatusBadge kind="invoice" status={displayStatus} size="md" />
          {(invoice as { source?: string | null }).source === 'custom' && <CustomInvoiceBadge size="md" />}
        </div>
        <div className="flex flex-wrap items-start gap-3">
          {showMarkPaid && <MarkAsPaidButton invoiceId={invoice.id} />}
          <SendInvoicePanel
            invoiceId={invoice.id}
            invoiceNumber={invoice.invoice_number}
            clientEmail={clientRecord?.email ?? ''}
            greeting={greeting}
            printUrl={shareUrl}
            // Invoice snapshot first, then the client's standing accounts
            // email, so "send all their invoices to X" is a one-field change.
            accountsEmail={invoice.accounts_email || clientRecord?.accounts_email || ''}
            primaryContactEmail={invoice.contact_email ?? ''}
            clientCcEmails={(clientRecord?.invoice_cc_emails as string[] | null) ?? []}
            clientReference={invoice.client_reference ?? ''}
            requiresPo={invoice.requires_po ?? false}
            cardAvailable={canTakeRealPayments() && invoiceOffersCard({ ...invoice, client_allow_card_payment: clientCardSetting(invoice.clients) })}
            paidAmount={paySummary.paid}
            balanceDue={balanceHere}
            datePaid={paySummary.datePaid}
          />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-sage-100 pb-4">
        <InvoiceJobButton invoiceId={invoice.id} linkedJob={linkedJob ?? null} />
        <a
          href={`/portal/invoices/${params.id}/print`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sage-700 transition-colors hover:bg-sage-50"
        >
          <Printer size={15} />
          Preview
        </a>
        <a
          href={`/api/invoices/${params.id}/pdf`}
          download
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sage-700 transition-colors hover:bg-sage-50"
        >
          <Download size={15} />
          Download PDF
        </a>
      </div>
      {/* Card payment only works against a LIVE Stripe key. A test key produces
          a Pay button that looks fine and declines every real card, which is
          invisible until a customer tries. Surface it before staff tell someone
          to pay that way. Unpaid invoices only — a paid one is moot. */}
      {stripeWarning && invoice.status !== 'paid' && !invoice.deleted_at && (
        <div className="mb-6 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>{stripeWarning}</span>
        </div>
      )}

      {!invoice.deleted_at && displayStatus !== 'paid' && displayStatus !== 'cancelled' && (
        <CardPaymentToggle
          invoiceId={invoice.id as string}
          initial={invoiceOffersCard({ ...invoice, client_allow_card_payment: clientCardSetting(invoice.clients) })}
          hint={
            clientCardSetting(invoice.clients) === true
              ? 'On for every invoice of this customer'
              : invoice.payment_type === 'on_account'
                ? 'Off by default for on-account customers'
                : 'On by default for cash-sale'
          }
        />
      )}

      {autopay && (
        <InvoiceAutopayPanel
          invoiceId={invoice.id as string}
          invoiceStatus={invoice.status as string}
          clientAutopay={autopay.client}
          debitStatus={autopay.status}
          debitError={autopay.error}
          requestedAt={autopay.requestedAt}
          amountDue={balanceHere}
        />
      )}

      {canChase && amountOwed > 0 && (
        <SendReminderPanel
          invoiceId={invoice.id as string}
          invoiceNumber={invoice.invoice_number}
          greeting={greeting}
          defaultTo={invoice.accounts_email || clientRecord?.accounts_email || invoice.contact_email || clientRecord?.email || ''}
          primaryContactEmail={invoice.contact_email ?? ''}
          clientCcEmails={(clientRecord?.invoice_cc_emails as string[] | null) ?? []}
          amountDue={amountOwed}
          dueDate={(invoice.due_date as string | null) ?? null}
          daysOverdue={Math.max(0, daysOverdue(invoice.due_date as string | null, nzToday()))}
          cardAvailable={canTakeRealPayments() && invoiceOffersCard({ ...invoice, client_allow_card_payment: clientCardSetting(invoice.clients) })}
          clientReference={(invoice.client_reference as string | null) ?? null}
          history={reminderHistory}
          daysSinceLastChase={daysSinceLastChase}
          shareUrl={shareUrl}
        />
      )}

      <div className="flex justify-end mb-6 gap-2">
        <RegenerateShareLink table="invoices" id={invoice.id} />
        {isAdmin && !invoice.deleted_at && (
          <ArchiveInvoiceButton
            invoiceId={invoice.id}
            invoiceNumber={invoice.invoice_number}
            invoiceStatus={displayStatus}
          />
        )}
      </div>

      {invoice.deleted_at && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 mb-6">
          <p className="text-sm text-red-900 font-semibold">This invoice is archived.</p>
          <p className="text-xs text-red-800 mt-0.5">
            Archived on {new Date(invoice.deleted_at).toLocaleString('en-NZ')}.
            Restore it from <strong>Settings → Archived Records</strong>.
          </p>
        </div>
      )}

      {(invoice as { source?: string | null }).source === 'custom'
        && (displayStatus === 'sent' || displayStatus === 'paid' || displayStatus === 'overdue') && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-6">
          <p className="text-sm text-amber-900 font-semibold">Custom invoice — already {displayStatus}.</p>
          <p className="text-xs text-amber-800 mt-0.5">
            This is a custom (legacy) invoice. Edits won&apos;t notify the customer automatically — confirm any wording changes are reflected in the next send.
          </p>
        </div>
      )}

      {paidNoMoney && (
        <div className="max-w-2xl">
          <PaidNoMoneyPanel invoiceId={invoice.id as string} neverIssued={paidNoMoney.neverIssued} confirmed={paidNoMoney.confirmed} />
        </div>
      )}

      <div className="max-w-2xl space-y-8">
        {/* Client */}
        <Section title="Client">
          <p className="font-medium text-sage-800">{client?.name ?? '—'}</p>
          {client?.company_name && <p className="text-sage-600 text-sm">{client.company_name}</p>}
          {(invoice.bill_to_name || invoice.bill_to_attention) && (
            <p className="mt-2 text-sm text-sage-700">
              <span className="text-sage-500">Invoice addressed to: </span>
              <span className="font-medium">{invoice.bill_to_name || client?.name}</span>
              {invoice.bill_to_attention && <> · Attn: {invoice.bill_to_attention}</>}
            </p>
          )}

          {/* Who to call — the invoice's own contact, else whoever booked
              the job / quote (e.g. the B&T property manager). Display only. */}
          {(callContact || showClientPhone) && (
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {callContact && (
                <div>
                  <dt className="text-sage-500">
                    Primary contact
                    {callContact.source !== 'invoice' && (
                      <span className="text-sage-400"> · from the {callContact.source}</span>
                    )}
                  </dt>
                  <dd className="text-sage-800 font-medium">{callContact.name ?? '—'}</dd>
                  {callContact.phone && (
                    <dd>
                      <a href={telHref(callContact.phone) ?? undefined} className="text-sage-700 hover:text-sage-500 underline-offset-2 hover:underline tabular-nums">
                        {callContact.phone}
                      </a>
                    </dd>
                  )}
                  {callContact.email && (
                    <dd className="break-all">
                      <a href={`mailto:${callContact.email}`} className="text-sage-700 hover:text-sage-500 underline-offset-2 hover:underline">
                        {callContact.email}
                      </a>
                    </dd>
                  )}
                </div>
              )}
              {showClientPhone && clientPhone && (
                <div>
                  <dt className="text-sage-500">Client phone</dt>
                  <dd>
                    <a href={telHref(clientPhone) ?? undefined} className="text-sage-700 hover:text-sage-500 underline-offset-2 hover:underline tabular-nums">
                      {clientPhone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}

          {(invoice.accounts_contact_name || invoice.accounts_email || invoice.client_reference || invoice.requires_po) && (
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {invoice.accounts_contact_name && (
                <div>
                  <dt className="text-sage-500">Accounts contact</dt>
                  <dd className="text-sage-800">{invoice.accounts_contact_name}</dd>
                </div>
              )}
              {invoice.accounts_email && (
                <div>
                  <dt className="text-sage-500">Accounts email</dt>
                  <dd className="text-sage-800 break-all">{invoice.accounts_email}</dd>
                </div>
              )}
              {invoice.client_reference && (
                <div className="sm:col-span-2">
                  <dt className="text-sage-500">Client reference / PO</dt>
                  <dd className="text-sage-800 font-medium">{invoice.client_reference}</dd>
                </div>
              )}
              {invoice.requires_po && !invoice.client_reference && (
                <div className="sm:col-span-2">
                  <dt className="text-sage-500">PO status</dt>
                  <dd className="text-amber-700 font-medium">PO required — none captured on quote</dd>
                </div>
              )}
            </dl>
          )}

          {isAdmin && (
            <EditInvoiceDetailsButton
              invoiceId={invoice.id}
              isSent={['sent', 'paid', 'overdue'].includes(invoice.status ?? '')}
              client={{ name: client?.name ?? null, company_name: client?.company_name ?? null }}
              values={{
                notes: invoice.notes ?? null,
                service_description: invoice.service_description ?? null,
                service_address: invoice.service_address ?? null,
                type_of_clean: (invoice.type_of_clean as string | null) ?? null,
                client_reference: invoice.client_reference ?? null,
                requires_po: invoice.requires_po ?? false,
                contact_name: invoice.contact_name ?? null,
                contact_email: invoice.contact_email ?? null,
                contact_phone: invoice.contact_phone ?? null,
                accounts_contact_name: invoice.accounts_contact_name ?? null,
                accounts_email: invoice.accounts_email ?? null,
                bill_to_name: invoice.bill_to_name ?? null,
                bill_to_attention: invoice.bill_to_attention ?? null,
                date_issued: invoice.date_issued ?? null,
                due_date: invoice.due_date ?? null,
              }}
            />
          )}
        </Section>

        {/* Dates */}
        <Section title="Dates">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-sage-500">Created</span>
              <p className="text-sage-800 font-medium">{fmtDate(invoice.created_at)}</p>
            </div>
            <div>
              <span className="text-sage-500">Issued</span>
              <p className="text-sage-800 font-medium">{fmtDate(invoice.date_issued)}</p>
            </div>
            <div>
              <span className="text-sage-500">Due</span>
              <p className={clsx('font-medium', isOverdue ? 'text-amber-600' : 'text-sage-800')}>{fmtDate(invoice.due_date)}</p>
            </div>
            <div>
              <span className="text-sage-500">Paid</span>
              <p className={clsx('font-medium', invoice.date_paid ? 'text-emerald-700' : 'text-sage-800')}>{fmtDate(invoice.date_paid)}</p>
            </div>
          </div>
        </Section>

        {/* Service details (address, etc.) — render BEFORE the
            description so the where comes before the what. */}
        {serviceLines.length > 0 && (
          <Section title="Service">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {serviceLines.map((l) => (
                <div key={l.label}>
                  <span className="text-sage-500">{l.label}</span>
                  <p className="text-sage-800">{l.value}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Service description — custom-invoice override. Renders only
            when populated. Standard quote/job invoices leave this null
            and the structured Service block above carries the meaning. */}
        {(invoice as { service_description?: string | null }).service_description && (
          <Section title="Service description">
            <p className="text-sage-800 text-sm whitespace-pre-wrap">
              {(invoice as { service_description?: string | null }).service_description}
            </p>
          </Section>
        )}

        {/* Pricing */}
        <Section title="Pricing">
          <Panel>
            <div className="flex items-center justify-between text-sm text-sage-600 mb-1">
              <span>Base price</span>
              <span>{fmt(invoice.base_price ?? 0)}</span>
            </div>
            {addons.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-sm text-sage-600 mb-1">
                <span>{a.label}</span>
                <span>{fmt(a.price)}</span>
              </div>
            ))}
            {(invoice.discount ?? 0) > 0 && (
              <div className="flex items-center justify-between text-sm text-sage-600 mb-1">
                <span>Discount</span>
                <span>-{fmt(invoice.discount)}</span>
              </div>
            )}
            <div className="border-t border-sage-100 mt-3 pt-3 flex items-center justify-between">
              <span className="font-semibold text-sage-800">
                Total{invoice.gst_included ? ' (GST incl.)' : ' (excl. GST)'}
              </span>
              <span className="text-xl font-bold text-sage-800">{fmt(total)}</span>
            </div>
          </Panel>
          {isAdmin && (
            <EditInvoiceFinancials
              invoiceId={invoice.id}
              isSent={['sent', 'paid', 'overdue'].includes(invoice.status ?? '')}
              isPaid={invoice.status === 'paid'}
              basePrice={invoice.base_price ?? 0}
              discount={invoice.discount ?? 0}
              gstIncluded={invoice.gst_included ?? false}
              items={addons.map((a) => ({ label: a.label ?? null, description: a.description ?? null, price: a.price ?? null }))}
            />
          )}
        </Section>

        {/* Manual override audit block */}
        {invoice.is_price_overridden && (
          <Section title="Manual override applied">
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-5 space-y-2">
              <p className="text-sm text-amber-800 font-medium">
                This invoice was created with a manual price override.
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {invoice.calculated_price != null && (
                  <div>
                    <dt className="text-sage-500">Original calculated price</dt>
                    <dd className="text-sage-800">{fmt(invoice.calculated_price)}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sage-500">Final invoiced price</dt>
                  <dd className="text-sage-800 font-semibold">{fmt(invoice.override_price ?? invoice.base_price ?? 0)}</dd>
                </div>
                {invoice.override_reason && (
                  <div className="sm:col-span-2">
                    <dt className="text-sage-500">Reason</dt>
                    <dd className="text-sage-800 whitespace-pre-wrap">{invoice.override_reason}</dd>
                  </div>
                )}
                {invoice.override_confirmed_at && (
                  <div className="sm:col-span-2">
                    <dt className="text-sage-500">Confirmed</dt>
                    <dd className="text-sage-800">
                      {invoice.override_confirmed_by ? `By user ${invoice.override_confirmed_by.slice(0, 8)}…` : 'By unknown user'}
                      {' on '}
                      {new Date(invoice.override_confirmed_at).toLocaleString('en-NZ')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </Section>
        )}

        {/* Notes */}
        {invoice.notes && (
          <Section title="Notes">
            <p className="text-sage-600 text-sm whitespace-pre-wrap">{invoice.notes}</p>
          </Section>
        )}

        {/* Email history — permanent record of every send + reminder */}
        <Section title="Email history">
          <InvoiceEmailHistory entries={emailHistory} sentBeforeTracking={sentBeforeTracking} />
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-sage-800 mb-3">{title}</h2>
      {children}
    </div>
  )
}
