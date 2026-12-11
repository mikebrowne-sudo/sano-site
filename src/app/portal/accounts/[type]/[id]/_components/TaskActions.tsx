'use client'

// The buttons on an Accounts to-do task. Each calls one centre action
// (accounts/_actions.ts). On success the page refreshes from live records:
// a sorted task turns into "already sorted + next task", and a job confirmed
// as done turns straight into "Invoice this job". Choices that need a reason
// open inline (no pop-ups); nothing happens without a tap.

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, Clock, Landmark, Link2, Loader2 } from 'lucide-react'
import {
  archiveJobWithReason, clearFollowUp, confirmJobHappened, createInvoiceForTask, linkCoveringInvoice, markNoCharge, matchBankPayment,
  setFollowUp, type TaskActionResult,
} from '@/app/portal/accounts/_actions'
import { ARCHIVE_REASONS, NO_CHARGE_REASONS, type Reason } from '@/lib/accounts-tasks/reasons'
import type { BankCandidate, CoverCandidate } from '@/lib/accounts-tasks/candidates'

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)
const fmtDate = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const PRIMARY = 'flex w-full items-center justify-center gap-2 rounded-lg bg-sage-600 hover:bg-sage-700 text-white font-semibold px-4 py-3.5 text-base transition-colors disabled:opacity-50'
const SECONDARY = 'inline-flex items-center justify-center gap-2 rounded-lg border border-sage-300 bg-white hover:bg-sage-50 text-sage-800 font-medium px-4 py-2.5 text-sm transition-colors disabled:opacity-50'

function useTaskAction() {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<{ text: string; href?: string; hrefLabel?: string } | null>(null)
  function run(fn: () => Promise<TaskActionResult>) {
    setError(null)
    setNotice(null)
    start(async () => {
      const r = await fn()
      if ('error' in r) { setError({ text: r.error, href: r.href, hrefLabel: r.hrefLabel }); return }
      setNotice(r.message)
      if (r.href) router.push(r.href)
      else router.refresh()
    })
  }
  return { pending, notice, error, run }
}

function Feedback({ notice, error }: { notice: string | null; error: { text: string; href?: string; hrefLabel?: string } | null }) {
  if (notice) {
    return <p className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /> {notice}</p>
  }
  if (error) {
    return (
      <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
        {error.text}
        {error.href && <Link href={error.href} className="ml-1 font-medium underline">{error.hrefLabel ?? 'Open it'}</Link>}
      </div>
    )
  }
  return null
}

