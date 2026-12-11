'use server'

// Sano AI — save the AI switches. Admin-only, audited.
//
// The switches live in the `workforce_settings` singleton next to the
// portal's other feature flags. Only the AI keys are changed here; every
// other setting keeps its current value.

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { loadWorkforceSettings } from '@/lib/workforce-settings'
import { parseAiSettings, type AiSettings } from '@/lib/ai/settings'

export async function updateAiSettings(input: AiSettings): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated.' }
  if (!isAdminUser(user)) return { error: 'Admin only.' }

  const budget = Number(input.ai_monthly_budget_nzd)
  if (!Number.isFinite(budget) || budget < 0 || budget > 1000) {
    return { error: 'Monthly budget must be between $0 and $1,000.' }
  }

  const current = await loadWorkforceSettings(supabase)
  const before = parseAiSettings(current)
  const after: AiSettings = {
    ai_enabled: !!input.ai_enabled,
    ai_voice_enabled: !!input.ai_voice_enabled,
    ai_assist_enabled: !!input.ai_assist_enabled,
    ai_assistant_enabled: !!input.ai_assistant_enabled,
    ai_contractor_enabled: !!input.ai_contractor_enabled,
    ai_monthly_budget_nzd: Math.round(budget * 100) / 100,
  }

  const { error } = await supabase
    .from('workforce_settings')
    .upsert({
      key: 'default',
      value: { ...current, ...after },
      updated_at: new Date().toISOString(),
      updated_by: user.id,
    }, { onConflict: 'key' })
  if (error) return { error: error.message }

  await supabase.from('audit_log').insert({
    actor_id: user.id,
    actor_role: 'admin',
    action: 'settings.ai_updated',
    entity_table: 'workforce_settings',
    entity_id: null,
    before,
    after,
  })

  revalidatePath('/portal', 'layout')
  revalidatePath('/contractor', 'layout')
  return { ok: true }
}
