// Accounts to-do email — Monday + Thursday mornings to Carol (and Mike), plus
// "Email it now". PURE (no I/O): takes the shared task list
// (lib/accounts-tasks), so the email and the portal list never disagree.
//
// Written for Carol: grouped into Ready to do / To check, each section says in
// plain steps exactly what to tap, and every item links straight to it. It's
// rebuilt from live records each time — anything sorted drops off by itself.
//
// Never a false all-clear: if part of the list couldn't load, the email says
// so; if none of it could, a short "couldn't be built" email goes to Mike.

import { EMAIL_MIN_DAYS } from './unbilled-jobs'
import { ACCOUNTS_LIST_PATH, taskPath } from './accounts-tasks/links'
import { KIND_ORDER } from './accounts-tasks/classify'
import { returnedNote } from './accounts-tasks/followups'
import { OLD_TASK_DAYS, type AccountsTask, type AccountsTaskList, type TaskKind } from './accounts-tasks/types'

export const ACCOUNTS_TODO_RECIPIENTS = ['carol@sano.nz', 'michael@sano.nz']
/** Who hears when the list can't be built at all. */
export const ACCOUNTS_TODO_FAILURE_RECIPIENTS = ['michael@sano.nz']

/** NZ weekdays the email goes out (0 = Sunday): Monday + Thursday. */
export const ACCOUNTS_TODO_WEEKDAYS = [1, 4]

export interface AccountsTodoInput {
  list: AccountsTaskList
  siteUrl: string
}

export interface AccountsTodoEmail {
  subject: string
  html: string
  text: string
  /** Items listed (old records not included). */
  count: number
  to: string[]
  /** True for the "couldn't be built" email. */
  failed: boolean
}

const esc = (s: string) => s
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)

const fmtDate = (ymd: string) => new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-NZ', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})

const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

interface SectionDef { title: string; intro: string; steps: string[] }

const SECTIONS: Record<TaskKind, SectionDef> = {
  send_draft: {
    title: 'Send these draft invoices',
    intro: 'The invoice has been made but never sent, so the customer hasn’t been billed.',
    steps: [
      'Open the invoice (tap its number below).',
      'Check the price, date and address are right.',
      'Tap Send.',
    ],
  },
  invoice_job: {
    title: 'Invoice these finished jobs',
    intro: 'The clean is done but there is no invoice yet.',
    steps: [
      'Open the job (tap its number below).',
      'Tap Create invoice. If it says to set a job price, edit the job and add the price first.',
      'Check the invoice, then tap Send.',
      'Was the clean free (family, a re-clean, a test)? Tap No charge on the job instead — it then drops off this list.',
    ],
  },
  chase_overdue: {
    title: 'Chase overdue payments',
    intro: 'These customers are past their due date. One line per customer — biggest amount first.',
    steps: [
      'Ring the person listed (or the office number).',
      'Ask when it will be paid. If they say it’s already paid, get the date and amount and tell Mike so he can find it in the bank.',
      'If they need the invoice again: open it and tap Send … reminder. To remind several at once: Accounts to-do → Chase overdue payments → Send reminders to several at once.',
    ],
  },
  confirm_job: {
    title: 'Confirm these jobs happened',
    intro: 'The date has passed but the job was never marked done, so it can’t be invoiced yet.',
    steps: [
      'Check with the cleaner that the clean happened.',
      'If it did: open the job, tap Mark complete, then Create invoice and Send.',
      'If it was moved: edit the job and change the date.',
      'If it was cancelled or is a duplicate: tap Archive job.',
    ],
  },
  maybe_billed: {
    title: 'Check before invoicing — these may already be billed',
    intro: 'Each job’s invoice was archived (usually because it was a duplicate). Don’t create a new invoice straight away — the clean may already have been billed on another invoice.',
    steps: [
      'Go to Invoices and search for the address.',
      'If a sent or paid invoice already covers this clean (same address, around the same date): open the job and tap Archive job — the job is a duplicate.',
      'If nothing covers it: open the job, tap Create invoice, check it and tap Send.',
      'Not sure? Leave it and ask Mike.',
    ],
  },
  payment_not_found: {
    title: 'Marked paid, but no money in the bank',
    intro: 'These invoices say paid, but the payment never showed up in the business bank account.',
    steps: [
      'Find out how it was paid — ask Mike first, then the customer if needed.',
      'Paid in cash or into a personal account: open the invoice, tap Paid outside the bank…, choose how, and Save.',
      'Not paid: open the invoice and tap Mark as unpaid. It then shows as owing so it can be chased. (If it was never sent, it goes back to a draft — tap Send.)',
    ],
  },
}