function Option({ title, hint, children, defaultOpen = false }: { title: string; hint?: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group border-t border-gray-100" open={defaultOpen}>
      <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-2">
        <span>
          <span className="block text-sm font-medium text-sage-800">{title}</span>
          {hint && <span className="block text-xs text-sage-500">{hint}</span>}
        </span>
        <ChevronDown size={16} className="text-sage-500 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  )
}

function ReasonPicker({ reasons, defaultKey, confirmLabel, pending, onConfirm }: {
  reasons: Reason[]; defaultKey?: string; confirmLabel: string; pending: boolean
  onConfirm: (key: string, note: string) => void
}) {
  const [key, setKey] = useState(defaultKey ?? '')
  const [note, setNote] = useState('')
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-sage-500">Why?</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {reasons.map((r) => (
          <label key={r.key} className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm cursor-pointer ${key === r.key ? 'border-sage-500 bg-sage-50 text-sage-900' : 'border-gray-200 text-sage-700'}`}>
            <input type="radio" name="reason" value={r.key} checked={key === r.key} onChange={() => setKey(r.key)} className="accent-sage-600" />
            {r.label}
          </label>
        ))}
      </div>
      <input
        type="text" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300}
        placeholder={key === 'other' ? 'Say why (needed for Other)' : 'Note (optional)'}
        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"
      />
      <button type="button" disabled={pending || !key} onClick={() => onConfirm(key, note)} className={SECONDARY}>
        {pending && <Loader2 size={15} className="animate-spin" />} {confirmLabel}
      </button>
    </div>
  )
}

function CoverList({ jobId, candidates, pending, onLink }: {
  jobId: string; candidates: CoverCandidate[]; pending: boolean; onLink: (invoiceId: string) => void
}) {
  if (candidates.length === 0) {
    return <p className="text-sm text-sage-600">No live invoices for this customer within 3 weeks of the clean.</p>
  }
  return (
    <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
      {candidates.map((c) => (
        <li key={c.invoiceId} className="px-3 py-3 text-sm">
          <div className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <Link href={`/portal/invoices/${c.invoiceId}?from=accounts`} className="font-medium text-sage-800 underline">{c.invoiceNumber}</Link>
              <span className="text-sage-600"> · {c.status} · {fmtDate(c.date)}{c.daysApart ? ` (${c.daysApart} day${c.daysApart === 1 ? '' : 's'} apart)` : ' (same day)'}</span>
              {c.address && <span className="block text-xs text-sage-500 truncate">{c.address}{c.sameAddress ? ' · same address' : ''}</span>}
            </span>
            <span className="tabular-nums font-medium text-sage-800 whitespace-nowrap">{money(c.total)}</span>
          </div>
          {c.linkedJobId && c.linkedJobId !== jobId ? (
            <p className="mt-2 text-xs text-amber-800 bg-amber-50 rounded px-2 py-1">
              Already covers {c.linkedJobNumber ?? 'another job'} — if it’s the same clean, this job is a duplicate: archive it below.
            </p>
          ) : (
            <button type="button" disabled={pending} onClick={() => onLink(c.invoiceId)} className={`${SECONDARY} mt-2`}>
              <Link2 size={15} /> This invoice covers it
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

export function JobActions({ jobId, kind, hasPrice, editHref, candidates }: {
  jobId: string
  kind: 'invoice_job' | 'confirm_job' | 'maybe_billed'
  hasPrice: boolean
  editHref: string
  candidates: CoverCandidate[] | null
}) {
  const { pending, notice, error, run } = useTaskAction()
  const [notCovered, setNotCovered] = useState(false)
  const link = (invoiceId: string) => {
    if (!window.confirm('Link this invoice to the job? It then counts as the job’s bill.')) return
    run(() => linkCoveringInvoice(jobId, invoiceId))
  }
  const noCharge = (
    <Option title="It was free — mark No charge" hint="Family, a re-clean or a test. It won’t be billed or chased.">
      <ReasonPicker reasons={NO_CHARGE_REASONS} confirmLabel="Mark No charge" pending={pending} onConfirm={(k, n) => run(() => markNoCharge(jobId, k, n))} />
    </Option>
  )
  const archive = (title: string, hint: string, defaultKey?: string) => (
    <Option title={title} hint={hint}>
      <ReasonPicker reasons={ARCHIVE_REASONS} defaultKey={defaultKey} confirmLabel="Archive the job" pending={pending} onConfirm={(k, n) => run(() => archiveJobWithReason(jobId, k, n))} />
    </Option>
  )
  const addPrice = <Link href={editHref} className={PRIMARY}>Add the price first <ArrowRight size={18} /></Link>

  return (
    <div>
      <div className="px-5 pb-4">
        {kind === 'confirm_job' && (
          <button type="button" disabled={pending} onClick={() => run(() => confirmJobHappened(jobId))} className={PRIMARY}>
            {pending ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />} Yes, it happened
          </button>
        )}
        {kind === 'invoice_job' && (hasPrice
          ? (
            <button type="button" disabled={pending} onClick={() => run(() => createInvoiceForTask(jobId))} className={PRIMARY}>
              {pending && <Loader2 size={18} className="animate-spin" />} Create the invoice
            </button>
          )
          : addPrice)}
        {kind === 'maybe_billed' && (
          <div>
            <p className="text-sm font-semibold text-sage-800 mb-2">Does one of these invoices already cover this clean?</p>
            <CoverList jobId={jobId} candidates={candidates ?? []} pending={pending} onLink={link} />
            {candidates === null && <p className="text-sm text-red-700">Couldn’t look up possible invoices — use Search invoices below.</p>}
          </div>
        )}
        {kind === 'confirm_job' && <p className="text-xs text-sage-500 text-center mt-2">Marks the job done — then it’s ready to invoice.</p>}
        {kind === 'invoice_job' && hasPrice && <p className="text-xs text-sage-500 text-center mt-2">Makes the invoice and opens it — check it, then tap Send.</p>}
        <Feedback notice={notice} error={error} />
      </div>

      <div className="border-t border-gray-100">
        <p className="px-4 pt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-500">Other options</p>
        {kind === 'confirm_job' && (
          <>
            <div className="px-4 py-3"><Link href={editHref} className="text-sm font-medium text-sage-800 underline">It moved — change the date</Link></div>
            {archive('It didn’t happen or is a duplicate — archive it', 'It comes off every list. It can be restored later.')}
          </>
        )}
        {kind === 'invoice_job' && (
          <>
            <Option title="It’s already billed — find the invoice" hint="Live invoices for this customer within 3 weeks of the clean.">
              <CoverList jobId={jobId} candidates={candidates ?? []} pending={pending} onLink={link} />
            </Option>
            {noCharge}
          </>
        )}
        {kind === 'maybe_billed' && (
          <>
            <Option title="Not billed — invoice it" hint="Only once you’re sure no other invoice covers this clean.">
              {hasPrice ? (
                <div className="space-y-2">
                  <label className="flex items-start gap-2 text-sm text-sage-800">
                    <input type="checkbox" checked={notCovered} onChange={(e) => setNotCovered(e.target.checked)} className="mt-1 accent-sage-600" />
                    No other invoice covers this clean
                  </label>
                  <button type="button" disabled={pending || !notCovered} onClick={() => run(() => createInvoiceForTask(jobId, { notCoveredConfirmed: true }))} className={SECONDARY}>
                    {pending && <Loader2 size={15} className="animate-spin" />} Create the invoice
                  </button>
                </div>
              ) : (
                <Link href={editHref} className="text-sm font-medium text-sage-800 underline">The job has no price — add it first</Link>
              )}
            </Option>
            {archive('It’s a duplicate — archive the job', 'Another job or invoice already covers this clean.', 'duplicate')}
            {noCharge}
          </>
        )}
      </div>
    </div>
  )
}

export function BankMatchList({ invoiceId, invoiceNumber, amount, candidates, testMode }: {
  invoiceId: string; invoiceNumber: string
  /** What will be matched: the amount still unmatched on the invoice. */
  amount: number
  candidates: BankCandidate[] | null; testMode: boolean
}) {
  const { pending, notice, error, run } = useTaskAction()
  if (testMode) {
    return <p className="text-xs text-sage-500">Bank matching is off for test records — test invoices are never matched to real bank payments.</p>
  }
  if (candidates === null) return <p className="text-sm text-red-700">Couldn’t check the bank for this one. Try Reports → Reconcile.</p>
  if (candidates.length === 0) return <p className="text-sm text-sage-600">No unmatched bank payment for this amount around that date.</p>
  return (
    <div>
      <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
        {candidates.slice(0, 5).map((b) => (
          <li key={b.id} className="px-3 py-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="font-medium text-sage-800">{fmtDate(b.date)}</span>
                <span className="block text-xs text-sage-600 truncate">{[b.payee, b.memo].filter(Boolean).join(' · ') || 'No payee details'}</span>
              </span>
              <span className="tabular-nums font-medium text-sage-800 whitespace-nowrap">{money(Math.abs(b.amount))}</span>
            </div>
            <button
              type="button" disabled={pending}
              onClick={() => {
                if (!window.confirm(`Match ${money(amount)} from the bank payment on ${fmtDate(b.date)} to ${invoiceNumber}?`)) return
                run(() => matchBankPayment(invoiceId, b.id))
              }}
              className={`${SECONDARY} mt-2`}
            >
              <Landmark size={15} /> That’s the payment — match it
            </button>
          </li>
        ))}
      </ul>
      <Feedback notice={notice} error={error} />
    </div>
  )
}

// ─────────────────────────── Follow up later ───────────────────────────

const fmtDay = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export interface FollowUpChoices {
  /** Tomorrow · Monday · In a week — worked out on the server in NZ time. */
  picks: Array<{ label: string; date: string }>
  minDate: string
  maxDate: string
}

/** Park the task until a date. Max 30 days; the note is optional. */
function FollowUpForm({ taskKey, choices, test, submitLabel }: { taskKey: string; choices: FollowUpChoices; test: boolean; submitLabel?: string }) {
  const { pending, notice, error, run } = useTaskAction()
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  return (
    <div>
      <p className="text-xs font-medium text-sage-700 mb-2">Bring it back on</p>
      <div className="flex flex-wrap gap-2">
        {choices.picks.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setDate(p.date)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${date === p.date ? 'border-sage-600 bg-sage-600 text-white' : 'border-sage-300 bg-white text-sage-800 hover:bg-sage-50'}`}
          >
            {p.label} <span className={`text-xs ${date === p.date ? 'text-sage-100' : 'text-sage-500'}`}>{fmtDay(p.date)}</span>
          </button>
        ))}
      </div>
      <label className="block mt-3 text-xs font-medium text-sage-700">
        Or pick a date (up to 30 days)
        <input
          type="date"
          value={date}
          min={choices.minDate}
          max={choices.maxDate}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
        />
      </label>
      <label className="block mt-3 text-xs font-medium text-sage-700">
        Note (optional)
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder="e.g. Promised to pay on Friday · Waiting to hear from Mike"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
        />
      </label>
      <button
        type="button"
        disabled={pending || !date}
        onClick={() => run(() => setFollowUp(taskKey, date, note, test))}
        className={`${SECONDARY} mt-3 w-full`}
      >
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Clock size={16} />}
        {date ? `${submitLabel ?? 'Park it until'} ${fmtDay(date)}` : 'Pick a date first'}
      </button>
      <Feedback notice={notice} error={error} />
    </div>
  )
}

