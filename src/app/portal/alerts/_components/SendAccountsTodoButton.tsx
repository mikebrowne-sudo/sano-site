'use client'

// Alerts page: send the Accounts to-do email (normally Mon + Thu) right now.

import { useState, useTransition } from 'react'
import { Mail, CheckCircle, AlertCircle } from 'lucide-react'
import { sendAccountsTodoNow, type SendAccountsTodoResult } from '../_actions-accounts-todo'

export function SendAccountsTodoButton() {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<SendAccountsTodoResult | null>(null)

  function handleSend() {
    setResult(null)
    startTransition(async () => {
      try {
        setResult(await sendAccountsTodoNow())
      } catch (e) {
        setResult({ error: (e as Error).message })
      }
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sage-100 bg-white px-4 py-3 mb-8">
      <div className="text-sm text-sage-700 mr-auto">
        <span className="font-medium text-sage-800">Accounts to-do email</span>
        {' '}— the list of money to chase and jobs to bill. Goes to Carol and Mike every Monday and Thursday morning.
      </div>
      <button
        type="button"
        onClick={handleSend}
        disabled={isPending}
        className="inline-flex items-center gap-2 bg-sage-500 text-white font-medium px-4 py-2.5 rounded-lg text-sm hover:bg-sage-700 transition-colors disabled:opacity-50"
      >
        <Mail size={14} />
        {isPending ? 'Sending…' : 'Email it now'}
      </button>
      {result && 'error' in result && (
        <span className="inline-flex items-center gap-1.5 text-sm text-red-600 basis-full">
          <AlertCircle size={14} /> {result.error}
        </span>
      )}
      {result && 'ok' in result && (
        <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700 basis-full">
          <CheckCircle size={14} />
          {'nothing' in result
            ? 'Nothing to sort right now — no email sent.'
            : `Sent to ${result.to.join(' and ')} — ${result.count} thing${result.count === 1 ? '' : 's'} to sort.`}
        </span>
      )}
      {result && 'warning' in result && result.warning && (
        <span className="inline-flex items-center gap-1.5 text-sm text-amber-700 basis-full">
          <AlertCircle size={14} /> {result.warning}
        </span>
      )}
    </div>
  )
}
