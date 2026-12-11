// Sano AI — admin settings. Switches, monthly budget and this month's use.

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { isAdminUser } from '@/lib/is-admin'
import { aiConfigured } from '@/lib/ai/config'
import { loadAiSettings } from '@/lib/ai/settings'
import { loadUsageSummary } from '@/lib/ai/usage'
import { AiSettingsForm } from './_components/AiSettingsForm'

export const dynamic = 'force-dynamic'

export default async function AiSettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) notFound()

  const [settings, usage] = await Promise.all([
    loadAiSettings(supabase),
    loadUsageSummary(getServiceSupabase()),
  ])
  const configured = aiConfigured()

  return (
    <div className="max-w-2xl">
      <Link href="/portal/settings" className="inline-flex items-center gap-1.5 text-sm text-sage-600 hover:text-sage-800 transition-colors mb-4">
        <ArrowLeft size={14} />
        Back to settings
      </Link>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-sage-800">AI assistant</h1>
        <p className="text-sm text-sage-500 mt-0.5">
          Optional helpers on text fields: a microphone to dictate, and a sparkle to tidy up wording.
          With these off, the portal works exactly as it always has.
        </p>
      </header>

      {!configured && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No AI provider key is set on the server yet, so nothing will appear even when switched on.
        </p>
      )}
      {!usage.available && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          The usage log table has not been created yet. AI requests are refused until it exists.
        </p>
      )}

      <section className="mb-8 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-sage-800">This month</h2>
        <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Stat label="Estimated cost" value={`$${usage.monthSpendNzd.toFixed(2)}`} sub={`of $${settings.ai_monthly_budget_nzd.toFixed(2)}`} />
          <Stat label="Dictations" value={String(usage.dictations)} sub={`${usage.audioMinutes} min`} />
          <Stat label="Wording fixes" value={String(usage.improvements)} />
          <Stat label="Questions" value={String(usage.questions)} />
          <Stat label="Failed requests" value={String(usage.failed)} />
        </dl>
        <p className="mt-3 text-xs text-sage-500">
          Cost is an estimate in NZ dollars from request sizes. The provider&rsquo;s own invoice is the real figure.
        </p>
      </section>

      <AiSettingsForm initial={settings} />
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <dt className="text-xs text-sage-500">{label}</dt>
      <dd className="text-lg font-semibold text-sage-800">{value}</dd>
      {sub && <dd className="text-xs text-sage-500">{sub}</dd>}
    </div>
  )
}
