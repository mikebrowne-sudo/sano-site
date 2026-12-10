'use client'

// "No charge" toggle on the job page. Admin-only (the page only renders it for
// admins). See _actions-no-charge.ts for what it does and doesn't touch.

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { setJobNoCharge } from '../_actions-no-charge'

export function JobNoChargeButton({ jobId, isNoCharge }: { jobId: string; isNoCharge: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [err, setErr] = useState('')

  function run(next: boolean) {
    if (next && !window.confirm('Mark this job as No charge? It won’t be invoiced and drops off the Unbilled work list. Contractor pay isn’t affected.')) return
    setErr('')
    startTransition(async () => {
      const r = await setJobNoCharge(jobId, next)
      if ('error' in r) { setErr(r.error); return }
      router.refresh()
    })
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={() => run(!isNoCharge)}
        disabled={pending}
        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-gray-200 text-sage-600 hover:bg-sage-50 hover:text-sage-800 transition-colors disabled:opacity-60"
        title={isNoCharge ? 'Undo — this job should be invoiced after all' : 'This job is free (family, re-clean, test) — don’t invoice it'}
      >
        {pending && <Loader2 size={12} className="animate-spin" />}
        {isNoCharge ? 'Undo no charge' : 'No charge'}
      </button>
      {err && <span className="mt-1 text-xs text-red-700 max-w-xs text-right">{err}</span>}
    </span>
  )
}
