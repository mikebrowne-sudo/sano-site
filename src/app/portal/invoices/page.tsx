import { computeDocumentTotals } from '@/lib/doc-totals'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { Receipt, FlaskConical, Archive } from 'lucide-react'
import { CustomInvoiceBadge } from './_components/CustomInvoiceBadge'
import { StatusBadge } from '../_components/StatusBadge'
import { PortalPageHeader } from '../_components/PortalPageHeader'
import { buttonClasses } from '../_components/Button'
import { EmptyState } from '../_components/EmptyState'
import { INVOICES_LIST_CONFIG, type InvoiceTab } from '../_components/list-config'
import { StatusDot } from '../_components/StatusDot'
import { ListPagination, parsePageParam } from '../_components/ListPagination'
import { parsePerParam } from '../_components/rows-per-page'
import { computeInvoiceDisplayStatus } from '@/lib/quote-status'
import { ListLifecycleTabs } from '../_components/ListLifecycleTabs'
import { BulkSelectProvider } from '../_components/BulkSelect'
import { PortalListTable, type ListColumnDef } from '../_components/PortalListTable'
import { getInvoiceAttention } from '@/lib/attention-rules'
import { getCleanupAccess } from '@/lib/cleanup-mode'
import { loadDisplaySettings, INVOICE_FIELDS } from '@/lib/portal-display-settings'
import { loadCallContacts, callContactLabel, type CallContact, type InvoiceContactRow } from '@/lib/invoice-call-contact'
import { InvoiceFilters } from './_components/InvoiceFilters'
import { isAdminUser } from '@/lib/is-admin'

function fmt(dollars: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(dollars)
}

function fmtDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

function parseInvoiceTab(v: string | undefined): InvoiceTab {
  return (INVOICES_LIST_CONFIG.tabs.find((t) => t.value === v)?.value as InvoiceTab) ?? INVOICES_LIST_CONFIG.defaultTab
}

