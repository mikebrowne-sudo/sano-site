// Sano AI — voice-to-text endpoint (the microphone button).
//
// POST multipart { audio: File, seconds: string, purpose?: string }
//   → { ok, text } | { ok:false, error }
//
// The recording is held in memory for the length of this request, sent to
// the provider for transcription, and discarded. It is never written to
// the database, to storage or to a log. Nothing is saved to any record:
// the words go back to the browser and into the field the user is editing.

import { NextRequest, NextResponse } from 'next/server'
import { authoriseAi } from '@/lib/ai/access'
import {
  estimateTranscribeCostUsd, MAX_AUDIO_BYTES, MAX_DICTATION_SECONDS, transcribeModel,
} from '@/lib/ai/config'
import { isAiPurpose } from '@/lib/ai/improve'
import { AiProviderError, transcribeAudio } from '@/lib/ai/openai'
import { TRANSCRIBE_HINT } from '@/lib/ai/transcribe-hint'
import { recordUsage } from '@/lib/ai/usage'
import { getServiceSupabase } from '@/lib/supabase-service'
import { isTestEnv } from '@/lib/test-env'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 26

// `detail` (the provider's own reason) is only ever returned in a test environment.
const fail = (status: number, code: string, error: string, detail?: string | null) =>
  NextResponse.json({ ok: false, code, error, ...(isTestEnv() && detail ? { detail } : {}) }, { status })

const EXT: Record<string, string> = {
  'audio/webm': 'webm', 'audio/mp4': 'mp4', 'audio/m4a': 'm4a', 'audio/x-m4a': 'm4a',
  'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav',
}

export async function POST(request: NextRequest) {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'bad_request', 'Invalid request.')
  }
  const audio = form.get('audio')
  if (!(audio instanceof Blob) || audio.size === 0) return fail(400, 'no_audio', 'Nothing was recorded.')
  if (audio.size > MAX_AUDIO_BYTES) return fail(413, 'too_large', 'That recording is too long. Try a shorter one.')

  const mime = (audio.type || '').split(';')[0].trim().toLowerCase()
  const ext = EXT[mime]
  if (!ext) return fail(400, 'bad_audio', 'That recording format is not supported.')

  const purposeRaw = form.get('purpose')
  const purpose = isAiPurpose(purposeRaw) ? purposeRaw : 'general'
  // Test environment only: try another model without a redeploy. Ignored in production.
  const trialRaw = form.get('model')
  const trialModel = isTestEnv() && typeof trialRaw === 'string' && /^[a-z0-9.-]{3,40}$/.test(trialRaw) ? trialRaw : undefined
  // The browser's own timing. Only used for the cost estimate when the
  // provider does not report a duration, so it is clamped, not trusted.
  const claimed = Number(form.get('seconds'))
  const clientSeconds = Number.isFinite(claimed) ? Math.min(Math.max(claimed, 1), MAX_DICTATION_SECONDS + 10) : MAX_DICTATION_SECONDS

  const auth = await authoriseAi('transcribe')
  if (!auth.ok) return fail(auth.status, auth.code, auth.message)

  const svc = getServiceSupabase()
  const started = Date.now()
  const base = {
    userId: auth.actor.userId, role: auth.actor.role, feature: 'transcribe' as const,
    action: 'dictate', purpose,
  }

  try {
    const result = await transcribeAudio({ audio, filename: `dictation.${ext}`, hint: TRANSCRIBE_HINT, model: trialModel })
    const seconds = result.seconds ?? clientSeconds
    await recordUsage(svc, {
      ...base, model: result.model, audioSeconds: seconds,
      costUsd: estimateTranscribeCostUsd(seconds, result.model), ok: true, durationMs: Date.now() - started,
    })
    if (!result.text) return fail(422, 'no_speech', 'No speech was picked up. Try again.')
    return NextResponse.json({ ok: true, text: result.text })
  } catch (e) {
    const code = e instanceof AiProviderError ? e.code : 'error'
    await recordUsage(svc, {
      ...base, model: transcribeModel(), audioSeconds: clientSeconds, costUsd: 0,
      ok: false, errorCode: code, durationMs: Date.now() - started,
    })
    return fail(502, code, 'Voice-to-text is not available right now. Nothing was changed.', e instanceof AiProviderError ? e.detail : null)
  }
}
