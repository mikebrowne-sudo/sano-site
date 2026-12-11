// Sano AI — central provider + model configuration.
//
// Every AI feature reads its model, price and limit from here, so a model
// or provider swap is a change to this file (or an env var), never to an
// individual portal feature.
//
// Prices were read from the provider's own pricing page
// (developers.openai.com/api/docs/pricing) on 2026-12-11. They only drive
// the usage estimate and the monthly budget stop — the real bill is
// whatever the provider invoices, so re-check them when a model changes.

export type AiFeature = 'transcribe' | 'improve' | 'assistant'

export const AI_PROVIDER = 'openai' as const

/** Overridable so tests can point at an unreachable host. */
export function openAiBaseUrl(): string {
  return process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1'
}

/** Model ids. Override per environment without a code change. */
export function transcribeModel(): string {
  // gpt-4o-transcribe, gpt-4o-mini-transcribe and whisper-1 shut down on
  // 2027-02-26; gpt-transcribe is the provider's recommended replacement.
  return process.env.AI_TRANSCRIBE_MODEL?.trim() || 'gpt-transcribe'
}
export function textModel(): string {
  // Chosen by live evaluation on 2026-12-11: 12/12 meaning-preservation cases,
  // about 2 s a request, and available without organisation verification
  // (gpt-5-mini is not).
  return process.env.AI_TEXT_MODEL?.trim() || 'gpt-6-luna'
}
/**
 * Optional. Only sent when set — not every text model accepts it, and the
 * accepted values differ by model (e.g. "low", or "none" on newer ones).
 */
export function textReasoningEffort(): string | null {
  const set = process.env.AI_TEXT_REASONING_EFFORT?.trim()
  if (set) return set === 'default' ? null : set
  // Rewording needs no deliberation; "none" keeps gpt-6 models quick.
  return textModel().startsWith('gpt-6') ? 'none' : null
}
export function providerTimeoutMs(): number {
  const n = Number(process.env.AI_PROVIDER_TIMEOUT_MS)
  return Number.isFinite(n) && n > 0 ? n : PROVIDER_TIMEOUT_MS
}

/** True when a provider key is visible to this code. Never exposes the key. */
export function aiKeyPresent(): boolean {
  return !!process.env.OPENAI_API_KEY?.trim()
}

/**
 * Is this environment allowed to use AI at all?
 *
 * A test environment is. The live site is only when AI_PRODUCTION_ENABLED
 * is exactly "true", a deliberate switch set at go-live. This exists because
 * a key saved for deploy previews only was found to be visible to production
 * code (2026-12-11): the hosting platform's per-context settings are not
 * relied on to keep a key out of production.
 */
export function aiAllowedHere(): boolean {
  return process.env.NEXT_PUBLIC_SANO_ENV === 'test' || process.env.AI_PRODUCTION_ENABLED === 'true'
}

/** True when AI can actually be used here: a key is present AND this environment is allowed to use it. */
export function aiConfigured(): boolean {
  return aiKeyPresent() && aiAllowedHere()
}

// ── Estimated prices (USD) ────────────────────────────────────────────
const TRANSCRIBE_USD_PER_MINUTE: Record<string, number> = {
  'gpt-transcribe': 0.0045,
  'gpt-4o-transcribe': 0.006,
  'gpt-4o-mini-transcribe': 0.003,
  'whisper-1': 0.006,
}
/** [input, output] per 1M tokens. */
const TEXT_USD_PER_1M: Record<string, [number, number]> = {
  'gpt-6-luna': [0.10, 0.50],
  'gpt-5.6-luna': [0.20, 1.20],
  'gpt-5.4-mini': [0.75, 4.50],
  'gpt-5.4-nano': [0.20, 1.25],
  'gpt-5-mini': [0.25, 2.00],
  'gpt-5-nano': [0.05, 0.40],
  'gpt-4.1-mini': [0.40, 1.60],
  'gpt-4o-mini': [0.15, 0.60],
}
// An unlisted model is costed at the dearest listed rate, so the budget
// stop errs on the side of stopping early.
const FALLBACK_TRANSCRIBE_USD_PER_MINUTE = 0.006
const FALLBACK_TEXT_USD_PER_1M: [number, number] = [0.75, 4.50]
/** Rough conversion for the NZ$ budget. Deliberately on the high side. */
export const USD_TO_NZD = 1.8

export function estimateTranscribeCostUsd(seconds: number, model: string = transcribeModel()): number {
  const rate = TRANSCRIBE_USD_PER_MINUTE[model] ?? FALLBACK_TRANSCRIBE_USD_PER_MINUTE
  return round6((Math.max(0, seconds) / 60) * rate)
}
export function estimateTextCostUsd(inputTokens: number, outputTokens: number, model: string = textModel()): number {
  const [inRate, outRate] = TEXT_USD_PER_1M[model] ?? FALLBACK_TEXT_USD_PER_1M
  return round6(
    (Math.max(0, inputTokens) / 1_000_000) * inRate +
    (Math.max(0, outputTokens) / 1_000_000) * outRate,
  )
}
export function usdToNzd(usd: number): number {
  return Math.round(usd * USD_TO_NZD * 100) / 100
}
function round6(n: number): number {
  return Math.round(n * 1_000_000) / 1_000_000
}

// ── Limits ────────────────────────────────────────────────────────────
/** Longest single dictation. The recorder stops itself at this point. */
export const MAX_DICTATION_SECONDS = 120
/** Upload ceiling. Netlify functions cap request bodies at about 6 MB. */
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024
/** Longest text the wording helper will accept. */
export const MAX_IMPROVE_CHARS = 6000
/** Per-user request ceilings (all AI features together). */
export const RATE_LIMIT_PER_MINUTE = 12
export const RATE_LIMIT_PER_DAY = 300
/** Provider call timeout. Netlify cuts functions off at about 26 s. */
export const PROVIDER_TIMEOUT_MS = 20_000

export const DEFAULT_MONTHLY_BUDGET_NZD = 50