// Phase list-view-uxp-1 — sort key → Supabase order. Allowed keys
// constrained by the SORT_OPTIONS in InvoiceFilters; anything else
// falls through to the registry default.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyInvoiceSort(query: any, sortKey: string | undefined) {
  switch (sortKey) {
    case 'created_asc':   return query.order('created_at',  { ascending: true })
    case 'due_asc':       return query.order('due_date',    { ascending: true,  nullsFirst: false })
    case 'due_desc':      return query.order('due_date',    { ascending: false, nullsFirst: false })
    case 'issued_desc':   return query.order('date_issued', { ascending: false, nullsFirst: false })
    case 'invoice_asc':   return query.order('invoice_number', { ascending: true })
    case 'invoice_desc':  return query.order('invoice_number', { ascending: false })
    case 'created_desc':
    default:              return query.order('created_at',  { ascending: false })
  }
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: { tab?: string; show_archived?: string; q?: string; sort?: string; page?: string; per?: string }
}) {
  const supabase = createClient()

  // Perf — cleanup gate, auth, and display settings are independent
  // reads, so run them concurrently (round-trips overlap instead of
  // stacking). Phase 5.5.14 cleanup-mode gate semantics are unchanged.
  const [cleanup, { data: { user } }, display] = await Promise.all([
    getCleanupAccess(supabase),
    supabase.auth.getUser(),
    loadDisplaySettings(supabase),
  ])
  const canCleanup = cleanup.canCleanup
  const isAdmin = isAdminUser(user)
  const activeTab    = parseInvoiceTab(searchParams?.tab)
  // Needs-attention is a VIRTUAL tab filtered in JS (getInvoiceAttention),
  // so it can't be paginated in the DB — it fetches all candidates and
  // paginates in JS below. See the jobs list for the canonical fix.
  const isAttention  = activeTab === 'needs_attention'
  const showArchived = canCleanup && searchParams?.show_archived === '1'
  const search       = searchParams?.q?.trim() ?? ''
  const sort         = searchParams?.sort ?? undefined

  // Phase list-view-uxp-1 — display settings drive column visibility,
  // mobile primary/secondary fields, and the default sort.
  const invoicesList = display.invoices.list
  const visible = new Set(invoicesList.visibleFields)

  // Phase list-view-uxp-1 — embed source quote + source job so the
  // list can render clickable linked-record chips. Aliases pin the
  // FK direction (quotes!quote_id, jobs!job_id) so PostgREST picks
  // the right relationship.
  // Phase 4D — pagination via .range(). count: 'exact' on the same
  // filter chain so the footer can render "Showing N to M of T".
  // Phase 4E — page size sourced from URL ?per=.
  const pageNum     = parsePageParam(searchParams?.page)
  const rowsPerPage = parsePerParam(searchParams?.per, INVOICES_LIST_CONFIG.rowsPerPage)
  const from = (pageNum - 1) * rowsPerPage
  const to   = from + rowsPerPage - 1

  // Phase 3 perf — `invoice_items(price)` previously embedded as an
  // array purely so the row mapper could sum it. We now fetch a flat
  // {invoice_id, price} side query below and roll it up into
  // `addOnsByInvoiceId`.
  let query = supabase
    .from('invoices')
    .select(`
      id, invoice_number, status, base_price, discount, gst_included,
      service_address, payment_type, client_reference,
      date_issued, due_date, created_at,
      job_id, quote_id, contact_name, contact_phone, contact_email,
      is_test, deleted_at, source,
      clients ( name, company_name ),
      source_quote:quotes!quote_id ( id, quote_number ),
      source_job:jobs!job_id ( id, job_number, status )
    `, { count: 'exact' })

  if (!showArchived) {
    query = query.is('deleted_at', null).eq('is_test', false)
  }

  if (activeTab === 'outstanding') {
    query = query.in('status', ['sent'])
  } else if (activeTab === 'paid') {
    query = query.eq('status', 'paid')
  } else if (activeTab === 'draft') {
    query = query.eq('status', 'draft')
  } else if (activeTab === 'needs_attention') {
    query = query.in('status', ['draft', 'sent'])
  }

  if (search) {
    // Phase 1 follow-up: side-queries resolve matching client / quote
    // / job IDs first, then fold them into the OR clause. This is
    // the same pattern the Jobs search uses for quote-number matches.
    // Without it, the previous narrower OR (invoice_number /
    // service_address / client_reference) dropped rows whose only
    // match was on the embedded clients table — e.g. searching "Ghe"
    // wouldn't find an invoice for "Ghee Cariappa".
    const [{ data: clientMatches }, { data: quoteMatches }, { data: jobMatches }] = await Promise.all([
      supabase
        .from('clients')
        .select('id')
        .or(`name.ilike.%${search}%,company_name.ilike.%${search}%`)
        .limit(50),
      supabase
        .from('quotes')
        .select('id')
        .ilike('quote_number', `%${search}%`)
        .limit(50),
      supabase
        .from('jobs')
        .select('id')
        .ilike('job_number', `%${search}%`)
        .limit(50),
    ])

    const clientIds = (clientMatches ?? []).map((c) => c.id as string)
    const quoteIds  = (quoteMatches  ?? []).map((q) => q.id as string)
    const jobIds    = (jobMatches    ?? []).map((j) => j.id as string)

    const orClauses = [
      `invoice_number.ilike.%${search}%`,
      `service_address.ilike.%${search}%`,
      `client_reference.ilike.%${search}%`,
    ]
    if (clientIds.length > 0) orClauses.push(`client_id.in.(${clientIds.join(',')})`)
    if (quoteIds.length > 0)  orClauses.push(`quote_id.in.(${quoteIds.join(',')})`)
    if (jobIds.length > 0)    orClauses.push(`job_id.in.(${jobIds.join(',')})`)

    query = query.or(orClauses.join(','))
  }

  query = applyInvoiceSort(query, sort)
  // Phase 4D — range supersedes .limit() now that pagination is real.
  // Needs-attention fetches all candidates (pre-filtered by status) and
  // paginates in JS below, so it must NOT range here.
  if (!isAttention) {
    query = query.range(from, to)
  }

  const { data: invoices, count, error } = await query

  // Phase 3 perf — addOns sum, keyed by invoice_id. Same semantics as
  // the prior `items.reduce(...)` pass: null prices coerce to 0.
  const allInvoiceIds = (invoices ?? []).map((i) => i.id as string)
  const { data: relatedItems } = allInvoiceIds.length > 0
    ? await supabase
        .from('invoice_items')
        .select('invoice_id, price')
        .in('invoice_id', allInvoiceIds)
    : { data: [] as Array<{ invoice_id: string | null; price: number | null }> }
  // Contact column — only fetched when the column is switched on.
  const callContacts = visible.has('contact')
    ? await loadCallContacts(supabase, (invoices ?? []) as InvoiceContactRow[])
    : new Map<string, CallContact>()

  const addOnsByInvoiceId = new Map<string, number>()
  for (const row of (relatedItems ?? [])) {
    if (!row.invoice_id) continue
    addOnsByInvoiceId.set(row.invoice_id, (addOnsByInvoiceId.get(row.invoice_id) ?? 0) + (row.price ?? 0))
  }

  if (error) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-sage-800 tracking-tight mb-8">Invoices</h1>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 text-sm">
          Failed to load invoices: {error.message}
        </div>
      </div>
    )
  }

  const allRows = (invoices ?? []).map((inv) => {
    const client = inv.clients as unknown as { name: string; company_name: string | null } | null
    const addOns = addOnsByInvoiceId.get(inv.id as string) ?? 0
    const lineTotal = (inv.base_price ?? 0) + addOns - (inv.discount ?? 0)
    // GST-inclusive — what the customer pays (GST-exclusive invoices add 15%).
    const total = Math.round(computeDocumentTotals(lineTotal, !!inv.gst_included).total * 100) / 100

    // PostgREST returns embedded relations as arrays unless the FK
    // is declared 1:1 — pick element [0] for both. Same defensive
    // pattern as the jobs list.
    const sourceQuoteRaw = (inv as unknown as { source_quote?: Array<{ id: string; quote_number: string | null }> | { id: string; quote_number: string | null } | null }).source_quote ?? null
    const sourceQuote = Array.isArray(sourceQuoteRaw) ? sourceQuoteRaw[0] ?? null : sourceQuoteRaw
    const sourceJobRaw = (inv as unknown as { source_job?: Array<{ id: string; job_number: string | null; status: string | null }> | { id: string; job_number: string | null; status: string | null } | null }).source_job ?? null
    const sourceJob = Array.isArray(sourceJobRaw) ? sourceJobRaw[0] ?? null : sourceJobRaw

    const attention = getInvoiceAttention({
      status: inv.status,
      due_date: inv.due_date as string | null,
      created_at: inv.created_at as string | null,
      date_issued: inv.date_issued as string | null,
    })

    return {
      id: inv.id as string,
      invoiceNumber: (inv.invoice_number as string | null) ?? '—',
      clientName: client?.name ?? 'No client',
      companyName: client?.company_name ?? '—',
      contactLabel: callContactLabel(callContacts.get(inv.id as string)),
      address: (inv.service_address as string | null) ?? '',
      clientReference: (inv.client_reference as string | null) ?? null,
      status: computeInvoiceDisplayStatus(inv.status, inv.due_date),
      rawStatus: inv.status as string | null,
      dateIssued: (inv.date_issued as string | null) ?? null,
      dueDate: (inv.due_date as string | null) ?? null,
      createdAt: (inv.created_at as string | null) ?? null,
      total,
      isTest: !!(inv as { is_test?: boolean }).is_test,
      isArchived: !!(inv as { deleted_at?: string | null }).deleted_at,
      source: ((inv as { source?: string | null }).source ?? null) as string | null,
      attention,
      // Linked records (chips render when these are non-null).
      linkedQuoteId: sourceQuote?.id ?? null,
      linkedQuoteNumber: sourceQuote?.quote_number ?? null,
      linkedJobId: sourceJob?.id ?? null,
      linkedJobNumber: sourceJob?.job_number ?? null,
      linkedJobStatus: sourceJob?.status ?? null,
    }
  })

  // Phase 1 follow-up — the post-fetch client-name filter is no longer
  // needed: the DB query above pre-resolves matching client / quote /
  // job IDs and folds them into the OR clause, so any row that should
  // match has already arrived.
  let rows = allRows
  let attentionTotal: number | null = null
  if (isAttention) {
    const flagged = allRows.filter((r) => r.attention.needsAttention)
    attentionTotal = flagged.length
    rows = flagged.slice(from, to + 1)
  }

  const emptyCopy: Record<InvoiceTab, { title: string; sub: string }> = {
    needs_attention: { title: 'Nothing needs your attention right now.', sub: 'Drafts, overdue, and outstanding invoices surface here.' },
    outstanding:     { title: 'No outstanding invoices.', sub: 'Paid invoices can be viewed under Paid.' },
    paid:            { title: 'No paid invoices yet.', sub: '' },
    draft:           { title: 'No draft invoices.', sub: 'Drafts appear here until they’re sent.' },
    all:             { title: 'No invoices yet.', sub: 'Convert a quote to create the first one.' },
  }

  // Resolve the ordered visible-fields list against the registry so
  // columns render in a predictable order regardless of save order.
  const orderedVisible = INVOICE_FIELDS
    .filter((f) => f.contexts.includes('list') && visible.has(f.key))
    .map((f) => f.key)

  const primaryKey = invoicesList.primaryField
  const secondaryKey = invoicesList.secondaryField

  function alignFor(key: string): string {
    return key === 'total' ? 'text-right' : 'text-left'
  }

  // Render-time helper: each cell returns its inner content for the
  // chosen field. Phase list-view-uxp-1 — cells are no longer wrapped
  // in a row-spanning <Link>; instead, the invoice number cell is
  // its own clickable link, linked records carry their own anchors,
  // and a final "Open →" cell handles the row-action affordance.
  // eslint-disable-next-line react/display-name
  function cell(row: typeof rows[number], key: string): React.ReactNode {
    switch (key) {
      // Phase 5A — strict single-line cells. The wrapping row Link in
      // PortalListTable handles navigation. Inner anchors are gone.
      case 'invoice_number':
        return (
          <span className="font-medium text-sage-800 inline-flex items-center gap-1.5 whitespace-nowrap">
            {row.invoiceNumber}
            {row.source === 'custom' && <CustomInvoiceBadge />}
            {row.isTest && <span className="inline-flex items-center gap-0.5 text-[10px] uppercase tracking-wide font-semibold text-amber-800 bg-amber-100 rounded-full px-1.5 py-0.5"><FlaskConical size={9} /> Test</span>}
            {row.isArchived && !row.isTest && <span className="inline-flex items-center gap-0.5 text-[10px] uppercase tracking-wide font-semibold text-sage-600 bg-sage-100 rounded-full px-1.5 py-0.5"><Archive size={9} /> Archived</span>}
          </span>
        )
      case 'client':           return <span className="block max-w-[200px] truncate" title={row.clientName}>{row.clientName}</span>
      case 'company':          return row.companyName === '—' ? <span className="text-sage-400">—</span> : <span className="block max-w-[180px] truncate" title={row.companyName}>{row.companyName}</span>
      // Plain text, not a tel: link — the whole row is already a link.
      // Tap-to-call is on the invoice page.
      case 'contact':          return row.contactLabel ? <span className="block max-w-[220px] truncate whitespace-nowrap" title={row.contactLabel}>{row.contactLabel}</span> : <span className="text-sage-400">—</span>
      case 'address':          return row.address ? <span className="block max-w-[220px] truncate" title={row.address}>{row.address}</span> : <span className="text-sage-400">—</span>
      case 'status':           return <StatusBadge kind="invoice" status={row.status} />
      case 'total':            return <span className="font-medium text-sage-800 whitespace-nowrap tabular-nums">{fmt(row.total)}</span>
      case 'date_issued':      return <span className="text-sage-600 whitespace-nowrap">{fmtDate(row.dateIssued)}</span>
      case 'due_date':         return (
        <span className={`whitespace-nowrap ${row.status === 'overdue' ? 'text-amber-700 font-medium' : 'text-sage-600'}`}>
          {fmtDate(row.dueDate)}
        </span>
      )
      case 'created_at':       return <span className="text-sage-600 whitespace-nowrap">{fmtDate(row.createdAt)}</span>
      // Phase 5A — linked records render as plain inline text. The
      // row's wrapping Link opens THIS invoice; from there the
      // operator can click through to the linked record.
      case 'linked_quote':
        return row.linkedQuoteNumber
          ? <span className="whitespace-nowrap text-sage-700">{row.linkedQuoteNumber}</span>
          : <span className="text-sage-400">—</span>
      case 'linked_job':
        if (row.linkedJobNumber) {
          return (
            <span className="whitespace-nowrap text-sage-700">
              {row.linkedJobNumber}
              {row.linkedJobStatus && <span className="text-sage-500"> · {row.linkedJobStatus.replace('_', ' ')}</span>}
            </span>
          )
        }
        return <span className="text-sage-400">—</span>
      default:                 return null
    }
  }

  // Mobile card renders primary + secondary directly. We don't
  // hyperlink the primary inside the card — the whole card is a link
  // (preserves single-tap target on small screens).
  function rawCell(row: typeof rows[number], key: string): string {
    switch (key) {
      case 'invoice_number':   return row.invoiceNumber
      case 'client':           return row.clientName
      case 'company':          return row.companyName
      case 'contact':          return row.contactLabel ?? '—'
      case 'address':          return row.address || '—'
      case 'status':           return row.status
      case 'total':            return fmt(row.total)
      case 'date_issued':      return fmtDate(row.dateIssued)
      case 'due_date':         return fmtDate(row.dueDate)
      case 'created_at':       return fmtDate(row.createdAt)
      default:                 return ''
    }
  }

  return (
    <BulkSelectProvider entity="invoice" ids={rows.map((r) => r.id as string)} canCleanup={canCleanup}>
      <PortalListTable<typeof rows[number]>
        header={
          <PortalPageHeader
            title={INVOICES_LIST_CONFIG.pageTitle}
            actions={INVOICES_LIST_CONFIG.actions
              .filter((a) => !a.adminOnly || isAdmin)
              .map((a) => {
                const Icon = a.icon
                return (
                  <Link key={a.href} href={a.href} className={buttonClasses({ variant: a.variant })}>
                    <Icon size={16} />
                    {a.label}
                  </Link>
                )
              })}
          />
        }
        tabs={
          <ListLifecycleTabs
            basePath="/portal/invoices"
            tabs={INVOICES_LIST_CONFIG.tabs}
            activeTab={activeTab}
            showArchived={showArchived}
            canCleanup={canCleanup}
            preservedParams={{ q: search || undefined, sort: sort || undefined }}
          />
        }
        filters={<InvoiceFilters />}
        emptyState={
          <EmptyState
            icon={Receipt}
            title={emptyCopy[activeTab].title}
            description={emptyCopy[activeTab].sub || undefined}
            action={
              <Link href="/portal/quotes" className={buttonClasses({ variant: 'primary' })}>
                View quotes
              </Link>
            }
          />
        }
        rows={rows}
        columns={orderedVisible.map<ListColumnDef<typeof rows[number]>>((k) => ({
          key: k,
          label: INVOICE_FIELDS.find((f) => f.key === k)?.label ?? k,
          align: alignFor(k) === 'text-right' ? 'right' : 'left',
          cell: (row) => cell(row, k),
        }))}
        bulkSelect={{ canCleanup }}
        rowHref={(row) => `/portal/invoices/${row.id}`}
        rowLabel={(row) => `invoice ${row.invoiceNumber}`}
        isDimmed={(row) => row.isTest || row.isArchived}
        statusDot={(row) => <StatusDot kind="invoice" status={row.status} />}
        attention={(row) =>
          (row.attention.reasons.length > 0 || row.attention.nextStep)
            ? { reasons: row.attention.reasons, nextStep: row.attention.nextStep }
            : null
        }
        footer={
          <ListPagination
            total={isAttention ? attentionTotal : (count ?? null)}
            page={pageNum}
            rowsPerPage={rowsPerPage}
            defaultRowsPerPage={INVOICES_LIST_CONFIG.rowsPerPage}
            basePath="/portal/invoices"
            preservedParams={{
              tab: activeTab !== INVOICES_LIST_CONFIG.defaultTab ? activeTab : undefined,
              q: search || undefined,
              sort: sort || undefined,
              per: rowsPerPage !== INVOICES_LIST_CONFIG.rowsPerPage ? rowsPerPage : undefined,
              show_archived: showArchived ? '1' : undefined,
            }}
            visibleCount={rows.length}
          />
        }
        mobile={{
          label: (row) => `invoice ${row.invoiceNumber}`,
          primary: (row) => (
            <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
              <span className="font-medium text-sage-800 inline-flex items-center gap-1.5">
                {rawCell(row, primaryKey)}
                {row.isTest && <span className="inline-flex items-center gap-0.5 text-[10px] uppercase tracking-wide font-semibold text-amber-800 bg-amber-100 rounded-full px-1.5 py-0.5"><FlaskConical size={9} /> Test</span>}
                {row.isArchived && !row.isTest && <span className="inline-flex items-center gap-0.5 text-[10px] uppercase tracking-wide font-semibold text-sage-600 bg-sage-100 rounded-full px-1.5 py-0.5"><Archive size={9} /> Archived</span>}
              </span>
              <StatusBadge kind="invoice" status={row.status} />
            </div>
          ),
          secondary: (row) => rawCell(row, secondaryKey),
          extra: (row) =>
            (row.linkedQuoteNumber || row.linkedJobNumber)
              ? (
                <div className="text-[11px] text-sage-500 mt-1">
                  {row.linkedQuoteNumber && <>From <span className="font-medium text-sage-700">{row.linkedQuoteNumber}</span></>}
                  {row.linkedQuoteNumber && row.linkedJobNumber && <span> · </span>}
                  {row.linkedJobNumber && <>Job <span className="font-medium text-sage-700">{row.linkedJobNumber}</span></>}
                </div>
              )
              : null,
          meta: (row) => (
            <>
              <span>{fmtDate(row.dateIssued)}</span>
              <span className="font-medium text-sage-800 text-sm">{fmt(row.total)}</span>
            </>
          ),
        }}
      />
    </BulkSelectProvider>
  )
}
