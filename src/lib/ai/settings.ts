// Sano AI — settings.
//
// The AI switches live in the existing `workforce_settings` singleton
// (the portal's feature-flag store), so no new settings table is needed.
// Everything defaults to OFF: with the master switch off, or no provider
// key on the server, the portal renders and behaves exactly as before.

import type { SupabaseClient } from '@supabase/supabase-js'
import { getServiceSupabase } from '@/lib/supabase-service'
import { aiConfigured, DEFAULT_MONTHLY_BUDGET_NZD } from './config'
import { AI_FLAGS_OFF, type AiClientFlags } from './flags'

export interface AiSettings {
  /** Master switch. Off = no AI anywhere. */
  ai_enabled: boolean
  /** Microphone (voice-to-text) on text fields. */
  ai_voice_enabled: boolean
  /** Sparkle (improve wording) on text fields. */
  ai_assist_enabled: boolean
  /** The Sano AI assistant button (read-only questions). Office staff only. */
  ai_assistant_enabled: boolean
  /** Let contractors use the field tools in the contractor portal. */
  ai_contractor_enabled: boolean
  /** Hard monthly stop, NZ$, on the estimated spend. */
  ai_monthly_budget_nzd: number
}

export const AI_SETTINGS_DEFAULTS: AiSettings = {
  ai_enabled: false,
  ai_voice_enabled: true,
  ai_assist_enabled: true,
  ai_assistant_enabled: false,
  ai_contractor_enabled: false,
  ai_monthly_budget_nzd: DEFAULT_MONTHLY_BUDGET_NZD,
}

export type AiRole = 'admin' | 'contractor'

export { AI_FLAGS_OFF, type AiClientFlags } from './flags'

export function parseAiSettings(raw: unknown): AiSettings {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const bool = (k: keyof AiSettings) =>
    typeof v[k] === 'boolean' ? (v[k] as boolean) : (AI_SETTINGS_DEFAULTS[k] as boolean)
  const budget = Number(v.ai_monthly_budget_nzd)
  return {
    ai_enabled: bool('ai_enabled'),
    ai_voice_enabled: bool('ai_voice_enabled'),
    ai_assist_enabled: bool('ai_assist_enabled'),
    ai_assistant_enabled: bool('ai_assistant_enabled'),
    ai_contractor_enabled: bool('ai_contractor_enabled'),
    ai_monthly_budget_nzd:
      Number.isFinite(budget) && budget >= 0 && budget <= 1000
        ? budget
        : AI_SETTINGS_DEFAULTS.ai_monthly_budget_nzd,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SB = SupabaseClient<any, 'public'>

/**
 * Read the AI settings. Uses the service client so the answer is the same
 * for every role (a contractor session may not be able to read the
 * settings row). Any failure returns the all-off defaults.
 */
export async function loadAiSettings(client?: SB): Promise<AiSettings> {
  try {
    const supabase = client ?? getServiceSupabase()
    const { data, error } = await supabase
      .from('workforce_settings')
      .select('value')
      .eq('key', 'default')
      .maybeSingle()
    if (error) return AI_SETTINGS_DEFAULTS
    return parseAiSettings((data as { value?: unknown } | null)?.value)
  } catch {
    return AI_SETTINGS_DEFAULTS
  }
}

/** Which field tools a role may use, given the settings and server config. */
export function flagsForRole(settings: AiSettings, role: AiRole, configured = aiConfigured()): AiClientFlags {
  if (!configured || !settings.ai_enabled) return AI_FLAGS_OFF
  if (role === 'contractor' && !settings.ai_contractor_enabled) return AI_FLAGS_OFF
  return {
    voice: settings.ai_voice_enabled,
    assist: settings.ai_assist_enabled,
    // The assistant answers business questions, so it is for office staff only.
    assistant: role === 'admin' && settings.ai_assistant_enabled,
  }
}

/** For layouts: the flags to hand the browser. Never throws. */
export async function loadAiClientFlags(role: AiRole): Promise<AiClientFlags> {
  if (!aiConfigured()) return AI_FLAGS_OFF
  return flagsForRole(await loadAiSettings(), role)
}
