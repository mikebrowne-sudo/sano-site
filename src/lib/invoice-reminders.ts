// Overdue-invoice reminders — sent by staff from the invoice page (manual
// button; nothing goes out on its own). Three stages, each a step firmer:
//
//   1. Friendly reminder   — suggested from 3 days overdue
//   2. Second reminder     — suggested from 10 days overdue
//   3. Final reminder      — suggested from 21 days overdue
//
// After the third, the invoice is flagged for a phone call instead. The
// schedule only drives the "Reminder due" hint; staff can send any time.
//
// Whatever the schedule says, chases of one invoice — reminder emails,
// statements listing it, overdue texts — go at least 7 days apart
// (MIN_DAYS_BETWEEN_REMINDERS). A reminder sent late (day 30) pushes the next
// one to day 37, not straight away. Chase history: lib/recent-chase.
// Every reminder quotes the BALANCE still owed (part payments deducted).

export const REMINDER_SCHEDULE_DAYS = [3, 10, 21] as const
/** Chases of the same invoice (reminder, statement, text) go at least this many days apart. */
export const MIN_DAYS_BETWEEN_REMINDERS = 7
export type ReminderStage = 1 | 2 | 3

/** Whole days between the due date and today (NZ dates, 'YYYY-MM-DD'). */
export function daysOverdue(dueDate: string | null | undefined, today: string): number {
  if (!dueDate) return 0
  const [y1, m1, d1] = dueDate.split('-').map(Number)
  const [y2, m2, d2] = today.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000)
}

/** The stage the next reminder would be (the final wording repeats after 3). */
export function nextReminderStage(sentCount: number): ReminderStage {
  return Math.min(3, Math.max(1, sentCount + 1)) as ReminderStage
}

export type ReminderStatus =
  | { kind: 'not_due' }
  | { kind: 'due'; stage: ReminderStage }
  | { kind: 'waiting'; stage: ReminderStage; dueInDays: number }
  | { kind: 'call' } // all three sent — follow up by phone

/**
 * Where an unpaid invoice sits on the 3 / 10 / 21-day schedule.
 * `daysSinceLastChase` — whole NZ days since its last reminder, statement or
 * text (null = never chased) — holds the next reminder back until
 * MIN_DAYS_BETWEEN_REMINDERS have passed, however overdue it is.
 */
export function reminderStatus(days: number, sentCount: number, daysSinceLastChase: number | null = null): ReminderStatus {
  if (sentCount >= REMINDER_SCHEDULE_DAYS.length) return { kind: 'call' }
  const threshold = REMINDER_SCHEDULE_DAYS[sentCount]
  const stage = nextReminderStage(sentCount)
  const gapWait = daysSinceLastChase === null ? 0 : Math.max(0, MIN_DAYS_BETWEEN_REMINDERS - daysSinceLastChase)
  if (days >= threshold && gapWait === 0) return { kind: 'due', stage }
  if (sentCount === 0 && days < 1 && gapWait === 0) return { kind: 'not_due' }
  return { kind: 'waiting', stage, dueInDays: Math.max(threshold - days, gapWait) }
}

export const REMINDER_LABEL: Record<ReminderStage, string> = {
  1: 'Friendly reminder',
  2: 'Second reminder',
  3: 'Final reminder',
}

function fmtMoney(n: number): string {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)
}

function fmtLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export interface ReminderEmailInput {
  stage: ReminderStage
  /** "Hi Jamie," / "Hi there," — see lib/email-greeting. */
  greeting: string
  invoiceNumber: string
  amountDue: number
  dueDate: string | null
  daysOverdue: number
  /** Card payment is offered on this invoice (live Stripe + not switched off). */
  cardAvailable: boolean
  clientReference?: string | null
}

/**
 * Subject + editable message for a reminder. Plain text, warm and short — the
 * amount, due date, bank details, invoice link and PDF are added underneath by
 * renderReminderEmailHtml (which also signs off), so the message never has to carry them.
 */
export function buildReminderEmail(i: ReminderEmailInput): { subject: string; message: string } {
  const amount = fmtMoney(i.amountDue)
  const due = i.dueDate ? fmtLongDate(i.dueDate) : null
  const below = 'The payment details and a copy of the invoice are below.'

  if (i.stage === 1) {
    return {
      subject: `Friendly reminder: invoice ${i.invoiceNumber}`,
      message:
        `${i.greeting}\n\nJust a friendly reminder that invoice ${i.invoiceNumber} for ${amount}` +
        `${due ? ` was due on ${due}` : ' is now due'}. If it's already on its way, thank you, and please ignore this email.` +
        `\n\n${below}`,
    }
  }

  if (i.stage === 2) {
    return {
      subject: `Following up: invoice ${i.invoiceNumber}`,
      message:
        `${i.greeting}\n\nWe're just following up on invoice ${i.invoiceNumber} for ${amount}` +
        `${due ? `, which was due on ${due}` : ''} and is still showing as outstanding on our side. ` +
        `If anything is holding it up, or there's something on the invoice you'd like to check, just reply and we'll be happy to help.` +
        `\n\n${below}`,
    }
  }

  return {
    subject: `Invoice ${i.invoiceNumber} is now ${i.daysOverdue} days overdue`,
    message:
      `${i.greeting}\n\nInvoice ${i.invoiceNumber} for ${amount}` +
      `${due ? ` was due on ${due} and` : ''} is now ${i.daysOverdue} days overdue. ` +
      `We'd be grateful if you could arrange payment within the next 7 days, or simply reply to let us know when we can expect it. ` +
      `If you've already paid, please send us the payment date so we can match it on our side.` +
      `\n\n${below}`,
  }
}

