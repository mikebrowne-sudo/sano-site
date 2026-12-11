// PURE: the plain-English wording and next steps for each task, shared by the
// Accounts to-do list, the task pages and the return bar. Written for Carol:
// what to do, why it's on the list, the best next step, and the alternatives.

import type { AccountsTask, TaskKind } from './types'
import { RETURN_PARAM, taskRecordPath } from './links'

/** Shown once a reminder or statement is sent from a chase task. */
export const CHASE_NEXT_STEP = 'Done for now — it waits 7 days (reminders go at least a week apart) and comes back to the list by itself if they haven’t paid. Promised to pay on a set date? Tap Follow up later below.'

/** "1 reminder", "2 statements", "1 reminder and 1 statement" — or null when nothing has been sent. */
export function chasedSummary(reminders: number, statements = 0): string | null {
  const part = (n: number, w: string) => (n > 0 ? `${n} ${w}${n === 1 ? '' : 's'}` : null)
  const parts = [part(reminders, 'reminder'), part(statements, 'statement')].filter(Boolean)
  return parts.length ? parts.join(' and ') : null
}

export interface TaskStep { label: string; href: string; hint?: string }

export interface TaskDescription {
  /** List row headline, e.g. "JOB-0316 · Barfoot & Thompson - Ellerslie". */
  title: string
  /** List row detail line. */
  line: string
  amount: number | null
  /** "Invoice this job". */
  what: string
  /** Why the system listed it. */
  why: string
  primary: TaskStep
  others: TaskStep[]
}

export const KIND_TITLES: Record<TaskKind, string> = {
  send_draft: 'Send draft invoices',
  invoice_job: 'Invoice finished jobs',
  chase_overdue: 'Chase overdue payments',
  confirm_job: 'Confirm these jobs happened',
  maybe_billed: 'Might already be billed',
  payment_not_found: 'Marked paid — payment not found',
}

const fmtDate = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})
const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`
const ago = (n: number) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`)
const withReturn = (path: string) => `${path}${path.includes('?') ? '&' : '?'}${RETURN_PARAM}`
/** The street part of an address — what invoice search matches best. */
/** Customers without a client record are keyed by name — they can't have a statement. */
const hasClientRecord = (clientKey: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientKey)
const street = (address: string | null) => (address ?? '').split(',')[0].trim()

