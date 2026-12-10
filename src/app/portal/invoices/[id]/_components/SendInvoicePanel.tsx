'use client'

import { AiFieldTools } from '@/components/ai/AiFieldTools'
import { useState, useTransition } from 'react'
import { sendInvoiceEmail } from '../_actions'
import { Send, X, CheckCircle } from 'lucide-react'
import clsx from 'clsx'
import { invoiceCcList, parseCcEmails } from '@/lib/invoice-cc'

export function SendInvoicePanel({
  invoiceId,
  invoiceNumber,
  clientEmail,
  greeting,
  printUrl,
  // Phase 5D — universal billing fields. Invoice routing rule:
  //   default to = accounts email (falls back to primary contact, then client record)
  //   optional CC = primary contact when present
  accountsEmail = '',
  primaryContactEmail = '',
  clientCcEmails = [],
  clientReference = '',
  requiresPo = false,
  cardAvailable = false,
  paidAmount = 0,
  balanceDue,
  datePaid = null,
}: {
  invoiceId: string
  invoiceNumber: string
  clientEmail: string
  // Pre-resolved greeting line ("Hi Jamie," or "Hi there,") — greets the
  // contact person, never the company/account name. See lib/email-greeting.
  greeting: string
  printUrl: string
  accountsEmail?: string
  primaryContactEmail?: string
  /** The client's "Also send invoices to" list (clients.invoice_cc_emails). */
  clientCcEmails?: string[]
  clientReference?: string
  requiresPo?: boolean
  /** Card payment is offered on this invoice (live Stripe, not switched off). */
  cardAvailable?: boolean
  /** Money already received (lib/invoice-balance invoicePaymentSummary). When
   *  set, the email is worded as a paid invoice / part-payment statement. */
  paidAmount?: number
  balanceDue?: number
  datePaid?: string | null
}) {
  const referenceLine = clientReference
    ? `\n\nYour reference: ${clientReference}`
    : ''
  const defaultTo =
    accountsEmail.trim() || primaryContactEmail.trim() || clientEmail.trim()
  const [open, setOpen] = useState(false)
  const [to, setTo] = useState(defaultTo)
  const [ccPrimary, setCcPrimary] = useState(false)
  const [alsoTo, setAlsoTo] = useState(clientCcEmails.join(', '))
  const [sentCc, setSentCc] = useState<string[]>([])
  const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)
  const fullyPaid = paidAmount > 0 && (balanceDue ?? 0) < 0.005
  const partPaid = paidAmount > 0 && !fullyPaid
  // The date the money reached our bank (the bank-reconciled date), not the
  // send or invoice date — see invoicePaymentSummary.
  const paidOn = datePaid
    ? `, received on ${new Date(`${datePaid.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`
    : ''
  const howToPay = cardAvailable
    ? 'You can pay by bank transfer using the details on the invoice (no fee), or by card using the Pay button (a 2.5% card fee applies).'
    : 'Our bank details are on the invoice; please use the invoice number as the payment reference.'
  const signOff = '\n\nKind regards,\nThe Sano team'
  const [subject, setSubject] = useState(
    fullyPaid ? `Paid invoice ${invoiceNumber} from Sano` : `Invoice ${invoiceNumber} from Sano`,
  )
  const [message, setMessage] = useState(
    fullyPaid
      ? `${greeting}\n\nThanks for your payment of ${money(paidAmount)}${paidOn}.\n\nWe've attached your paid invoice ${invoiceNumber} for your records.${referenceLine}\n\nThanks again for choosing Sano. We really appreciate your business!\n\nIf you have any questions, please don't hesitate to get in touch.${signOff}`
      : partPaid
        ? `${greeting}\n\nThanks for your payment of ${money(paidAmount)}${paidOn}.\n\nWe've attached invoice ${invoiceNumber}, which shows the remaining balance of ${money(balanceDue ?? 0)}.${referenceLine}\n\n${howToPay}\n\nIf you have any questions, please don't hesitate to get in touch.${signOff}`
        : `${greeting}\n\nPlease find your invoice ${invoiceNumber} from Sano via the link below.${referenceLine}\n\n${howToPay} If you have any questions, just let us know.${signOff}`,
  )

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const primaryTrimmed = primaryContactEmail.trim()
  const showCcOption =
    primaryTrimmed.length > 0 && primaryTrimmed.toLowerCase() !== to.trim().toLowerCase()

  function handleSend() {
    setError(null)

    if (!to.trim()) {
      setError('Recipient email is required. Add an accounts email or contact email.')
      return
    }

    const extra = parseCcEmails(alsoTo)
    if (extra.invalid.length > 0) {
      setError(`Not a valid email address: ${extra.invalid.join(', ')}`)
      return
    }
    const cc = invoiceCcList(to, ccPrimary && showCcOption ? [primaryTrimmed] : [], extra.emails)

    startTransition(async () => {
      const result = await sendInvoiceEmail({
        invoice_id: invoiceId,
        invoice_number: invoiceNumber,
        to: to.trim(),
        cc: cc.length > 0 ? cc : undefined,
        subject,
        message,
        print_url: printUrl,
      })

      if (result?.error) {
        setError(result.error)
      } else {
        setSentCc(cc)
        setSent(true)
      }
    })
  }

  if (sent) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
        <CheckCircle size={18} className="text-emerald-600 shrink-0" />
        <span className="text-sm text-emerald-700">
          Invoice sent to <strong>{to}</strong>
          {sentCc.length > 0 && (
            <> · CC <strong>{sentCc.join(', ')}</strong></>
          )}
          {fullyPaid ? '. It stays marked as paid.' : '. Status updated to sent.'}
        </span>
      </div>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-sage-500 text-white font-medium px-4 py-2.5 rounded-lg text-sm hover:bg-sage-700 transition-colors"
      >
        <Send size={16} />
        {fullyPaid ? 'Send paid invoice' : 'Send Invoice'}
      </button>
    )
  }

  return (
    <div className="bg-white border border-sage-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-sage-800">{fullyPaid ? 'Send paid invoice' : 'Send Invoice'}</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sage-400 hover:text-sage-600 transition-colors"
          aria-label="Close"
        >
          <X size={16} />
        </button>
      </div>

      {(clientReference || requiresPo) && (
        <div className="text-xs text-sage-700 bg-sage-50 rounded-lg px-3 py-2 space-y-1">
          {clientReference && (
            <div>
              Client reference / PO: <span className="font-medium text-sage-800">{clientReference}</span>
            </div>
          )}
          {requiresPo && !clientReference && (
            <div className="text-amber-700 font-medium">
              ⚠ This client requires a PO number before invoicing — none captured on the quote.
            </div>
          )}
        </div>
      )}

      <label className="block">
        <span className="block text-sm font-semibold text-sage-800 mb-1.5">To</span>
        <input
          type="email"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="accounts@example.com"
          className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm"
        />
        <span className="block text-[11px] text-sage-500 mt-1">
          Defaults to the accounts contact when one is set on the quote.
        </span>
      </label>

      {showCcOption && (
        <label className="flex items-start gap-2.5 text-sm text-sage-800 cursor-pointer">
          <input
            type="checkbox"
            checked={ccPrimary}
            onChange={(e) => setCcPrimary(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-sage-300 text-sage-600 focus:ring-sage-500"
          />
          <span>
            CC primary contact (<span className="font-medium">{primaryTrimmed}</span>)
          </span>
        </label>
      )}

      <label className="block">
        <span className="block text-sm font-semibold text-sage-800 mb-1.5">Also send to</span>
        <input
          type="text"
          value={alsoTo}
          onChange={(e) => setAlsoTo(e.target.value)}
          placeholder="Optional: other emails, separated by commas"
          className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm"
        />
        <span className="block text-[11px] text-sage-500 mt-1">
          Filled in from the client&apos;s &ldquo;Also send invoices to&rdquo; list. They get a copy.
        </span>
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-sage-800 mb-1.5">Subject</span>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm"
        />
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-sage-800 mb-1.5">Message</span>
        <textarea
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-sage-200 px-4 py-3 text-sage-800 placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent text-sm resize-y"
        />
        <AiFieldTools value={message} onChange={setMessage} purpose="customer_email" />
      </label>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSend}
          disabled={isPending}
          className={clsx(
            'inline-flex items-center gap-2 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50',
            'bg-sage-500 text-white hover:bg-sage-700',
          )}
        >
          <Send size={14} />
          {isPending ? 'Sending…' : 'Send'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-sage-600 hover:text-sage-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
