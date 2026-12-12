'use client'

import type { AiPurpose } from '@/lib/ai/improve'
import { AiFieldTools } from '@/components/ai/AiFieldTools'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { updateQuote } from '../_actions'
import { createNewVersion } from '../../_actions-versioning'
import { useRouter } from 'next/navigation'
import { AddressField } from '../../../_components/AddressField'
import { QuoteBuilder, emptyBuilderState, type QuoteBuilderState } from '../../_components/QuoteBuilder'
import { PricingSummary, type PricingSummaryValue } from '../../_components/PricingSummary'
import { OverridePanel, type OverridePanelValue } from '../../_components/OverridePanel'
import { validateOverride, type OverrideValidationErrors } from '../../_components/override-validation'
import { computeFinalPrice } from '../../new/_components/final-price'
import { calculateQuotePrice, isPricingEligible, type PricingBreakdown, type PricingMode } from '@/lib/quote-pricing'
import { SERVICE_TYPES_BY_CATEGORY, type ServiceCategory } from '@/lib/quote-wording'
import type { CommercialQuoteDetails, CommercialScopeItem } from '@/lib/commercialQuote'
import {
  QUOTE_STATUS_STYLES as STATUS_STYLES,
  QUOTE_STATUS_LABELS,
  // isQuoteLocked is no longer consulted here (Phase 5B replaced it
  // with the lockedByInvoice prop). Left commented to make the
  // removal intentional during review.
  // isQuoteLocked,
  type QuoteStatus,
} from '@/lib/quote-status'
import { StatusBadge } from '../../../_components/StatusBadge'
import {
  saveCommercialDetails,
  saveCommercialScope,
} from '../../_actions-commercial'
import {
  CommercialDetailsSection,
  hydrateCommercialDetails,
  toCommercialDetailsInput,
  type CommercialDetailsFormState,
} from '../../_components/commercial/CommercialDetailsSection'
import {
  CommercialScopeBuilder,
  hydrateScopeRows,
  toScopeItemsInput,
  type CommercialScopeFormRow,
} from '../../_components/commercial/CommercialScopeBuilder'
import { CommercialPricingPreview } from '../../_components/commercial/CommercialPricingPreview'
import {
  ContactBillingSection,
  hydrateContactBilling,
  toContactBillingInput,
  type ContactBillingFormState,
} from '../../_components/ContactBillingSection'
import { ContactPicker, type QuoteContact } from '../../_components/ContactPicker'
import { AddContactInline } from '../../_components/AddContactInline'
import { accountLabel } from '@/lib/account-label'
import { noteLooksLikePrice } from '@/lib/doc-totals'
import { normaliseStructuredScope, isStructuredScopeType } from '@/lib/full-property-reset-scope'
import { computeCommercialPreview, type CommercialPreviewScopeRow, type ScopeFrequency } from '@/lib/commercialQuote'
import type { PricingSettings } from '@/lib/pricingSettings'
import type { ResidentialPricingSettings } from '@/lib/residentialPricingSettings'
import { Plus, Trash2, ChevronDown } from 'lucide-react'
import clsx from 'clsx'

