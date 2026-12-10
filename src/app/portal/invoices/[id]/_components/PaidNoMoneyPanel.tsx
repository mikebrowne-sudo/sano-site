'use client'

// Shown on a PAID invoice that has no bank or card payment recorded against
// it. Lets staff say what actually happened. See _actions-paid-check.ts.

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { confirmPaidOutsideBank, markInvoiceUnpaid } from '../_actions-paid-check'
import { PAID_OUTSIDE_BANK_HOW, type PaidOutsideBankHow } from '@/lib/paid-without-money'

interface Props {
  invoiceId: string
  neverIssued: boolean
  /** Set when someone already confirmed it was paid outside the bank. */
  confirmed: { label: string; note: string | null; at: string } | null
}

export function PaidNoMoneyPanel({ invoiceId, neverIssued, confirmed }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(false)
  const [how, setHow] = useState<PaidOutsideBankHow>('cash')
  const [note, setNote] = useState('')

  if (confirmed) {
    return (
      <div className="mb-6 rounded-xl border border-sage-200 bg-sage-50 px-5 py-4 text-sm text-sage-800 flex gap-3">
        <CheckCircle2 size={18} className="text-sage-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-medium">{confirmed.label}</p>
          {confirmed.note && <p className="text-sage-700 mt-0.5">{confirmed.note}</p>}
          <p className="text-xs text-sage-500 mt-1">Recorded {new Date(confirmed.at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })} — not expected in the business bank account.</p>
        </div>
      </div>
    )
  }

  function run(fn: () => Promise<{ ok: true } | { error: string }>) {
    setErr('')
    startTransition(async () => {
      const r = await fn()
      if ('error' in r) { setErr(r.error); return }
      setOpen(false)
      router.refresh()
    })
  }

  function onUnpaid() {
    const msg = neverIssued
      ? 'Mark as unpaid? This invoice was never sent, so it goes back to a DRAFT. Send it afterwards to bill the customer.'
      : 'Mark as unpaid? It goes back to owing, so it shows in overdue invoices and can be chased.'
    if (!window.confirm(msg)) return
    run(() => markInvoiceUnpaid(invoiceId))
  }

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm">
      <div className="flex gap-3">
        <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-amber-900">Marked paid, but no payment has been found in the bank</p>
          <p className="text-amber-900/80 mt-1">
            Find out how it was paid (ask Mike or the customer), then pick one:
          </p>
          {!open ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setOpen(true)} disabled={pending}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-medium hover:bg-amber-100 disabled:opacity-60">
                Paid outside the bank…
              </button>
              <button type="button" onClick={onUnpaid} disabled={pending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-medium hover:bg-amber-100 disabled:opacity-60">
                {pending && <Loader2 size={14} className="animate-spin" />}
                Mark as unpaid
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <label className="block">
                <span className="text-amber-900 font-medium">How was it paid?</span>
                <select value={how} onChange={(e) => setHow(e.target.value as PaidOutsideBankHow)}
                  className="mt-1 block w-full max-w-sm rounded-lg border border-amber-300 bg-white px-3 py-2">
                  {Object.entries(PAID_OUTSIDE_BANK_HOW).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-amber-900 font-medium">Note {how === 'other' ? '(required)' : '(optional)'}</span>
                <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500}
                  placeholder="e.g. Cash to Mike on the day"
                  className="mt-1 block w-full max-w-sm rounded-lg border border-amber-300 bg-white px-3 py-2" />
              </label>
              <div className="flex gap-2">
                <button type="button" disabled={pending} onClick={() => run(() => confirmPaidOutsideBank(invoiceId, how, note))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-700 text-white font-medium hover:bg-sage-800 disabled:opacity-60">
                  {pending && <Loader2 size={14} className="animate-spin" />}
                  Save
                </button>
                <button type="button" disabled={pending} onClick={() => setOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-900 hover:bg-amber-100">
                  Cancel
                </button>
              </div>
            </div>
          )}
          {err && <p className="mt-2 text-red-700">{err}</p>}
        </div>
      </div>
    </div>
  )
}