export function describeTask(t: AccountsTask): TaskDescription {
  const record = withReturn(taskRecordPath(t))
  switch (t.kind) {
    case 'send_draft': {
      const d = t.draft
      return {
        title: `${d.invoiceNumber} · ${d.clientName}`,
        line: [d.address, d.recurring ? 'monthly contract' : null, `work done ${fmtDate(d.workDate)} (${ago(d.daysPast)})`].filter(Boolean).join(' · '),
        amount: d.total,
        what: 'Send this invoice',
        why: `${d.recurring ? 'This monthly-contract invoice' : 'The invoice'} was made but never sent, so the customer hasn’t been billed.`,
        primary: { label: 'Review and send', href: record, hint: 'Check the price, date and address, then tap Send.' },
        others: d.jobId ? [{ label: 'Open the job', href: withReturn(`/portal/jobs/${d.jobId}`) }] : [],
      }
    }
    case 'invoice_job': {
      const j = t.job
      const needsPrice = j.jobPrice == null
      return {
        title: `${j.jobNumber} · ${j.clientName}`,
        line: [j.address, `cleaned ${fmtDate(j.scheduledDate)} (${ago(j.daysPast)})`].filter(Boolean).join(' · '),
        amount: j.jobPrice,
        what: 'Invoice this job',
        why: `The clean on ${fmtDate(j.scheduledDate)} was marked done, but there’s no invoice yet.`,
        primary: needsPrice
          ? { label: 'Add the price first', href: withReturn(`/portal/jobs/${j.id}/edit`), hint: 'The job has no price. Add it, then tap Create invoice on the job.' }
          : { label: 'Open the job to invoice it', href: record, hint: 'Tap Create invoice, check it, then tap Send.' },
        others: [
          { label: 'It was free — mark No charge', href: record, hint: 'Family, a re-clean or a test? Tap No charge on the job.' },
        ],
      }
    }
    case 'chase_overdue': {
      const c = t.customer
      const n = c.invoices.length
      const call = c.callPhone ?? c.clientPhone
      const others: TaskStep[] = []
      if (call) others.push({ label: `Call ${c.callName ?? c.clientName} — ${call}`, href: `tel:${call.replace(/[^\d+]/g, '')}` })
      const statement = n > 1 && hasClientRecord(c.clientKey)
      if (statement) others.push({ label: 'Send a reminder for one invoice', href: withReturn(`/portal/invoices/${c.invoices[0].invoiceId}`) })
      const chased = chasedSummary(c.remindersSent, c.statementsSent)
      return {
        title: c.clientName,
        line: `${n} invoice${n === 1 ? '' : 's'} · oldest ${days(c.oldestDays)} late${chased ? ` · ${chased} sent` : ''}`,
        amount: c.total,
        what: n === 1 ? 'Chase this payment' : 'Chase these payments',
        why: `${n === 1 ? 'This invoice is' : `${n} invoices are`} past the due date — the oldest by ${days(c.oldestDays)}.${chased ? '' : ' No reminder has been sent yet.'}`,
        primary: statement
          ? { label: 'Send one statement for all of them', href: withReturn(`/portal/clients/${c.clientKey}/statement`), hint: 'One email listing every invoice they owe, with a Pay Now link.' }
          : { label: n === 1 ? 'Send a reminder' : 'Send a reminder for the oldest invoice', href: withReturn(`/portal/invoices/${c.invoices[0].invoiceId}`), hint: 'The reminder wording steps up each time it’s sent.' },
        others,
      }
    }
    case 'confirm_job': {
      const j = t.job
      return {
        title: `${j.jobNumber} · ${j.clientName}`,
        line: [j.address, `booked for ${fmtDate(j.scheduledDate)} (${ago(j.daysPast)})`].filter(Boolean).join(' · '),
        amount: j.jobPrice,
        what: 'Check this job happened',
        why: `It was booked for ${fmtDate(j.scheduledDate)} but never marked done, so it can’t be invoiced.`,
        primary: { label: 'Open the job', href: record, hint: 'If it happened, tap Mark complete — then it’s ready to invoice.' },
        others: [
          { label: 'It moved — change the date', href: withReturn(`/portal/jobs/${j.id}/edit`) },
          { label: 'It didn’t happen or is a duplicate — archive it', href: record, hint: 'Tap Archive job on the job.' },
        ],
      }
    }
    case 'maybe_billed': {
      const j = t.job
      const s = street(j.address)
      return {
        title: `${j.jobNumber} · ${j.clientName}`,
        line: [j.address, `cleaned ${fmtDate(j.scheduledDate)} (${ago(j.daysPast)})`].filter(Boolean).join(' · '),
        amount: j.jobPrice,
        what: 'Check this isn’t already billed',
        why: 'This job’s invoice was archived — usually because it was a duplicate. The clean may already be billed on another invoice, so check before invoicing.',
        primary: s
          ? { label: 'Search invoices for this address', href: `/portal/invoices?q=${encodeURIComponent(s)}`, hint: 'Look for a sent or paid invoice around the same date.' }
          : { label: 'Open the job', href: record },
        others: [
          { label: 'Already billed — archive the job', href: record, hint: 'Tap Archive job on the job: it’s a duplicate.' },
          { label: 'Not billed — invoice it', href: record, hint: 'Tap Create invoice on the job, check it, then Send.' },
        ],
      }
    }
    case 'payment_not_found': {
      const p = t.payment
      return {
        title: `${p.invoiceNumber} · ${p.clientName}`,
        line: [p.address, p.datePaid ? `marked paid ${fmtDate(p.datePaid)}` : 'marked paid', p.neverIssued ? 'never sent to the customer' : null].filter(Boolean).join(' · '),
        amount: p.total,
        what: 'Find this payment',
        why: `It’s marked paid${p.datePaid ? ` on ${fmtDate(p.datePaid)}` : ''}, but no matching payment reached the business bank account and no card payment was found.`,
        primary: { label: 'Open the invoice', href: record, hint: 'Paid in cash or to a personal account? Tap Paid outside the bank…. Not paid? Tap Mark as unpaid.' },
        others: [
          { label: 'Look for it in the bank', href: '/portal/finance/reconcile', hint: 'Check the unmatched bank lines for this amount.' },
        ],
      }
    }
  }
}