// ── Email HTML ───────────────────────────────────────────────────────────────
// The reminder email body: the staff-edited message, then a tidy summary card
// with what's owed and how to pay. Bank transfer leads (it's what we prefer
// and it's free); card is offered quietly underneath, only where it's on.
// Table + inline styles so it renders the same in Outlook, Gmail and phones.

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export interface ReminderHtmlInput {
  message: string
  invoiceNumber: string
  amountDue: number
  dueDate: string | null
  clientReference?: string | null
  shareUrl: string
  cardAvailable: boolean
  bankAccountName: string
  bankAccountNumber: string
}

export function renderReminderEmailHtml(i: ReminderHtmlInput): string {
  const SAGE = '#076653'
  const INK = '#06231D'
  const MUTED = '#5C6B64'
  const LINE = '#E0EAE3'
  const CREAM = '#FAF9F6'
  const row = (label: string, value: string, strong = false) => `
        <tr>
          <td style="padding:7px 0;color:${MUTED};font-size:14px;">${esc(label)}</td>
          <td style="padding:7px 0;color:${INK};font-size:14px;text-align:right;${strong ? 'font-weight:700;' : 'font-weight:600;'}">${esc(value)}</td>
        </tr>`
  const section = (title: string) => `
        <tr><td colspan="2" style="padding:14px 0 4px;border-top:1px solid ${LINE};color:${SAGE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">${esc(title)}</td></tr>`

  const summary = [
    row('Invoice', i.invoiceNumber),
    ...(i.dueDate ? [row('Due date', fmtLongDate(i.dueDate))] : []),
    ...(i.clientReference ? [row('Your reference', i.clientReference)] : []),
    row('Amount outstanding', fmtMoney(i.amountDue), true),
  ].join('')

  const bank = [
    section('Pay by bank transfer'),
    row('Account name', i.bankAccountName),
    row('Account number', i.bankAccountNumber),
    row('Reference', i.invoiceNumber),
  ].join('')

  const button = `
    <p style="margin:22px 0 6px;">
      <a href="${esc(i.shareUrl)}" style="display:inline-block;padding:11px 22px;background:${SAGE};color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">View invoice${i.cardAvailable ? ' or pay online' : ''}</a>
    </p>`
  const cardNote = i.cardAvailable
    ? `<p style="margin:6px 0 0;color:${MUTED};font-size:12px;">Card payments are also accepted through the invoice link (a 2.5% card fee applies).</p>`
    : ''

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:15px;line-height:1.55;max-width:560px;">
    <p style="margin:0 0 18px;">${esc(i.message).replace(/\n/g, '<br>')}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;background:${CREAM};border:1px solid ${LINE};border-radius:12px;">
      <tr><td style="padding:16px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;">${summary}${bank}
        </table>
      </td></tr>
    </table>
    ${button}
    ${cardNote}
    <p style="margin:18px 0 0;color:${MUTED};font-size:12px;">A copy of invoice ${esc(i.invoiceNumber)} is attached as a PDF.</p>
    <p style="margin:22px 0 0;">Kind regards,<br>The Sano team</p>
    <p style="margin:18px 0 0;color:#888888;font-size:12px;">Sano Property Services Limited</p>
  </div>`
}

// ── Combined reminder (one email, several invoices) ─────────────────────────
// Used by the bulk "Send reminders" on Alerts: a customer with three overdue
// invoices gets ONE email listing all three, not three emails at once. The
// wording follows the firmest stage among the invoices.

export interface CombinedReminderInvoice {
  invoiceNumber: string
  amountDue: number
  dueDate: string | null
  clientReference?: string | null
  shareUrl: string
}

export function buildCombinedReminderEmail(i: {
  stage: ReminderStage
  greeting: string
  invoices: Pick<CombinedReminderInvoice, 'invoiceNumber' | 'amountDue'>[]
}): { subject: string; message: string } {
  const total = fmtMoney(i.invoices.reduce((s, x) => s + x.amountDue, 0))
  const n = i.invoices.length
  // Several invoices are linked, not attached (one PDF per email keeps the
  // send inside the time limit).
  const below = 'The payment details and a link to each invoice are below.'

  if (i.stage === 1) {
    return {
      subject: `Friendly reminder: ${n} invoices outstanding`,
      message:
        `${i.greeting}\n\nJust a friendly reminder that the ${n} invoices below, totalling ${total}, are now past their due date. ` +
        `If payment is already on its way, thank you, and please ignore this email.\n\n${below}`,
    }
  }
  if (i.stage === 2) {
    return {
      subject: `Following up: ${n} outstanding invoices`,
      message:
        `${i.greeting}\n\nWe're just following up on the ${n} invoices below, totalling ${total}, which are still showing as outstanding on our side. ` +
        `If anything is holding them up, or there's something you'd like to check, just reply and we'll be happy to help.\n\n${below}`,
    }
  }
  return {
    subject: `Overdue invoices: ${total} outstanding`,
    message:
      `${i.greeting}\n\nThe ${n} invoices below, totalling ${total}, are now overdue. ` +
      `We'd be grateful if you could arrange payment within the next 7 days, or simply reply to let us know when we can expect it. ` +
      `If you've already paid, please send us the payment date so we can match it on our side.\n\n${below}`,
  }
}