interface Item { href: string; label: string; detail: string; amount: string }

/** A task back from "Follow up later" says why it's back, and repeats the note left with it. */
function itemFor(t: AccountsTask, base: string): Item {
  const it = itemCore(t, base)
  if (!t.followUp) return it
  const why = returnedNote(t.followUp, fmtDate) + (t.followUp.note ? ` — note: “${t.followUp.note}”` : '')
  return { ...it, detail: `${why}. ${it.detail}` }
}

function itemCore(t: AccountsTask, base: string): Item {
  const href = `${base}${taskPath(t)}`
  switch (t.kind) {
    case 'send_draft': {
      const d = t.draft
      return {
        href, label: d.invoiceNumber,
        detail: [d.clientName, d.address ?? 'no address', d.jobNumber, d.recurring ? 'monthly contract' : null,
          `work done ${fmtDate(d.workDate)} (${days(d.daysPast)} ago)`].filter(Boolean).join(' · '),
        amount: money(d.total),
      }
    }
    case 'chase_overdue': {
      const g = t.customer
      const who = g.callName
        ? `Call ${g.callName}${g.callPhone ? ` ${g.callPhone}` : ''}${g.clientPhone && g.clientPhone !== g.callPhone ? ` (office ${g.clientPhone})` : ''}`
        : (g.clientPhone ? `Call ${g.clientPhone}` : 'No phone on file — email them')
      const list = g.invoices.map((i) => `${i.invoiceNumber} ${money(i.amount)} (${days(i.daysOverdue)} late)`).join(', ')
      return {
        href, label: g.clientName,
        detail: `${who}. ${list}.${g.remindersSent > 0 ? ` Reminders already sent: ${g.remindersSent}.` : ''}`,
        amount: money(g.total),
      }
    }
    case 'payment_not_found': {
      const p = t.payment
      return {
        href, label: p.invoiceNumber,
        detail: `${p.clientName}${p.clientPhone ? ` (${p.clientPhone})` : ''} · ${p.address ?? 'no address'} · marked paid ${p.datePaid ? fmtDate(p.datePaid) : '(no date)'}${p.neverIssued ? ' · never sent to the customer' : ''}`,
        amount: money(p.total),
      }
    }
    default: {
      const j = t.job
      return {
        href, label: j.jobNumber,
        detail: `${j.clientName} · ${j.address ?? 'no address'} · ${t.kind === 'confirm_job' ? 'booked for' : 'cleaned'} ${fmtDate(j.scheduledDate)} (${days(j.daysPast)} ago)`,
        amount: j.jobPrice != null ? money(j.jobPrice) : 'no price',
      }
    }
  }
}

/** Jobs and drafts only make the email once they're a few days past — invoicing normally takes ~2 days. */
function inEmail(t: AccountsTask): boolean {
  if (t.group === 'old') return false
  if (t.kind === 'chase_overdue' || t.kind === 'payment_not_found') return true
  return t.ageDays >= EMAIL_MIN_DAYS
}

const BUTTON = 'display:inline-block;background:#3d5a45;color:#ffffff;padding:12px 20px;border-radius:8px;font-weight:bold;text-decoration:none'

