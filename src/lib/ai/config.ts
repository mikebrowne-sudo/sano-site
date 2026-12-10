// Sano AI — central provider + model configuration.
//
// Every AI feature reads its model, price and limit from here, so a model
// or provider swap is a change to this file (or an env var), never to an
// individual portal feature.
//
// PRICES ARE PLANNING ESTIMATES. They were taken from third-party price
// trackers on 2026-12-11, not from the provider's own pricing page, and
// must be confirmed before the estimated-cost figures are relied on. They
// only drive the usage estimate and the monthly budget stop — the real
// bill is whatever the provider invoices.

export type AiFeature = 'transcribe' | 'improve'

export const AI_PROVIDER = 'openai' as const

export const OPENAI_BASE_URL = 'https://api.openai.com/v1'

/** Model ids. Override per environment without a code change. */
export function transcribeModel(): string {
  return process.env.AI_TRANSCRIBE_MODEL?.trim() || 'gpt-4o-mini-transcribe'
}
export function textModel(): string {
  return process.env.AI_TEXT_MODEL?.trim() || 'gpt-5-mini'
}
/** Optional. Only sent when set — not every text model accepts it. */
export function textReasoningEffort(): string | null {
  return process.env.AI_TEXT_REASONING_EFFORT?.trim() || null
}

/** True when the server holds a provider key. Never exposes the key. */
export function aiConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY?.trim()
}

// ── Estimated prices (USD) ────────────────────────────────────────────
export const PRICE_TRANSCRIBE_USD_PER_MINUTE = 0.003
export const PRICE_TEXT_USD_PER_1M_INPUT = 0.25
export const PRICE_TEXT_USD_PER_1M_OUTPUT = 2.0
/** Rough conversion for the NZ$ budget. Deliberately on the high side. */
export const USD_TO_NZD = 1.8

export function estimateTranscribeCostUsd(seconds: number): number {
  return round6((Math.max(0, seconds) / 60) * PRICE_TRANSCRIBE_USD_PER_MINUTE)
}
export function estimateTextCostUsd(inputTokens: number, outputTokens: number): number {
  return round6(
    (Math.max(0, inputTokens) / 1_000_000) * PRICE_TEXT_USD_PER_1M_INPUT +
    (Math.max(0, outputTokens) / 1_000_000) * PRICE_TEXT_USD_PER_1M_OUTPUT,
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