export function renderCombinedReminderEmailHtml(i: {
  message: string
  invoices: CombinedReminderInvoice[]
  cardAvailable: boolean
  bankAccountName: string
  bankAccountNumber: string
}): string {
  const SAGE = '#076653'
  const INK = '#06231D'
  const MUTED = '#5C6B64'
  const LINE = '#E0EAE3'
  const CREAM = '#FAF9F6'
  const total = i.invoices.reduce((s, x) => s + x.amountDue, 0)
  const row = (label: string, value: string, strong = false) => `
        <tr>
          <td style="padding:7px 0;color:${MUTED};font-size:14px;">${esc(label)}</td>
          <td style="padding:7px 0;color:${INK};font-size:14px;text-align:right;${strong ? 'font-weight:700;' : 'font-weight:600;'}">${esc(value)}</td>
        </tr>`
  const section = (title: string) => `
        <tr><td colspan="2" style="padding:14px 0 4px;border-top:1px solid ${LINE};color:${SAGE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">${esc(title)}</td></tr>`

  const lines = i.invoices.map((x) => {
    const sub = [x.dueDate ? `Due ${fmtLongDate(x.dueDate)}` : null, x.clientReference ? `Your ref ${x.clientReference}` : null]
      .filter(Boolean).join(' · ')
    return `
        <tr>
          <td style="padding:8px 0;font-size:14px;border-bottom:1px solid ${LINE};">
            <a href="${esc(x.shareUrl)}" style="color:${SAGE};font-weight:600;text-decoration:none;">${esc(x.invoiceNumber)}</a>
            ${sub ? `<br><span style="color:${MUTED};font-size:12px;">${esc(sub)}</span>` : ''}
          </td>
          <td style="padding:8px 0;color:${INK};font-size:14px;font-weight:600;text-align:right;border-bottom:1px solid ${LINE};vertical-align:top;">${esc(fmtMoney(x.amountDue))}</td>
        </tr>`
  }).join('')

  const numbers = i.invoices.map((x) => x.invoiceNumber)
  const bank = [
    row('Total outstanding', fmtMoney(total), true),
    section('Pay by bank transfer'),
    row('Account name', i.bankAccountName),
    row('Account number', i.bankAccountNumber),
    // NZ bank reference fields hold 12 characters, so one number, not a list.
    row('Reference', numbers.length === 1 ? numbers[0] : 'Invoice number (see below)'),
  ].join('')

  const cardNote = i.cardAvailable
    ? `<p style="margin:6px 0 0;color:${MUTED};font-size:12px;">Card payments are also accepted through each invoice link (a 2.5% card fee applies).</p>`
    : ''

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:15px;line-height:1.55;max-width:560px;">
    <p style="margin:0 0 18px;">${esc(i.message).replace(/\n/g, '<br>')}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;background:${CREAM};border:1px solid ${LINE};border-radius:12px;">
      <tr><td style="padding:16px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;">${lines}${bank}
        </table>
      </td></tr>
    </table>
    <p style="margin:14px 0 0;color:${MUTED};font-size:12px;">Paying them separately? Use each invoice number as the reference. Paying in one go? Use ${esc(numbers[0])} as the reference and we'll match the rest. Tap an invoice number to view or download it${i.cardAvailable ? ', or pay online' : ''}.</p>
    ${cardNote}
    <p style="margin:22px 0 0;">Kind regards,<br>The Sano team</p>
    <p style="margin:18px 0 0;color:#888888;font-size:12px;">Sano Property Services Limited</p>
  </div>`
}

/** Bulk-send grouping key: the address the reminder goes to, so one inbox
 *  (e.g. a shared accounts address) gets one email. */
export function reminderGroupKey(to: string): string {
  return to.trim().toLowerCase()
}
