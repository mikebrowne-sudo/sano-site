// Accounts to-do email — Monday + Thursday mornings to Carol (and Mike).
// PURE (no I/O) so it's testable; the daily cron loads the data and sends.
//
// Written for Carol: every section says, in plain steps, exactly what to tap.
// It's built fresh from live portal data each time, so it IS the follow-up
// list — anything sorted drops off the next email by itself.
//
// Sections, most urgent money first:
//   1. Chase overdue money          (lib/overdue-chase)
//   2. Send these draft invoices    (lib/unbilled-jobs: invoice_draft)
//   3. Invoice these finished jobs  (not_invoiced)
//   4. Check these jobs happened    (not_done)
//   5. Check before invoicing       (check_archived — may already be billed)
//   6. Marked paid, no money found  (lib/paid-without-money)

import { EMAIL_MIN_DAYS, type UnbilledJob, type UnbilledStage } from './unbilled-jobs'
import type { OverdueClientGroup } from './overdue-chase'
import type { PaidNoMoney } from './paid-without-money'

export const ACCOUNTS_TODO_RECIPIENTS = ['carol@sano.nz', 'michael@sano.nz']

/** NZ weekdays the email goes out (0 = Sunday): Monday + Thursday. */
export const ACCOUNTS_TODO_WEEKDAYS = [1, 4]

export interface AccountsTodoInput {
  overdue: OverdueClientGroup[]
  unbilled: UnbilledJob[]
  paidNoMoney: PaidNoMoney[]
  siteUrl: string
  /** NZ date, YYYY-MM-DD. */
  today: string
}

interface Section {
  title: string
  intro: string
  steps: string[]
  items: Array<{ href: string; label: string; detail: string; amount: string }>
}

const esc = (s: string) => s
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)

const fmtDate = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})

