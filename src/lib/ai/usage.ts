// Sano AI — usage log, rate limit and monthly budget.
//
// One row per AI request in `public.ai_usage` (docs/db/2026-12-11-ai-usage.sql).
// The row holds who, which feature, the model, sizes and an estimated cost.
// It never holds the text or the audio.
//
// The log is also what the limits are measured from, so if it cannot be
// read the request is REFUSED (fail closed): AI stops, the portal carries on.

import type { SupabaseClient } from '@supabase/supabase-js'
import { nzToday } from '@/lib/nz-date'
import {
  AI_PROVIDER, RATE_LIMIT_PER_DAY, RATE_LIMIT_PER_MINUTE, usdToNzd, type AiFeature,
} from './config'
import type { AiRole } from './settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SB = SupabaseClient<any, 'public'>

export interface UsageRow {
  userId: string
  role: AiRole
  feature: AiFeature
  /** e.g. the wording action, or 'dictate'. */
  action: string
  /** What kind of field it was used on. Never the field's contents. */
  purpose: string | null
  model: string
  inputTokens?: number
  outputTokens?: number
  audioSeconds?: number
  costUsd: number
  ok: boolean
  errorCode?: string | null
  durationMs?: number
}

export interface UsageStart {
  userId: string
  role: AiRole
  feature: AiFeature
  action: string
  purpose: string | null
  model: string
}

/**
 * Record that a request has STARTED, before any limit is checked or the
 * provider is called. Counting comes after recording, so a burst of
 * simultaneous requests cannot all slip under the limit together.
 * Returns the row id, or null if the log could not be written (the caller
 * then refuses the request).
 */
export async function startUsage(svc: SB, row: UsageStart): Promise<string | null> {
  try {
    const { data, error } = await svc.from('ai_usage').insert({
      user_id: row.userId, actor_role: row.role, provider: AI_PROVIDER, feature: row.feature,
      action: row.action, purpose: row.purpose, model: row.model, cost_usd: 0, ok: false, error_code: 'started',
    }).select('id').single()
    if (error || !data) return null
    return (data as { id: string }).id
  } catch {
    return null
  }
}

export interface UsageFinish {
  model?: string
  inputTokens?: number
  outputTokens?: number
  audioSeconds?: number
  costUsd?: number
  ok: boolean
  errorCode?: string | null
  durationMs?: number
}

/** Complete the row written by startUsage. Never throws. */
export async function finishUsage(svc: SB, id: string, done: UsageFinish): Promise<void> {
  try {
    await svc.from('ai_usage').update({
      ...(done.model ? { model: done.model } : {}),
      input_tokens: done.inputTokens ?? null,
      output_tokens: done.outputTokens ?? null,
      audio_seconds: done.audioSeconds ?? null,
      cost_usd: done.costUsd ?? 0,
      ok: done.ok,
      error_code: done.ok ? null : (done.errorCode ?? 'error'),
      duration_ms: done.durationMs ?? null,
    }).eq('id', id)
  } catch {
    /* swallow */
  }
}

/** Write a complete usage row in one go. Never throws. */
export async function recordUsage(svc: SB, row: UsageRow): Promise<void> {
  try {
    await svc.from('ai_usage').insert({
      user_id: row.userId,
      actor_role: row.role,
      provider: AI_PROVIDER,
      feature: row.feature,
      action: row.action,
      purpose: row.purpose,
      model: row.model,
      input_tokens: row.inputTokens ?? null,
      output_tokens: row.outputTokens ?? null,
      audio_seconds: row.audioSeconds ?? null,
      cost_usd: row.costUsd,
      ok: row.ok,
      error_code: row.errorCode ?? null,
      duration_ms: row.durationMs ?? null,
    })
  } catch {
    /* swallow */
  }
}