function failureEmail(list: AccountsTaskList, base: string): AccountsTodoEmail {
  const lines = list.problems.map((p) => `${p.message}${p.detail ? ` (${p.detail})` : ''}`)
  const subject = `Accounts to-do couldn’t be built (${fmtDate(list.today)})`
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;max-width:640px;line-height:1.5">
      <p><strong>The accounts to-do email couldn’t be built</strong>, so Carol didn’t get one. This is a system problem — it does <em>not</em> mean everything is sorted.</p>
      <ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <p><a href="${esc(base)}${ACCOUNTS_LIST_PATH}" style="${BUTTON}">Open the portal</a></p>
    </div>`
  const text = [
    'The accounts to-do email couldn’t be built, so Carol didn’t get one.',
    'This is a system problem — it does NOT mean everything is sorted.',
    '',
    ...lines.map((l) => `- ${l}`),
    '',
    `Portal: ${base}${ACCOUNTS_LIST_PATH}`,
  ].join('\n')
  return { subject, html, text, count: 0, to: ACCOUNTS_TODO_FAILURE_RECIPIENTS, failed: true }
}

export function buildAccountsTodoEmail(input: AccountsTodoInput): AccountsTodoEmail | null {
  const { list } = input
  const base = input.siteUrl.replace(/\/$/, '')
  // The four core sections; follow-up dates failing only means parked items show as normal.
  const sectionsFailed = list.problems.filter((p) => p.section !== 'access' && p.section !== 'followups').length
  if (!list.dataVisible || sectionsFailed >= 4) return failureEmail(list, base)

  const tasks = list.tasks.filter(inEmail)
  const old = list.tasks.filter((t) => t.group === 'old')
  const waiting = list.waiting
  if (tasks.length === 0 && old.length === 0 && waiting.length === 0 && list.problems.length === 0) return null

  const ready = tasks.filter((t) => t.group === 'ready')
  const check = tasks.filter((t) => t.group === 'check')
  const overdue = tasks.filter((t): t is Extract<AccountsTask, { kind: 'chase_overdue' }> => t.kind === 'chase_overdue')
  const overdueTotal = overdue.reduce((s, t) => s + t.customer.total, 0)

  // Sections in list order, numbered across both groups.
  const kinds = (group: AccountsTask[]) => Array.from(new Set(group.map((t) => t.kind))).sort((a, b) => KIND_ORDER[a] - KIND_ORDER[b])
  let n = 0
  const groups = [
    { heading: 'Ready to do', tasks: ready },
    { heading: 'To check', tasks: check },
  ].filter((g) => g.tasks.length > 0).map((g) => ({
    heading: g.heading,
    sections: kinds(g.tasks).map((kind) => ({
      num: ++n,
      ...SECTIONS[kind],
      items: g.tasks.filter((t) => t.kind === kind).map((t) => itemFor(t, base)),
    })),
  }))

  const summaryBits = [
    ready.length ? `${ready.length} ready to do` : '',
    check.length ? `${check.length} to check` : '',
    overdue.length ? `${money(overdueTotal)} overdue from ${plural(overdue.length, 'customer')}` : '',
    waiting.length ? `${waiting.length} waiting to follow up` : '',
  ].filter(Boolean)
  const summary = summaryBits.length ? summaryBits.join(' · ') : 'nothing new to action'
  const listUrl = `${base}${ACCOUNTS_LIST_PATH}`

  const subject = `Accounts to-do (${fmtDate(list.today)}): ${[
    ready.length ? `${ready.length} ready` : '',
    check.length ? `${check.length} to check` : '',
  ].filter(Boolean).join(', ') || 'see notes'}`

  const problemHtml = list.problems.length === 0 ? '' : `
    <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:10px 14px;margin:12px 0;color:#991b1b">
      <strong>Some of the list couldn’t load, so this email may be incomplete:</strong>
      <ul style="margin:6px 0 0;padding-left:20px">${list.problems.map((p) => `<li>${esc(p.message)}${p.detail ? ` <span style="color:#9ca3af;font-size:12px">(${esc(p.detail)})</span>` : ''}</li>`).join('')}</ul>
    </div>`

  const oldHtml = old.length === 0 ? '' : `
    <h2 style="margin:28px 0 4px;font-size:15px;color:#1f2937">Old records to tidy up (${old.length})</h2>
    <p style="margin:0;color:#374151">${esc(plural(old.length, 'job'))} from over ${OLD_TASK_DAYS} days ago to confirm or check. They’re on the list in the portal, not in this email — work through them when there’s time. <a href="${esc(listUrl)}" style="color:#3d5a45;font-weight:bold">Open the list</a></p>`

  // Parked with "Follow up later": one line, soonest first. They come back by themselves.
  const nextBack = waiting[0]?.followUp.followUpOn
  const waitingLine = waiting.length === 0 ? '' :
    `${plural(waiting.length, 'item')} parked until a follow-up date${nextBack ? ` (the next is back on ${fmtDate(nextBack)})` : ''}. They come back to the list by themselves — sooner if another invoice goes overdue or the amount goes up.`
  const waitingHtml = waiting.length === 0 ? '' : `
    <h2 style="margin:28px 0 4px;font-size:15px;color:#1f2937">Waiting to follow up (${waiting.length})</h2>
    <p style="margin:0;color:#374151">${esc(waitingLine)} <a href="${esc(listUrl)}" style="color:#3d5a45;font-weight:bold">Open the list</a></p>`

  const groupsHtml = groups.map((g) => `
    <h2 style="margin:32px 0 0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#6b7280">${esc(g.heading)}</h2>
    ${g.sections.map((s) => `
    <h3 style="margin:14px 0 4px;font-size:17px;color:#1f2937">${s.num}. ${esc(s.title)} (${s.items.length})</h3>
    <p style="margin:0 0 8px;color:#374151">${esc(s.intro)}</p>
    <div style="background:#f4f7f4;border-radius:8px;padding:10px 14px;margin:0 0 10px">
      <p style="margin:0 0 4px;font-weight:bold;color:#3d5a45">What to do</p>
      <ol style="margin:0;padding-left:20px;color:#1f2937">${s.steps.map((st) => `<li style="margin:2px 0">${esc(st)}</li>`).join('')}</ol>
    </div>
    <table role="presentation" style="border-collapse:collapse;font-size:14px;width:100%">${s.items.map((it) => `
      <tr>
        <td style="padding:8px 8px 8px 0;border-bottom:1px solid #e5e7eb;vertical-align:top">
          <a href="${esc(it.href)}" style="color:#3d5a45;font-weight:bold">${esc(it.label)}</a><br>
          <span style="color:#4b5563;font-size:13px">${esc(it.detail)}</span>
        </td>
        <td style="padding:8px 0 8px 8px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;vertical-align:top;font-weight:bold">${esc(it.amount)}</td>
      </tr>`).join('')}
    </table>`).join('')}`).join('')

  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;max-width:640px;line-height:1.45">
      <p>Hi Carol,</p>
      <p>Here’s what needs sorting in the accounts: <strong>${esc(summary)}</strong>.</p>
      <p><a href="${esc(listUrl)}" style="${BUTTON}">Open the accounts to-do list</a></p>
      ${problemHtml}
      <p style="color:#6b7280;font-size:13px">Tap any number to open it. Once something is sorted it disappears from the next email by itself — there’s nothing to tick off.</p>
      ${groupsHtml}
      ${oldHtml}
      ${waitingHtml}
      <p style="margin-top:28px;color:#6b7280;font-size:13px">This email comes every Monday and Thursday morning. Jobs only show here once they’re ${EMAIL_MIN_DAYS}+ days past.</p>
    </div>`

  const text = [
    'Hi Carol,',
    '',
    `Here’s what needs sorting in the accounts: ${summary}.`,
    `Open the list: ${listUrl}`,
    ...(list.problems.length ? ['', 'SOME OF THE LIST COULDN’T LOAD, so this email may be incomplete:', ...list.problems.map((p) => `- ${p.message}${p.detail ? ` (${p.detail})` : ''}`)] : []),
    'Once something is sorted it disappears from the next email by itself.',
    ...groups.flatMap((g) => [
      '',
      `== ${g.heading.toUpperCase()} ==`,
      ...g.sections.flatMap((s) => [
        '',
        `${s.num}. ${s.title.toUpperCase()} (${s.items.length})`,
        s.intro,
        'What to do:',
        ...s.steps.map((st, i) => `  ${i + 1}) ${st}`),
        ...s.items.map((it) => `- ${it.label} — ${it.detail} — ${it.amount}\n  ${it.href}`),
      ]),
    ]),
    ...(old.length ? ['', `OLD RECORDS TO TIDY UP (${old.length}): ${plural(old.length, 'job')} from over ${OLD_TASK_DAYS} days ago — on the list in the portal: ${listUrl}`] : []),
    ...(waiting.length ? ['', `WAITING TO FOLLOW UP (${waiting.length}): ${waitingLine} ${listUrl}`] : []),
  ].join('\n')

  return { subject, html, text, count: tasks.length, to: ACCOUNTS_TODO_RECIPIENTS, failed: false }
}