const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`

const JOB_SECTIONS: Array<{ stage: UnbilledStage; title: string; intro: string; steps: string[] }> = [
  {
    stage: 'invoice_draft',
    title: 'Send these draft invoices',
    intro: 'The invoice has been made but never sent, so the customer hasn’t been billed.',
    steps: [
      'Open the invoice (click its number below).',
      'Check the price, date and address are right.',
      'Tap Send.',
    ],
  },
  {
    stage: 'not_invoiced',
    title: 'Invoice these finished jobs',
    intro: 'The clean is done but there is no invoice yet.',
    steps: [
      'Open the job (click its number below).',
      'Tap Create invoice. If it says to set a job price, edit the job and add the price first.',
      'Check the invoice, then tap Send.',
      'Was the clean free (family, a re-clean, a test)? Tap No charge on the job instead — it then drops off this list.',
    ],
  },
  {
    stage: 'not_done',
    title: 'Check these jobs happened',
    intro: 'The date has passed but the job was never marked done, so it can’t be invoiced yet.',
    steps: [
      'Check with the cleaner that the clean happened.',
      'If it did: open the job, tap Mark complete, then Create invoice and Send.',
      'If it was moved: edit the job and change the date.',
      'If it was cancelled or is a duplicate: tap Archive job.',
    ],
  },
  {
    stage: 'check_archived',
    title: 'Check before invoicing — these may already be billed',
    intro: 'Each job’s invoice was archived (usually because it was a duplicate). Don’t create a new invoice straight away — the clean may already have been billed on another invoice.',
    steps: [
      'Go to Invoices and search for the address.',
      'If a sent or paid invoice already covers this clean (same address, around the same date): open the job and tap Archive job — the job is a duplicate.',
      'If nothing covers it: open the job, tap Create invoice, check it and tap Send.',
      'Not sure? Leave it and ask Mike.',
    ],
  },
]

export function buildAccountsTodoEmail(input: AccountsTodoInput): { subject: string; html: string; text: string; count: number } | null {
  const base = input.siteUrl.replace(/\/$/, '')
  const jobs = input.unbilled.filter((j) => j.daysPast >= EMAIL_MIN_DAYS)
  const sections: Section[] = []

  if (input.overdue.length > 0) {
    sections.push({
      title: 'Chase overdue money',
      intro: 'These customers are past their due date. One line per customer — biggest amount first.',
      steps: [
        'Ring the person listed (or the office number).',
        'Ask when it will be paid. If they say it’s already paid, get the date and amount and tell Mike so he can find it in the bank.',
        'If they need the invoice again: open it and tap Send … reminder. To remind several at once: Alerts → Overdue invoices → tick them → Send reminders.',
      ],
      items: input.overdue.map((g) => {
        const first = g.invoices[0]
        const who = g.callName
          ? `Call ${g.callName}${g.callPhone ? ` ${g.callPhone}` : ''}${g.clientPhone && g.clientPhone !== g.callPhone ? ` (office ${g.clientPhone})` : ''}`
          : (g.clientPhone ? `Call ${g.clientPhone}` : 'No phone on file — email them')
        const list = g.invoices.map((i) => `${i.invoiceNumber} ${money(i.amount)} (${days(i.daysOverdue)} late)`).join(', ')
        return {
          href: `${base}/portal/invoices/${first.invoiceId}`,
          label: g.clientName,
          detail: `${who}. ${list}.${g.remindersSent > 0 ? ` Reminders already sent: ${g.remindersSent}.` : ''}`,
          amount: money(g.total),
        }
      }),
    })
  }

  for (const def of JOB_SECTIONS) {
    const rows = jobs.filter((j) => j.stage === def.stage)
    if (rows.length === 0) continue
    sections.push({
      title: def.title,
      intro: def.intro,
      steps: def.steps,
      items: rows.map((j) => ({
        href: def.stage === 'invoice_draft' && j.invoiceId ? `${base}/portal/invoices/${j.invoiceId}` : `${base}/portal/jobs/${j.id}`,
        label: j.invoiceNumber ?? j.jobNumber,
        detail: `${j.clientName} · ${j.address ?? 'no address'} · ${j.stage === 'not_done' ? 'booked for' : 'cleaned'} ${fmtDate(j.scheduledDate)} (${days(j.daysPast)} ago)`,
        amount: j.jobPrice != null ? money(j.jobPrice) : 'no price',
      })),
    })
  }

  if (input.paidNoMoney.length > 0) {
    sections.push({
      title: 'Marked paid, but no money in the bank',
      intro: 'These invoices say paid, but the payment never showed up in the business bank account.',
      steps: [
        'Find out how it was paid — ask Mike first, then the customer if needed.',
        'Paid in cash or into a personal account: open the invoice, tap Paid outside the bank…, choose how, and Save.',
        'Not paid: open the invoice and tap Mark as unpaid. It then shows as owing so it can be chased. (If it was never sent, it goes back to a draft — tap Send.)',
      ],
      items: input.paidNoMoney.map((p) => ({
        href: `${base}/portal/invoices/${p.invoiceId}`,
        label: p.invoiceNumber,
        detail: `${p.clientName}${p.clientPhone ? ` (${p.clientPhone})` : ''} · ${p.address ?? 'no address'} · marked paid ${p.datePaid ? fmtDate(p.datePaid) : '(no date)'}${p.neverIssued ? ' · never sent to the customer' : ''}`,
        amount: money(p.total),
      })),
    })
  }

  const count = sections.reduce((n, s) => n + s.items.length, 0)
  if (count === 0) return null

  const overdueTotal = input.overdue.reduce((s, g) => s + g.total, 0)
  const jobsToBill = jobs.length
  const summaryBits = [
    input.overdue.length ? `${money(overdueTotal)} overdue from ${input.overdue.length} customer${input.overdue.length === 1 ? '' : 's'}` : '',
    jobsToBill ? `${jobsToBill} job${jobsToBill === 1 ? '' : 's'} to bill or check` : '',
    input.paidNoMoney.length ? `${input.paidNoMoney.length} payment${input.paidNoMoney.length === 1 ? '' : 's'} to check` : '',
  ].filter(Boolean)

  const subject = `Accounts to-do (${fmtDate(input.today)}): ${count} thing${count === 1 ? '' : 's'} to sort`

  const htmlSections = sections.map((s, idx) => `
    <h2 style="margin:28px 0 4px;font-size:17px;color:#1f2937">${idx + 1}. ${esc(s.title)} (${s.items.length})</h2>
    <p style="margin:0 0 8px;color:#374151">${esc(s.intro)}</p>
    <div style="background:#f4f7f4;border-radius:8px;padding:10px 14px;margin:0 0 10px">
      <p style="margin:0 0 4px;font-weight:bold;color:#3d5a45">What to do</p>
      <ol style="margin:0;padding-left:20px;color:#1f2937">${s.steps.map((st) => `<li style="margin:2px 0">${esc(st)}</li>`).join('')}</ol>
    </div>
    <table style="border-collapse:collapse;font-size:13px;width:100%">${s.items.map((it) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;white-space:nowrap;vertical-align:top"><a href="${esc(it.href)}" style="color:#3d5a45;font-weight:bold">${esc(it.label)}</a></td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;vertical-align:top">${esc(it.detail)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;vertical-align:top">${esc(it.amount)}</td>
      </tr>`).join('')}
    </table>`).join('')

  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;max-width:780px;line-height:1.45">
      <p>Hi Carol,</p>
      <p>Here’s what needs sorting in the accounts: <strong>${esc(summaryBits.join(' · '))}</strong>.</p>
      <p style="color:#6b7280;font-size:13px">Click any number to open it in the portal. Once something is sorted it disappears from the next email by itself — there’s no list to tick off.</p>
      ${htmlSections}
      <p style="margin-top:28px;color:#6b7280;font-size:13px">This email comes every Monday and Thursday morning. The same lists are always in the portal under <a href="${esc(base)}/portal/alerts" style="color:#3d5a45">Alerts</a>. Jobs only show here once they’re ${EMAIL_MIN_DAYS}+ days past.</p>
    </div>`

  const text = [
    'Hi Carol,',
    '',
    `Here’s what needs sorting in the accounts: ${summaryBits.join(' · ')}.`,
    'Once something is sorted it disappears from the next email by itself.',
    ...sections.flatMap((s, idx) => [
      '',
      `${idx + 1}. ${s.title.toUpperCase()} (${s.items.length})`,
      s.intro,
      'What to do:',
      ...s.steps.map((st, i) => `  ${i + 1}) ${st}`),
      ...s.items.map((it) => `- ${it.label} — ${it.detail} — ${it.amount}\n  ${it.href}`),
    ]),
    '',
    `Everything is also in the portal: ${base}/portal/alerts`,
  ].join('\n')

  return { subject, html, text, count }
}