/** First instant of the current NZ calendar month, as an ISO string. */
export function nzMonthStartIso(now: Date = new Date()): string {
  const ym = nzToday(now).slice(0, 7) // YYYY-MM in Pacific/Auckland
  // Midnight NZ is 11:00 or 12:00 UTC the day before. Using 11:00 UTC of the
  // previous day can only start the window up to an hour early, which makes
  // the budget marginally stricter, never looser.
  const first = new Date(`${ym}-01T00:00:00Z`)
  return new Date(first.getTime() - 13 * 60 * 60 * 1000).toISOString()
}

export type LimitCheck =
  | { ok: true; monthSpendNzd: number }
  | { ok: false; code: 'usage_unavailable' | 'budget_reached' | 'rate_limited'; message: string }

// Requests refused for being over a limit do not themselves count towards
// the rate limit, or one burst would lock a user out indefinitely.
const COUNTED = 'error_code.is.null,error_code.not.in.(rate_limited,budget_reached)'

/**
 * Budget + rate limit, measured from the usage log. Call AFTER startUsage
 * has recorded this request, and before the provider is called: the
 * counts include the request being checked.
 */
export async function checkLimits(svc: SB, userId: string, budgetNzd: number, now: Date = new Date()): Promise<LimitCheck> {
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
  const minuteAgo = new Date(now.getTime() - 60 * 1000).toISOString()

  const [month, day, minute] = await Promise.all([
    svc.from('ai_usage').select('cost_usd').gte('created_at', nzMonthStartIso(now)).limit(20000),
    svc.from('ai_usage').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', dayAgo).or(COUNTED),
    svc.from('ai_usage').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', minuteAgo).or(COUNTED),
  ])

  if (month.error || day.error || minute.error) {
    return { ok: false, code: 'usage_unavailable', message: 'AI is not available right now.' }
  }

  const spendUsd = ((month.data ?? []) as { cost_usd: number | string | null }[])
    .reduce((sum, r) => sum + (Number(r.cost_usd) || 0), 0)
  const monthSpendNzd = usdToNzd(spendUsd)

  if (monthSpendNzd >= budgetNzd) {
    return { ok: false, code: 'budget_reached', message: 'The monthly AI budget has been reached.' }
  }
  if ((minute.count ?? 0) > RATE_LIMIT_PER_MINUTE || (day.count ?? 0) > RATE_LIMIT_PER_DAY) {
    return { ok: false, code: 'rate_limited', message: 'Too many AI requests. Try again shortly.' }
  }
  return { ok: true, monthSpendNzd }
}

export interface UsageSummary {
  available: boolean
  monthSpendNzd: number
  requests: number
  failed: number
  dictations: number
  improvements: number
  questions: number
  audioMinutes: number
}

/** This month's figures for the settings page. */
export async function loadUsageSummary(svc: SB, now: Date = new Date()): Promise<UsageSummary> {
  const empty: UsageSummary = {
    available: false, monthSpendNzd: 0, requests: 0, failed: 0, dictations: 0, improvements: 0, questions: 0, audioMinutes: 0,
  }
  try {
    const { data, error } = await svc
      .from('ai_usage')
      .select('feature, cost_usd, ok, audio_seconds')
      .gte('created_at', nzMonthStartIso(now))
      .limit(20000)
    if (error) return empty
    const rows = (data ?? []) as { feature: string; cost_usd: number | string | null; ok: boolean; audio_seconds: number | string | null }[]
    const usd = rows.reduce((s, r) => s + (Number(r.cost_usd) || 0), 0)
    const secs = rows.reduce((s, r) => s + (Number(r.audio_seconds) || 0), 0)
    return {
      available: true,
      monthSpendNzd: usdToNzd(usd),
      requests: rows.length,
      failed: rows.filter((r) => !r.ok).length,
      dictations: rows.filter((r) => r.feature === 'transcribe' && r.ok).length,
      improvements: rows.filter((r) => r.feature === 'improve' && r.ok).length,
      questions: rows.filter((r) => r.feature === 'assistant' && r.ok).length,
      audioMinutes: Math.round((secs / 60) * 10) / 10,
    }
  } catch {
    return empty
  }
}