// Phase 6 — status options shown in the manual status switcher.
// Note that 'viewed' is set automatically by the share-page open handler
// and 'converted' is set automatically by the convert-to-invoice flow,
// so they're not selectable here. They DO render in the badge though.
const STATUSES = [
  { value: 'draft',    label: 'Draft' },
  { value: 'sent',     label: 'Sent' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
]

// ── Types ─────────────────────────────────────────────────────

interface Client {
  id: string
  name: string
  company_name: string | null
}

interface QuoteItem {
  id: string
  label: string
  description: string | null
  price: number
  sort_order: number
}

interface Quote {
  id: string
  quote_number: string
  client_id: string
  status: string
  property_category: string | null
  type_of_clean: string | null
  service_type: string | null
  frequency: string | null
  scope_size: string | null
  service_address: string | null
  preferred_dates: string | null
  scheduled_clean_date: string | null
  notes: string | null
  base_price: number
  discount: number
  gst_included: boolean
  payment_type: string
  date_issued: string | null
  valid_until: string | null
  created_at: string
  // Structured builder fields
  service_category: string | null
  service_type_code: string | null
  property_type: string | null
  bedrooms: number | null
  bathrooms: number | null
  site_type: string | null
  areas_included: string[] | null
  condition_tags: string[] | null
  addons_wording: string[] | null
  generated_scope: string | null
  description_edited: boolean | null
  structured_scope: unknown | null
  pricing_mode: string | null
  estimated_hours: number | null
  /** Custom hours typed in the override panel; becomes the job's allowed hours. */
  override_hours?: number | null
  pricing_breakdown: unknown | null
  is_price_overridden?: boolean
  override_price?: number | null
  override_reason?: string | null
  override_confirmed?: boolean | null
  override_confirmed_by?: string | null
  override_confirmed_at?: string | null
  calculated_price?: number | null
  // Phase 6 — versioning fields. Used to lock the form on non-latest /
  // accepted / converted / declined / archived rows, and to branch the
  // save behaviour between in-place update and new-version creation.
  version_number?: number
  parent_quote_id?: string | null
  is_latest_version?: boolean
  version_note?: string | null
  deleted_at?: string | null
  // Phase 5D — universal contact / billing / reference fields
  contact_name?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  accounts_contact_name?: string | null
  accounts_email?: string | null
  client_reference?: string | null
  requires_po?: boolean | null
}

interface Addon {
  key: string
  label: string
  description: string
  price: string
}

// ── Helpers ───────────────────────────────────────────────────

function parseFloatOrNullLocal(v: string | null | undefined): number | null {
  if (v == null || String(v).trim() === '') return null
  const n = parseFloat(String(v))
  return Number.isFinite(n) ? n : null
}

function toNum(v: string) {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

function formatNZD(dollars: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(dollars)
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ── Component ───────────────────────────────��─────────────────

export function EditQuoteForm({
  quote,
  clients,
  contacts = [],
  items,
  commercialDetails: commercialDetailsRow = null,
  commercialScope: commercialScopeRows = [],
  pricingSettings,
  residentialPricingSettings,
  lockedByInvoice = false,
  overrideActive = false,
}: {
  quote: Quote
  clients: Client[]
  /** Stage 2A — all account contacts; filtered to the selected account. */
  contacts?: QuoteContact[]
  items: QuoteItem[]
  commercialDetails?: CommercialQuoteDetails | null
  commercialScope?: CommercialScopeItem[]
  /** Phase 5B — true when an invoice exists on the quote's chain.
   *  Combined with `overrideActive` to decide the form's lock state. */
  lockedByInvoice?: boolean
  /** Phase 5B — true when admin has opted into ?override=1. Lets the
   *  form unlock + sends `force: true` on save so the server action
   *  audit-logs as `quote.amended_after_invoice`. */
  overrideActive?: boolean
  /** Phase 3B.1: DB-backed commercial pricing knobs, forwarded to
   *  CommercialPricingPreview. Optional — falls back to in-code
   *  constants when absent. */
  pricingSettings?: PricingSettings
  /** Residential pricing-engine knobs (jsonb singleton). Forwarded to
   *  calculateQuotePrice so an edited quote uses the same admin-set
   *  values as a new quote. Optional — engine falls back to the
   *  code-defined defaults when absent. */
  residentialPricingSettings?: ResidentialPricingSettings
}) {
  // Client + selected account contact (Stage 2A).
  const [clientId, setClientId] = useState(quote.client_id)
  const [contactId, setContactId] = useState<string>(
    (quote as { contact_id?: string | null }).contact_id ?? '',
  )
  // Stage 2B — contacts added inline during this session.
  const [createdContacts, setCreatedContacts] = useState<QuoteContact[]>([])

  // Status + dates
  const [status, setStatus] = useState(quote.status)
  const [dateIssued, setDateIssued] = useState(quote.date_issued ?? '')
  const [validUntil, setValidUntil] = useState(quote.valid_until ?? '')

  // Service details — structured builder (hydrated from existing quote if present)
  const [builder, setBuilder] = useState<QuoteBuilderState>(() => {
    const fresh = emptyBuilderState()
    if (quote.service_category) {
      return {
        ...fresh,
        service_category: quote.service_category as ServiceCategory | '',
        service_type_code: quote.service_type_code ?? '',
        property_type: quote.property_type ?? '',
        bedrooms: quote.bedrooms != null ? String(quote.bedrooms) : '',
        bathrooms: quote.bathrooms != null ? String(quote.bathrooms) : '',
        site_type: quote.site_type ?? '',
        frequency: quote.frequency ?? '',
        areas_included: quote.areas_included ?? [],
        condition_tags: quote.condition_tags ?? [],
        addons_wording: quote.addons_wording ?? [],
        generated_scope: quote.generated_scope ?? '',
        description_edited: quote.description_edited ?? false,
        structured_scope: normaliseStructuredScope(quote.structured_scope),
      }
    }
    return fresh
  })
  const hasLegacyOnly = !quote.service_category && (quote.property_category || quote.type_of_clean)

  // Scheduling
  const [serviceAddress, setServiceAddress] = useState(quote.service_address ?? '')
  const [preferredDates, setPreferredDates] = useState(quote.preferred_dates ?? '')
  const [scheduledCleanDate, setScheduledCleanDate] = useState(quote.scheduled_clean_date ?? '')
  const [notes, setNotes] = useState(quote.notes ?? '')

  // Pricing
  const [basePrice, setBasePrice] = useState(String(quote.base_price || ''))
  const [discount, setDiscount] = useState(String(quote.discount || ''))
  const [gstIncluded, setGstIncluded] = useState(quote.gst_included)
  const [paymentType, setPaymentType] = useState(quote.payment_type ?? 'cash_sale')

  // Pricing engine state (hydrated from saved row)
  const savedBreakdown = (quote.pricing_breakdown as PricingBreakdown | null) ?? null

  const [pricing, setPricing] = useState<PricingSummaryValue>({
    pricing_mode: (quote.pricing_mode as PricingMode | null) ?? 'standard',
  })

  const [override, setOverride] = useState<OverridePanelValue>({
    is_price_overridden: quote.is_price_overridden ?? false,
    override_price: quote.override_price != null ? String(quote.override_price) : '',
    override_hours: (quote as { override_hours?: number | null }).override_hours != null
      ? String((quote as { override_hours?: number | null }).override_hours)
      : '',
    override_reason: quote.override_reason ?? '',
    override_confirmed: quote.override_confirmed ?? false,
  })
  const [overrideErrors, setOverrideErrors] = useState<OverrideValidationErrors>({})

  // Phase 6 (original) / Phase 5B (revised) — lock the form when:
  //   1. the row is archived, OR
  //   2. it isn't the latest version of its chain (history is read-only), OR
  //   3. an invoice exists on the chain AND admin hasn't overridden.
  // Status alone no longer locks the form — accepted / converted quotes
  // are editable until an invoice is created. The version-bump on
  // sent / viewed save still applies via `willCreateNewVersion`.
  const isLocked =
    !!quote.deleted_at ||
    quote.is_latest_version === false ||
    (lockedByInvoice && !overrideActive)

  // A save forks a new draft version whenever the current row has already
  // left the operator's hands — i.e. the client has seen it (sent / viewed)
  // or acted on it (accepted / declined). Editing those in place silently
  // rewrites a document the client already has, which is exactly the
  // "my changes vanished / I can't re-send" failure: the accepted row was
  // mutated underneath and the action bar hid every send affordance.
  //
  // `accepted` deliberately forks rather than staying accepted: v1 keeps the
  // acceptance the client actually gave (at that price and scope) and stays
  // read-only history; v2 starts as a fresh draft that needs its own send +
  // re-acceptance before it can become a job or invoice.
  //
  // `converted` is NOT in this set — those are governed by the Phase 5B
  // invoice lock + admin override flow, which is left untouched here.
  const FORK_ON_SAVE_STATUSES = new Set(['sent', 'viewed', 'accepted', 'declined'])
  const willCreateNewVersion =
    !isLocked && FORK_ON_SAVE_STATUSES.has(quote.status ?? '')

  // Add-ons — seed from existing items
  const [addons, setAddons] = useState<Addon[]>(
    items
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((it) => ({ key: it.id, label: it.label, description: it.description ?? '', price: String(it.price) })),
  )

  // Commercial quote engine state — hydrated from props; only used when
  // service_category === 'commercial'.
  const [commercialDetails, setCommercialDetails] = useState<CommercialDetailsFormState>(
    () => hydrateCommercialDetails(commercialDetailsRow),
  )
  const [commercialScope, setCommercialScope] = useState<CommercialScopeFormRow[]>(
    () => hydrateScopeRows(commercialScopeRows),
  )
  const isCommercial = builder.service_category === 'commercial'

  // Phase 5D — universal contact / billing fields. Visible for ALL quote categories.
  const [contactBilling, setContactBilling] = useState<ContactBillingFormState>(
    () => hydrateContactBilling(quote),
  )

  // Stage 2A — selecting a contact sets contact_id and snapshots the
  // person's name/email/phone into the persisted contact fields.
  function applyContact(c: QuoteContact | null) {
    setContactId(c?.id ?? '')
    if (c) {
      setContactBilling((prev) => ({
        ...prev,
        contact_name: c.full_name ?? prev.contact_name,
        contact_email: c.email ?? prev.contact_email,
        contact_phone: c.phone ?? prev.contact_phone,
      }))
    }
  }

  // Changing the account clears the selected contact (it belonged to the
  // previous account). Snapshot fields are left as-is for the operator.
  function handleClientChange(id: string) {
    setClientId(id)
    if (id !== clientId) setContactId('')
  }

  // Commercial preview — same computation as NewQuoteForm; see that file
  // for the full explanation. Persisted hours go back onto commercial_
  // quote_details via toCommercialDetailsInput on save.
  const commercialPreview = useMemo(() => {
    if (!isCommercial) return null
    const scopeRows: CommercialPreviewScopeRow[] = commercialScope.map((r) => ({
      included: r.included,
      frequency: (r.frequency || null) as ScopeFrequency | null,
      quantity_value: parseFloatOrNullLocal(r.quantity_value),
      unit_minutes: parseFloatOrNullLocal(r.unit_minutes),
      production_rate: parseFloatOrNullLocal(r.production_rate),
    }))
    return computeCommercialPreview(
      {
        sector_category: commercialDetails.sector_category || null,
        traffic_level: commercialDetails.traffic_level || null,
        selected_margin_tier: commercialDetails.selected_margin_tier || null,
        labour_cost_basis: parseFloatOrNullLocal(commercialDetails.labour_cost_basis),
        service_days: commercialDetails.service_days.length > 0 ? commercialDetails.service_days : null,
      },
      scopeRows,
    )
  }, [isCommercial, commercialDetails, commercialScope])

  // ── Pricing engine (derived) ─────────────────────────────
  const eligible = isPricingEligible(builder.service_category || null, builder.service_type_code || null, residentialPricingSettings)
  const serviceSelected = !!builder.service_category && !!builder.service_type_code

  const engineResult = useMemo(() => {
    if (!eligible || isLocked) return null
    return calculateQuotePrice(
      {
        service_category: builder.service_category || null,
        service_type_code: builder.service_type_code || null,
        bedrooms: builder.bedrooms ? parseInt(builder.bedrooms, 10) : null,
        bathrooms: builder.bathrooms ? parseInt(builder.bathrooms, 10) : null,
        condition_tags: builder.condition_tags,
        addons_wording: builder.addons_wording,
        frequency: builder.frequency || null,
        x_per_week: builder.x_per_week ? parseInt(builder.x_per_week, 10) : null,
      },
      pricing.pricing_mode,
      undefined,
      residentialPricingSettings,
    )
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [
    eligible, isLocked,
    builder.service_category, builder.service_type_code,
    builder.bedrooms, builder.bathrooms,
    builder.condition_tags.join(','), builder.addons_wording.join(','),
    builder.frequency, builder.x_per_week,
    pricing.pricing_mode,
  ])
  /* eslint-enable react-hooks/exhaustive-deps */

  // For ineligible services, lock override on and pre-fill price.
  // Commercial is intentionally excluded — it's ineligible for the
  // residential pricing engine but has its own pricing path via
  // CommercialPricingPreview, so override must stay operator-driven.
  useEffect(() => {
    if (serviceSelected && !eligible && !isCommercial && !override.is_price_overridden) {
      setOverride((prev) => ({
        ...prev,
        is_price_overridden: true,
        override_price: prev.override_price || (engineResult?.calculated_price != null
          ? String(engineResult.calculated_price)
          : ''),
      }))
    }
  }, [serviceSelected, eligible, isCommercial, override.is_price_overridden, engineResult?.calculated_price])

  // Final-price precedence (mirrors NewQuoteForm exactly):
  //   override → engine result → manual basePrice state.
  // engineFinalPrice falls back to null (NOT to quote.base_price) so
  // that for commercial quotes — where the residential engine is
  // ineligible and engineResult is null — manualBasePrice is the
  // source of truth. The basePrice state already initialises from
  // quote.base_price on mount (useState above), so the value is
  // present from page-load AND tracks user edits like "Apply to
  // base price" from the commercial pricing preview.
  const finalPrice = computeFinalPrice({
    is_price_overridden: override.is_price_overridden,
    override_price: override.override_price,
    engineFinalPrice: engineResult?.final_price ?? null,
    manualBasePrice: parseFloat(basePrice) || 0,
  })

  // Submit state
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // Add-on management
  function addAddon() {
    setAddons((prev) => [...prev, { key: crypto.randomUUID(), label: '', description: '', price: '' }])
  }

  function updateAddon(key: string, field: 'label' | 'description' | 'price', value: string) {
    setAddons((prev) => prev.map((a) => (a.key === key ? { ...a, [field]: value } : a)))
  }

  function removeAddon(key: string) {
    setAddons((prev) => prev.filter((a) => a.key !== key))
  }

  // Totals
  const base = finalPrice
  const disc = override.is_price_overridden ? 0 : toNum(discount)
  const addonsTotal = addons.reduce((sum, a) => sum + toNum(a.price), 0)
  const total = base + addonsTotal - disc

  // Submit
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)

    if (!clientId) {
      setError('Please select a client.')
      return
    }

    if (!isLocked) {
      const overrideValidation = validateOverride(override)
      if (Object.keys(overrideValidation).length > 0) {
        setOverrideErrors(overrideValidation)
        return
      }
      setOverrideErrors({})
    }

    const overridePayload = isLocked
      ? {
          is_price_overridden: quote.is_price_overridden ?? false,
          override_price: quote.override_price ?? null,
          override_reason: quote.override_reason ?? null,
          override_confirmed: quote.override_confirmed ?? false,
          calculated_price: quote.calculated_price ?? null,
          override_hours: quote.override_hours ?? null,
        }
      : {
          is_price_overridden: override.is_price_overridden,
          override_price: override.is_price_overridden ? parseFloat(override.override_price) : null,
          override_reason: override.is_price_overridden ? override.override_reason.trim() : null,
          override_confirmed: override.override_confirmed,
          calculated_price: engineResult?.calculated_price ?? quote.calculated_price ?? null,
          // Same rule as the new-quote form: custom hours only count while the
          // price override is on. Blank means "use the estimated hours".
          override_hours: override.is_price_overridden && override.override_hours.trim()
            ? (Number.isFinite(parseFloat(override.override_hours)) ? parseFloat(override.override_hours) : null)
            : null,
        }

    startTransition(async () => {
      // Phase 6 — branch on whether saving requires a new version. For
      // sent / viewed quotes we clone first, then write the form's edits
      // onto the new draft, then redirect the operator to it. For draft
      // quotes (in-place edit) and locked rows (no edits anyway), the
      // existing target is just `quote.id`.
      let targetId = quote.id
      let targetStatus = status
      if (willCreateNewVersion) {
        const versionResult = await createNewVersion(quote.id, {
          version_note: 'Edit while sent — auto-created on save',
        })
        if ('error' in versionResult && versionResult.error) {
          setError(versionResult.error)
          return
        }
        // Hard requirement: a fork MUST return the new draft's id. If it
        // doesn't (unexpected server state), STOP — do not fall through and
        // write the edits onto the old row, which cloneAsNewVersion has
        // already demoted to a read-only historical version. Silently
        // continuing here was the cause of "my changes didn't save": edits
        // landed on a version the operator never saw. Fail loudly instead.
        if (!versionResult.new_quote_id) {
          setError(
            'Could not create a new draft version to save your changes. Nothing was saved. Please reload the quote and try again.',
          )
          return
        }
        targetId = versionResult.new_quote_id
        targetStatus = 'draft'
      }

      const result = await updateQuote({
        id: targetId,
        client_id: clientId,
        status: targetStatus,
        date_issued: dateIssued || undefined,
        valid_until: validUntil || undefined,
        // Legacy label for pricing/items renderer
        type_of_clean: (() => {
          if (!builder.service_category || !builder.service_type_code) return quote.type_of_clean || undefined
          return SERVICE_TYPES_BY_CATEGORY[builder.service_category].find((t) => t.value === builder.service_type_code)?.label
        })(),
        // Structured builder fields
        service_category: builder.service_category || undefined,
        service_type_code: builder.service_type_code || undefined,
        property_type: builder.property_type || undefined,
        bedrooms: builder.bedrooms ? parseInt(builder.bedrooms, 10) : undefined,
        bathrooms: builder.bathrooms ? parseInt(builder.bathrooms, 10) : undefined,
        site_type: builder.site_type.trim() || undefined,
        frequency: builder.frequency || undefined,
        areas_included: builder.areas_included,
        condition_tags: builder.condition_tags,
        addons_wording: builder.addons_wording,
        generated_scope: builder.generated_scope || undefined,
        description_edited: builder.description_edited,
        // Structured scope only when this is a Full Property Reset; otherwise
        // explicitly null so switching a quote away from a structured type clears it.
        structured_scope:
          isStructuredScopeType(builder.service_type_code) ? builder.structured_scope : null,
        service_address: serviceAddress.trim() || undefined,
        preferred_dates: preferredDates.trim() || undefined,
        scheduled_clean_date: scheduledCleanDate || undefined,
        notes: notes.trim() || undefined,
        base_price: finalPrice,
        pricing_mode: isLocked
          ? (quote.pricing_mode as PricingMode | null) ?? undefined
          : (eligible ? pricing.pricing_mode : undefined),
        estimated_hours: isLocked
          ? quote.estimated_hours ?? undefined
          : (eligible ? engineResult?.estimated_hours ?? undefined : undefined),
        pricing_breakdown: isLocked
          ? savedBreakdown ?? undefined
          : (eligible ? engineResult?.breakdown ?? undefined : undefined),
        ...overridePayload,
        // Phase 5D — universal contact / billing / reference fields
        ...toContactBillingInput(contactBilling),
        // Stage 2A — selected account contact.
        contact_id: contactId || null,
        discount: disc,
        gst_included: gstIncluded,
        payment_type: paymentType,
        addons: addons
          .filter((a) => a.label.trim())
          .map((a, i) => ({ label: a.label.trim(), description: a.description.trim() || null, price: toNum(a.price), sort_order: i })),
        // Phase 5B — when admin has opted into override mode via the
        // ?override=1 URL param, the server action audit-logs the save
        // as `quote.amended_after_invoice` instead of `quote.amended`.
        force: overrideActive || undefined,
      })

      if (result && 'error' in result && result.error) {
        setError(result.error)
        return
      }

      // Commercial saves — only when this is a commercial quote. Runs after
      // the quote row update succeeded. Failures surface as an inline error
      // but do not roll back the quote update itself.
      if (isCommercial && !isLocked) {
        const detailsInput = toCommercialDetailsInput(
          commercialDetails,
          commercialPreview
            ? {
                estimated_service_hours: commercialPreview.estimated_service_hours,
                estimated_weekly_hours: commercialPreview.estimated_weekly_hours,
                estimated_monthly_hours: commercialPreview.estimated_monthly_hours,
              }
            : undefined,
        )
        if (detailsInput) {
          // Phase 5B — thread `force` through so commercial details
          // can be amended on a locked record by admin.
          const detailsResult = await saveCommercialDetails(targetId, {
            ...detailsInput,
            force: overrideActive || undefined,
          })
          if ('error' in detailsResult) {
            setError(`Quote saved but commercial details failed: ${detailsResult.error}`)
            return
          }
        }
        const scopeInput = toScopeItemsInput(commercialScope)
        const scopeResult = await saveCommercialScope(targetId, scopeInput)
        if ('error' in scopeResult) {
          setError(`Quote saved but commercial scope failed: ${scopeResult.error}`)
          return
        }
      }

      // If we created a new version, take the operator to it. targetId is
      // guaranteed to differ from quote.id here (the fork path above returns
      // early unless a new_quote_id came back), so this redirect always
      // fires after a fork — the operator can never be stranded on the old,
      // now-demoted version. refresh() first so the destination renders the
      // freshly-saved draft rather than a cached shell.
      if (willCreateNewVersion) {
        router.refresh()
        // Carry the source version + its status through to the destination so
        // it can render an explicit "vN created" confirmation. Without this
        // the redirect is silent and lands on a page that looks identical to
        // a brand-new draft — the operator can't tell a version was created,
        // which is why the send/download actions read as "missing".
        const params = new URLSearchParams({
          revised_from: String(quote.version_number ?? 1),
          revised_status: quote.status ?? '',
        })
        router.push(`/portal/quotes/${targetId}?${params.toString()}`)
        return
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-10">
      {/* ── Header info ─────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-sage-600">
        <span>Created {formatDate(quote.created_at)}</span>
        {quote.date_issued && <span>Issued {formatDate(quote.date_issued)}</span>}
      </div>

      {/* ── Section: Status ─────────────────────────── */}
      {/*
        The status section always shows the current status as a badge,
        regardless of whether it's manually switchable. The 4-button
        manual switcher (draft/sent/accepted/declined) only renders when:
          • the quote isn't locked (accepted/declined/converted/non-latest/archived)
          • the current status is one we let staff toggle directly.
        For 'viewed' (system-set on share-page open) and 'converted'
        (system-set on convert-to-invoice), we show a one-line explanation
        instead so the operator isn't confused by unhighlighted buttons.
      */}
      <Section title="Status" disabled={isLocked}>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs uppercase tracking-wider text-sage-500 font-semibold">
            Current
          </span>
          <StatusBadge kind="quote" status={status} size="md" />
        </div>

        {(() => {
          const switchable = STATUSES.some((s) => s.value === status)
          if (isLocked) {
            return (
              <div className="bg-sage-50 border border-sage-100 rounded-lg px-4 py-3 text-xs text-sage-700">
                <strong>{QUOTE_STATUS_LABELS[status as QuoteStatus] ?? status}</strong> quotes are read-only.{' '}
                {!quote.is_latest_version
                  ? 'You\u2019re viewing a historical version — open the latest or restore from this one to edit.'
                  : 'Use the version history below to restore from this version, which creates a new editable draft.'}
              </div>
            )
          }
          if (!switchable) {
            return (
              <div className="bg-sage-50 border border-sage-100 rounded-lg px-4 py-3 text-xs text-sage-700">
                <strong>{QUOTE_STATUS_LABELS[status as QuoteStatus] ?? status}</strong> is set automatically by the system and isn\u2019t changed manually here.
              </div>
            )
          }
          return (
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setStatus(s.value)}
                  className={clsx(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors border',
                    status === s.value
                      ? `${STATUS_STYLES[s.value as keyof typeof STATUS_STYLES]} border-current`
                      : 'bg-white text-sage-600 border-sage-200 hover:bg-sage-50',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )
        })()}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Field
            label="Date issued"
            type="date"
            value={dateIssued}
            onChange={(next) => {
              setDateIssued(next)
              if (next && !validUntil) {
                const [y, m, d] = next.split('-').map(Number)
                const dt = new Date(Date.UTC(y, m - 1, d + 30))
                setValidUntil(dt.toISOString().slice(0, 10))
              }
            }}
          />
          <Field label="Valid until" type="date" value={validUntil} onChange={setValidUntil} />
        </div>
      </Section>

      {/* ── Section: Client ─────────────────────────── */}
      <Section title="Client" disabled={isLocked}>
        <Select
          label="Client"
          value={clientId}
          onChange={handleClientChange}
          options={clients.map((c) => ({
            value: c.id,
            label: accountLabel(c.name, c.company_name),
          }))}
          placeholder="Choose a client…"
        />
        {clientId && (
          <div className="mt-4">
            <ContactPicker
              contacts={[...contacts, ...createdContacts]}
              clientId={clientId}
              value={contactId}
              onChange={(_id, c) => applyContact(c)}
            />
            <AddContactInline
              clientId={clientId}
              onAdded={(c) => { setCreatedContacts((prev) => [...prev, c]); applyContact(c) }}
            />
          </div>
        )}
      </Section>

      {/* ── Section: Contact & Billing (Phase 5D — universal) ─── */}
      <ContactBillingSection
        value={contactBilling}
        onChange={setContactBilling}
        disabled={isLocked}
      />

      {/* ── Section: Service details ────────────────── */}
      <Section title="Service Details" disabled={isLocked}>
        {hasLegacyOnly && (
          <div className="bg-sage-50 border border-sage-200 rounded-lg px-4 py-3 mb-5 text-xs text-sage-700">
            This quote was created before the structured scope builder.
            Current legacy fields: <span className="font-medium">{quote.property_category || '—'} / {quote.type_of_clean || '—'}</span>.
            Filling in the builder below will generate a new structured scope and replace the legacy description on save.
          </div>
        )}
        <QuoteBuilder value={builder} onChange={setBuilder} serviceDaysCount={isCommercial ? commercialDetails.service_days.length : 0} />
        <AddressField label="Service address" value={serviceAddress} onChange={setServiceAddress} className="mt-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Field label="Preferred dates" value={preferredDates} onChange={setPreferredDates} />
          <Field label="Scheduled clean date" type="date" value={scheduledCleanDate} onChange={setScheduledCleanDate} />
        </div>
        <TextArea label="Notes" value={notes} onChange={setNotes} className="mt-4" ai="general" />
        <p className="text-xs text-sage-500 mt-1">Notes are for additional information only and do not affect the quote total.</p>
        {noteLooksLikePrice(notes) && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
            This note appears to contain a price. If it should be charged, add it as an item under “Additional items &amp; charges” so it’s included in the quote total.
          </p>
        )}
      </Section>

      {/* ── Section: Commercial details + scope (commercial only) ── */}
      {isCommercial && (
        <Section title="Commercial details" disabled={isLocked}>
          <div className="space-y-4">
            <CommercialDetailsSection
              value={commercialDetails}
              onChange={setCommercialDetails}
              disabled={isLocked}
            />
            <CommercialScopeBuilder
              rows={commercialScope}
              onChange={setCommercialScope}
              disabled={isLocked}
            />
            <CommercialPricingPreview
              details={commercialDetails}
              scope={commercialScope}
              onApplyToBasePrice={isLocked ? undefined : (price) => {
                // Always update the base price state — that's the source
                // of truth for finalPrice when override is off.
                setBasePrice(String(price))
                // If override is on, the displayed final price is driven
                // by override_price, not base_price. Update both so the
                // click never silently no-ops AND we don't force override
                // off (the operator chose to be in override mode).
                if (override.is_price_overridden) {
                  setOverride({ ...override, override_price: String(price) })
                }
              }}
              disabled={isLocked}
              pricingSettings={pricingSettings}
            />
          </div>
        </Section>
      )}

      {/* ── Section: Pricing ────────────────────────── */}
      <Section title="Pricing" disabled={isLocked}>
        {/* Final-price banner — always visible */}
        <div className="mb-4 bg-white rounded-xl border border-sage-100 p-4 flex items-center justify-between">
          <div>
            <span className="block text-xs font-medium text-sage-500 uppercase tracking-wide">Final price</span>
            {override.is_price_overridden && (
              <span className="text-[11px] text-amber-700 font-medium">Manual override applied</span>
            )}
          </div>
          <span className="text-2xl font-bold text-sage-800">
            {new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(finalPrice)}
          </span>
        </div>

        {eligible ? (
          <PricingSummary
            builder={builder}
            value={pricing}
            onChange={setPricing}
            savedBreakdown={savedBreakdown}
            readOnly={isLocked || override.is_price_overridden}
          />
        ) : (
          <Field
            label="Base price ($)"
            type="number"
            step="0.01"
            min="0"
            value={basePrice}
            onChange={(v) => {
              setBasePrice(v)
              // Ineligible non-commercial services (e.g. property management)
              // run in forced-override mode, where override_price — not the
              // base_price field — drives the saved + displayed price. Keep the
              // override in sync so editing this field actually persists.
              if (serviceSelected && !eligible && !isCommercial) {
                setOverride((prev) => ({ ...prev, is_price_overridden: true, override_price: v }))
              }
            }}
          />
        )}
        <div className="mt-4 max-w-sm">
          <Field
            label="Discount ($)"
            type="number"
            step="0.01"
            min="0"
            value={discount}
            onChange={setDiscount}
            disabled={isLocked || override.is_price_overridden}
          />
          {override.is_price_overridden && (
            <p className="mt-1 text-xs text-sage-500 italic">Discount doesn&apos;t apply to overridden prices.</p>
          )}
        </div>

        <OverridePanel
          value={override}
          onChange={(next) => {
            // For ineligible services, force is_price_overridden to stay true.
            // Commercial is excluded — it has its own pricing path and the
            // operator must be free to toggle override on and off.
            if (serviceSelected && !eligible && !isCommercial) next.is_price_overridden = true
            if (next.is_price_overridden && !override.is_price_overridden && !next.override_price) {
              next.override_price = engineResult?.calculated_price != null
                ? String(engineResult.calculated_price)
                : ''
            }
            setOverride(next)
          }}
          errors={overrideErrors}
          readOnly={isLocked}
        />

        <label className="flex items-center gap-3 mt-4 cursor-pointer">
          <button
            type="button"
            role="switch"
            aria-checked={gstIncluded}
            onClick={() => setGstIncluded(!gstIncluded)}
            className={clsx(
              'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors',
              gstIncluded ? 'bg-sage-500' : 'bg-gray-300',
            )}
          >
            <span
              className={clsx(
                'inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5',
                gstIncluded ? 'translate-x-[22px]' : 'translate-x-0.5',
              )}
            />
          </button>
          <span className="text-sm font-medium text-sage-800">GST included</span>
        </label>
        <p className="text-xs text-sage-500 mt-1.5">
          {gstIncluded
            ? 'Enter the final customer price, including GST. GST is shown extracted from that amount.'
            : 'Enter the price before GST. GST (15%) will be added to the total.'}
        </p>

        <div className="mt-4">
          <span className="block text-sm font-semibold text-sage-800 mb-1.5">Payment type</span>
          <div className="flex gap-3">
            <button type="button" onClick={() => setPaymentType('cash_sale')} className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-colors', paymentType === 'cash_sale' ? 'bg-sage-500 text-white' : 'bg-sage-100 text-sage-600 hover:bg-sage-200')}>Cash Sale</button>
            <button type="button" onClick={() => setPaymentType('on_account')} className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-colors', paymentType === 'on_account' ? 'bg-sage-500 text-white' : 'bg-sage-100 text-sage-600 hover:bg-sage-200')}>On Account</button>
          </div>
        </div>
      </Section>

      {/* ── Section: Additional items & charges ────────────────────────── */}
      <Section title="Additional items & charges" disabled={isLocked}>
        <p className="text-xs text-sage-500 mb-3 -mt-1">
          Add all separately charged products, services and expenses (skip bins, disposal fees, parking, materials, travel, extra services) as priced lines so they’re included in the quote total. They use the quote’s GST setting above.
        </p>
        {addons.length > 0 && (
          <div className="space-y-3 mb-4">
            {addons.map((a) => (
              <div key={a.key} className="rounded-lg border border-sage-100 bg-sage-50/40 p-3">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Item name (e.g. Skip bin)"
                      value={a.label}
                      onChange={(e) => updateAddon(a.key, 'label', e.target.value)}
                      className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="$0.00"
                      value={a.price}
                      onChange={(e) => updateAddon(a.key, 'price', e.target.value)}
                      className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAddon(a.key)}
                    className="mt-2.5 text-sage-400 hover:text-red-500 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Optional description (shown under the item on the quote)"
                  value={a.description}
                  onChange={(e) => updateAddon(a.key, 'description', e.target.value)}
                  className="mt-2 w-full rounded-lg border border-sage-200 px-4 py-2.5 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm resize-y"
                />
                <AiFieldTools value={a.description} onChange={(s) => updateAddon(a.key, 'description', s)} purpose="quote_description" />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addAddon}
          className="inline-flex items-center gap-2 text-sm font-medium text-sage-500 hover:text-sage-700 transition-colors"
        >
          <Plus size={16} />
          Add item
        </button>
      </Section>

      {/* ── Total ───────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-sage-100 p-5">
        <div className="flex items-center justify-between text-sm text-sage-600 mb-1">
          <span>Base price</span>
          <span>{formatNZD(base)}</span>
        </div>
        {addonsTotal > 0 && (
          <div className="flex items-center justify-between text-sm text-sage-600 mb-1">
            <span>Add-ons ({addons.filter((a) => a.label.trim()).length})</span>
            <span>{formatNZD(addonsTotal)}</span>
          </div>
        )}
        {disc > 0 && (
          <div className="flex items-center justify-between text-sm text-sage-600 mb-1">
            <span>Discount</span>
            <span>-{formatNZD(disc)}</span>
          </div>
        )}
        <div className="border-t border-sage-100 mt-3 pt-3 flex items-center justify-between">
          <span className="font-semibold text-sage-800">Total{gstIncluded ? ' (GST incl.)' : ' (excl. GST)'}</span>
          <span className="text-xl font-bold text-sage-800">{formatNZD(total)}</span>
        </div>
      </div>

      {/* ── Error / Success + Submit ────────────────── */}
      {error && (
        <p className="text-red-600 text-sm bg-red-50 rounded-lg px-4 py-3">{error}</p>
      )}
      {saved && (
        <p className="text-emerald-700 text-sm bg-emerald-50 rounded-lg px-4 py-3">Quote saved.</p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending || isLocked}
          className="bg-sage-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-sage-700 transition-colors disabled:opacity-50"
        >
          {isPending
            ? (willCreateNewVersion ? 'Creating new version…' : 'Saving…')
            : (willCreateNewVersion ? 'Save as new version' : 'Save Changes')}
        </button>
        <a href="/portal/quotes" className="text-sm text-sage-600 hover:text-sage-800 transition-colors">
          Back to quotes
        </a>
        {willCreateNewVersion && (
          <span className="text-xs text-sage-500 italic">
            {quote.status === 'accepted'
              ? `This quote was accepted — saving keeps v${quote.version_number ?? 1} as the accepted record and creates a new draft (v${(quote.version_number ?? 1) + 1}) to send for re-acceptance.`
              : `This quote has been sent — saving will create a new draft version (v${(quote.version_number ?? 1) + 1}).`}
          </span>
        )}
      </div>
    </form>
  )
}

// ── Form primitives ───────────────────────────────────────────

function Section({
  title,
  children,
  disabled = false,
}: {
  title: string
  children: React.ReactNode
  disabled?: boolean
}) {
  // fieldset[disabled] cascades to every native input/button inside, so a
  // single prop here is enough to lock down a whole section's controls
  // (QuoteBuilder, Field, Select, addon inputs, payment toggles, …).
  return (
    <fieldset disabled={disabled} className="contents">
      <legend className="text-lg font-semibold text-sage-800 mb-4">{title}</legend>
      {children}
    </fieldset>
  )
}

function Field({
  label,
  required,
  className,
  disabled,
  ...props
}: {
  label: string
  required?: boolean
  className?: string
  disabled?: boolean
  value: string
  onChange: (v: string) => void
  type?: string
  step?: string
  min?: string
  placeholder?: string
}) {
  const { value, onChange, ...rest } = props
  return (
    <label className={clsx('block', className)}>
      <span className="block text-sm font-semibold text-sage-800 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className={clsx(
          'w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm',
          disabled && 'opacity-60 cursor-not-allowed bg-sage-50',
        )}
        {...rest}
      />
    </label>
  )
}

function TextArea({
  label,
  value,
  onChange,
  className,
  ai,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  className?: string
  ai?: AiPurpose
}) {
  return (
    <label className={clsx('block', className)}>
      <span className="block text-sm font-semibold text-sage-800 mb-1.5">{label}</span>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm resize-y"
      />
      {ai && <AiFieldTools value={value} onChange={onChange} purpose={ai} />}
    </label>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select…',
  disabled,
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <label className={clsx('block', className)}>
      <span className="block text-sm font-semibold text-sage-800 mb-1.5">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={clsx(
            'w-full appearance-none rounded-lg border border-sage-200 px-4 py-3 pr-10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent',
            disabled ? 'text-sage-400 bg-sage-50 cursor-not-allowed' : 'text-sage-800',
          )}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-sage-400 pointer-events-none" />
      </div>
    </label>
  )
}