/** "Follow up later" option on an overdue-customer or payment-not-found task. */
export function FollowUpLater({ taskKey, choices, test }: { taskKey: string; choices: FollowUpChoices; test: boolean }) {
  return (
    <div className="mx-5 mb-5 rounded-lg border border-gray-100">
      <Option title="Follow up later" hint="Promised to pay, or waiting to hear back? Park it until a date — it comes back by itself.">
        <FollowUpForm taskKey={taskKey} choices={choices} test={test} />
      </Option>
    </div>
  )
}

/** On a parked task: when it's back, the note, and a way to bring it back now or move the date. */
export function WaitingBanner({ taskKey, on, note, setBy, setAt, choices, test }: {
  taskKey: string; on: string; note: string | null; setBy: string | null; setAt: string
  choices: FollowUpChoices; test: boolean
}) {
  const { pending, notice, error, run } = useTaskAction()
  return (
    <div className="mb-4 rounded-xl border border-sage-200 bg-sage-50">
      <div className="px-4 py-3">
        <p className="flex items-center gap-2 font-semibold text-sage-800"><Clock size={16} /> Waiting to follow up — back on {fmtDay(on)}</p>
        {note && <p className="mt-1 text-sm text-sage-700">“{note}”</p>}
        <p className="mt-1 text-xs text-sage-500">Parked{setBy ? ` by ${setBy}` : ''} on {new Date(setAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'Pacific/Auckland' })}. It comes back sooner if another invoice goes overdue or the amount goes up.</p>
        <button type="button" disabled={pending} onClick={() => run(() => clearFollowUp(taskKey))} className={`${SECONDARY} mt-3`}>
          {pending ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />} Bring it back now
        </button>
        <Feedback notice={notice} error={error} />
      </div>
      <Option title="Change the date">
        <FollowUpForm taskKey={taskKey} choices={choices} test={test} submitLabel="Move it to" />
      </Option>
    </div>
  )
}

/** On a task that's come back from Waiting: why, the note left with it, and a way to clear it. */
export function ReturnedBanner({ taskKey, text, note }: { taskKey: string; text: string; note: string | null }) {
  const { pending, notice, error, run } = useTaskAction()
  return (
    <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="flex items-center gap-2 font-semibold"><Clock size={15} /> {text}</p>
      {note && <p className="mt-1">“{note}”</p>}
      <button type="button" disabled={pending} onClick={() => run(() => clearFollowUp(taskKey))} className="mt-2 text-xs font-medium underline disabled:opacity-50">
        {pending ? 'Clearing…' : 'Clear this note'}
      </button>
      <Feedback notice={notice} error={error} />
    </div>
  )
}
