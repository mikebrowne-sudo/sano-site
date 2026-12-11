// Sano AI — wording helper endpoint (the sparkle button).
//
// POST { text, action, purpose } → { ok, text, warning } | { ok:false, error }
//
// Nothing is saved here. The rewritten text goes back to the browser, which
// puts it in the field for the user to review, edit, undo or save by hand.

import { NextRequest, NextResponse } from 'next/server'
import { authoriseAi } from '@/lib/ai/access'
import { estimateTextCostUsd, MAX_IMPROVE_CHARS, textModel } from '@/lib/ai/config'
import {
  buildImproveMessages, cleanModelOutput, isAiPurpose, isImproveAction, maxOutputTokensFor,
} from '@/lib/ai/improve'
import { meaningWarning } from '@/lib/ai/meaning-check'
import { AiProviderError, completeText } from '@/lib/ai/openai'
import { recordUsage } from '@/lib/ai/usage'
import { getServiceSupabase } from '@/lib/supabase-service'
import { isTestEnv } from '@/lib/test-env'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 26

// `detail` (the provider's own reason) is only ever returned in a test environment.
const fail = (status: number, code: string, error: string, detail?: string | null) =>
  NextResponse.json({ ok: false, code, error, ...(isTestEnv() && detail ? { detail } : {}) }, { status })

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return fail(400, 'bad_request', 'Invalid request.')
  }
  const p = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  const text = typeof p.text === 'string' ? p.text : ''
  const action = isImproveAction(p.action) ? p.action : null
  const purpose = isAiPurpose(p.purpose) ? p.purpose : 'general'
  // Test environment only: try another model without a redeploy. Ignored in production.
  const trial = isTestEnv() && typeof p.model === 'string' && /^[a-z0-9.-]{3,40}$/.test(p.model)
    ? { model: p.model, effort: typeof p.effort === 'string' ? p.effort : null }
    : undefined

  if (!action) return fail(400, 'bad_request', 'Unknown action.')
  if (!text.trim()) return fail(400, 'empty', 'There is no text to improve yet.')
  if (text.length > MAX_IMPROVE_CHARS) return fail(400, 'too_long', 'That text is too long to improve in one go.')

  const auth = await authoriseAi('improve')
  if (!auth.ok) return fail(auth.status, auth.code, auth.message)

  const svc = getServiceSupabase()
  const started = Date.now()
  const base = {
    userId: auth.actor.userId, role: auth.actor.role, feature: 'improve' as const,
    action, purpose,
  }

  try {
    const result = await completeText(buildImproveMessages(text, action, purpose), maxOutputTokensFor(text), trial)
    const costUsd = estimateTextCostUsd(result.inputTokens, result.outputTokens, result.model)
    const improved = cleanModelOutput(result.text)

    if (!improved || result.truncated) {
      await recordUsage(svc, {
        ...base, model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens,
        costUsd, ok: false, errorCode: result.truncated ? 'truncated' : 'empty_reply', durationMs: Date.now() - started,
      })
      return fail(502, 'no_result', 'AI could not improve that. Your text has not been changed.')
    }

    await recordUsage(svc, {
      ...base, model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens,
      costUsd, ok: true, durationMs: Date.now() - started,
    })

    // The application, not the model, checks that the substance survived.
    const warning = meaningWarning(text, improved, action)
    return NextResponse.json({ ok: true, text: improved, warning })
  } catch (e) {
    const code = e instanceof AiProviderError ? e.code : 'error'
    await recordUsage(svc, {
      ...base, model: textModel(), costUsd: 0, ok: false, errorCode: code, durationMs: Date.now() - started,
    })
    return fail(502, code, 'AI is not available right now. Your text has not been changed.', e instanceof AiProviderError ? e.detail : null)
  }
}
