// Sano AI assistant endpoint. Read-only.
//
// POST { messages: [{ role: 'user'|'assistant', content }], path }
//   -> { ok, text, links: [{ label, href }] } | { ok:false, error }
//
// Office staff only. The answer comes from the portal's own data through a
// fixed set of read-only lookups run with the signed-in user's access.
// Nothing is saved: no conversation, no question, no answer. The usage log
// records that a question was asked, its size and its estimated cost.

import { NextRequest, NextResponse } from 'next/server'
import { authoriseAi } from '@/lib/ai/access'
import { estimateTextCostUsd, textModel } from '@/lib/ai/config'
import { AiProviderError } from '@/lib/ai/openai'
import { parsePageContext } from '@/lib/ai/assistant/context'
import { answerQuestion, parseTurns } from '@/lib/ai/assistant/run'
import { toolRunContext } from '@/lib/ai/assistant/tools'
import { finishUsage } from '@/lib/ai/usage'
import { createClient } from '@/lib/supabase-server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { isTestEnv } from '@/lib/test-env'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 26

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
  const turns = parseTurns(p.messages)
  if (!turns) return fail(400, 'bad_request', 'Ask a question in up to 1,000 characters.')
  const page = parsePageContext(p.path)

  const auth = await authoriseAi('assistant', { action: 'ask', purpose: page.record?.type ?? 'general', model: textModel() })
  if (!auth.ok) return fail(auth.status, auth.code, auth.message)

  const svc = getServiceSupabase()
  const started = Date.now()
  try {
    // Lookups run as the signed-in user, never with the service role.
    const answer = await answerQuestion(turns, toolRunContext(createClient(), page))
    await finishUsage(svc, auth.actor.usageId, {
      model: answer.model, inputTokens: answer.inputTokens, outputTokens: answer.outputTokens,
      costUsd: estimateTextCostUsd(answer.inputTokens, answer.outputTokens, answer.model),
      ok: true, durationMs: Date.now() - started,
    })
    return NextResponse.json({ ok: true, text: answer.text, links: answer.links })
  } catch (e) {
    const code = e instanceof AiProviderError ? e.code : 'error'
    await finishUsage(svc, auth.actor.usageId, { ok: false, errorCode: code, durationMs: Date.now() - started })
    return fail(502, code, 'The assistant is not available right now.', e instanceof AiProviderError ? e.detail : null)
  }
}
