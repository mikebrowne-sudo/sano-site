// Sano AI — who is asking, and are they allowed.
//
// Every AI route calls `authoriseAi` first. It resolves the signed-in user
// to a role using the same rules the portal already uses (the admin
// allow-list in is-admin.ts, and the contractors row keyed on
// auth_user_id), then applies the AI settings, the rate limit and the
// monthly budget. The AI never widens what a user can reach: it is only
// offered to roles that could already type into the field by hand.

import { createClient } from '@/lib/supabase-server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { isAdminUser } from '@/lib/is-admin'
import { aiConfigured, type AiFeature } from './config'
import { flagsForRole, loadAiSettings, type AiRole } from './settings'
import { checkLimits, finishUsage, startUsage } from './usage'

export interface AiActor {
  userId: string
  role: AiRole
  /** The usage-log row for this request; complete it with finishUsage. */
  usageId: string
}

export interface AiRequestInfo {
  action: string
  purpose: string | null
  model: string
}

export type AiAuthResult =
  | { ok: true; actor: AiActor }
  | { ok: false; status: number; code: string; message: string }

const deny = (status: number, code: string, message: string): AiAuthResult => ({ ok: false, status, code, message })

export async function authoriseAi(feature: AiFeature, info: AiRequestInfo): Promise<AiAuthResult> {
  if (!aiConfigured()) return deny(503, 'not_configured', 'AI is not set up.')

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return deny(401, 'unauthenticated', 'Please sign in again.')

  let role: AiRole | null = null
  if (isAdminUser(user)) {
    role = 'admin'
  } else {
    // Contractor identity comes from the session, never from the request.
    const { data: contractor } = await supabase
      .from('contractors')
      .select('id')
      .eq('auth_user_id', user.id)
      .maybeSingle()
    if (contractor) role = 'contractor'
  }
  // Accountants (read-only finance) and anyone else: no AI.
  if (!role) return deny(403, 'forbidden', 'AI is not available for this login.')

  const settings = await loadAiSettings()
  const flags = flagsForRole(settings, role)
  const allowed = feature === 'transcribe' ? flags.voice : feature === 'assistant' ? !!flags.assistant : flags.assist
  if (!allowed) return deny(403, 'disabled', 'This AI feature is switched off.')

  // Record first, then count: see startUsage.
  const svc = getServiceSupabase()
  const usageId = await startUsage(svc, { userId: user.id, role, feature, ...info })
  if (!usageId) return deny(503, 'usage_unavailable', 'AI is not available right now.')

  const limits = await checkLimits(svc, user.id, settings.ai_monthly_budget_nzd)
  if (!limits.ok) {
    await finishUsage(svc, usageId, { ok: false, errorCode: limits.code })
    return deny(limits.code === 'rate_limited' ? 429 : 503, limits.code, limits.message)
  }

  return { ok: true, actor: { userId: user.id, role, usageId } }
}
