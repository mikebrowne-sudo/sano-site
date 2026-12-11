'use client'

import { useState, useTransition } from 'react'
import type { AiSettings } from '@/lib/ai/settings'
import { updateAiSettings } from '../_actions'

export function AiSettingsForm({ initial }: { initial: AiSettings }) {
  const [pending, startTransition] = useTransition()
  const [values, setValues] = useState<AiSettings>(initial)
  const [budget, setBudget] = useState(String(initial.ai_monthly_budget_nzd))
  const [feedback, setFeedback] = useState<null | { kind: 'ok' | 'error'; text: string }>(null)

  function set<K extends keyof AiSettings>(k: K, v: AiSettings[K]) {
    setValues((s) => ({ ...s, [k]: v }))
    setFeedback(null)
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFeedback(null)
    startTransition(async () => {
      const r = await updateAiSettings({ ...values, ai_monthly_budget_nzd: Number(budget) })
      setFeedback('error' in r ? { kind: 'error', text: r.error } : { kind: 'ok', text: 'Settings saved.' })
    })
  }

  const off = !values.ai_enabled

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
        <Toggle
          label="AI features"
          description="Master switch. When off, no AI buttons appear anywhere and nothing is sent to the AI provider."
          checked={values.ai_enabled}
          onChange={(v) => set('ai_enabled', v)}
        />
        <Toggle
          label="Voice-to-text"
          description="A microphone beside text fields. Tap, speak, tap again: the words are added to the field. Recordings are not kept."
          checked={values.ai_voice_enabled}
          onChange={(v) => set('ai_voice_enabled', v)}
          disabled={off}
        />
        <Toggle
          label="Improve wording"
          description="A sparkle beside text fields that tidies up what is already written. It never saves or sends anything."
          checked={values.ai_assist_enabled}
          onChange={(v) => set('ai_assist_enabled', v)}
          disabled={off}
        />
        <Toggle
          label="Sano AI assistant"
          description="A small button in the corner of the portal for asking questions in plain words: today's jobs, overdue invoices, what needs doing in accounts, the history at a property. It only looks things up; it cannot change, send or delete anything. Office staff only."
          checked={values.ai_assistant_enabled}
          onChange={(v) => set('ai_assistant_enabled', v)}
          disabled={off}
        />
        <Toggle
          label="Contractors"
          description="Also show these helpers in the contractor portal (job notes). Leave off until Mike and Carol have tried them."
          checked={values.ai_contractor_enabled}
          onChange={(v) => set('ai_contractor_enabled', v)}
          disabled={off}
        />
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <label className="block">
          <span className="block text-sm font-semibold text-sage-800 mb-1.5">Monthly budget (NZ$)</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            max="1000"
            step="1"
            value={budget}
            onChange={(e) => { setBudget(e.target.value); setFeedback(null) }}
            className="w-40 rounded-lg border border-sage-200 px-4 py-3 text-sm text-sage-800 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent"
          />
          <span className="block text-xs text-sage-500 mt-1">
            When the estimated cost for the month reaches this, AI stops until next month. The portal carries on as normal.
          </span>
        </label>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-sage-500 text-white font-semibold px-5 py-2.5 rounded-lg text-sm hover:bg-sage-700 transition-colors disabled:opacity-50"
        >
          {pending ? 'Saving…' : 'Save settings'}
        </button>
        {feedback && (
          <span className={feedback.kind === 'ok' ? 'text-sm text-sage-700' : 'text-sm text-red-600'} role="status">
            {feedback.text}
          </span>
        )}
      </div>
    </form>
  )
}

function Toggle({ label, description, checked, onChange, disabled }: {
  label: string; description: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  return (
    <label className={'flex items-start gap-3 ' + (disabled ? 'opacity-50' : 'cursor-pointer')}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-sage-300 text-sage-500 focus:ring-sage-500"
      />
      <span>
        <span className="block text-sm font-semibold text-sage-800">{label}</span>
        <span className="block text-xs text-sage-600 mt-0.5">{description}</span>
      </span>
    </label>
  )
}
