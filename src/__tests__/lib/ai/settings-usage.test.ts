/** @jest-environment node */
import { AI_SETTINGS_DEFAULTS, flagsForRole, parseAiSettings } from '@/lib/ai/settings'
import { checkLimits, nzMonthStartIso } from '@/lib/ai/usage'
import { estimateTextCostUsd, estimateTranscribeCostUsd, RATE_LIMIT_PER_MINUTE } from '@/lib/ai/config'

describe('AI settings', () => {
  it('defaults to everything off', () => {
    expect(parseAiSettings(null)).toEqual(AI_SETTINGS_DEFAULTS)
    expect(AI_SETTINGS_DEFAULTS.ai_enabled).toBe(false)
    expect(AI_SETTINGS_DEFAULTS.ai_contractor_enabled).toBe(false)
  })
  it('ignores junk values', () => {
    const s = parseAiSettings({ ai_enabled: 'yes', ai_monthly_budget_nzd: -5 })
    expect(s.ai_enabled).toBe(false)
    expect(s.ai_monthly_budget_nzd).toBe(50)
  })
  it('shows nothing when the master switch is off or no key is set', () => {
    const on = { ...AI_SETTINGS_DEFAULTS, ai_enabled: true }
    expect(flagsForRole(AI_SETTINGS_DEFAULTS, 'admin', true)).toEqual({ voice: false, assist: false })
    expect(flagsForRole(on, 'admin', false)).toEqual({ voice: false, assist: false })
    expect(flagsForRole(on, 'admin', true)).toEqual({ voice: true, assist: true })
  })
  it('keeps contractors off until explicitly enabled', () => {
    const on = { ...AI_SETTINGS_DEFAULTS, ai_enabled: true }
    expect(flagsForRole(on, 'contractor', true)).toEqual({ voice: false, assist: false })
    expect(flagsForRole({ ...on, ai_contractor_enabled: true, ai_assist_enabled: false }, 'contractor', true))
      .toEqual({ voice: true, assist: false })
  })
})

describe('cost estimates', () => {
  it('prices a minute of audio and a rewrite', () => {
    expect(estimateTranscribeCostUsd(60, 'gpt-transcribe')).toBeCloseTo(0.0045, 6)
    expect(estimateTranscribeCostUsd(60, 'some-future-model')).toBeCloseTo(0.006, 6)
    expect(estimateTextCostUsd(1_000_000, 1_000_000, 'gpt-5-mini')).toBeCloseTo(2.25, 6)
    expect(estimateTextCostUsd(1_000_000, 1_000_000, 'some-future-model')).toBeCloseTo(5.25, 6)
  })
})

// Fake of the three queries checkLimits makes, in order: month, day, minute.
function fakeSvc(opts: { monthRows?: { cost_usd: number }[]; day?: number; minute?: number; fail?: boolean }) {
  let call = 0
  const results = [
    { data: opts.monthRows ?? [], error: opts.fail ? { message: 'no table' } : null },
    { count: opts.day ?? 0, error: null },
    { count: opts.minute ?? 0, error: null },
  ]
  return {
    from() {
      const result = results[call++]
      const chain: Record<string, unknown> = {}
      for (const m of ['select', 'gte', 'eq', 'limit', 'or']) chain[m] = () => chain
      chain.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve)
      return chain
    },
  }
}

describe('checkLimits', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const run = (svc: unknown, budget = 50) => checkLimits(svc as any, 'user-1', budget)

  it('allows a request under budget and under the rate limit', async () => {
    const r = await run(fakeSvc({ monthRows: [{ cost_usd: 1 }, { cost_usd: 0.5 }] }))
    expect(r).toEqual({ ok: true, monthSpendNzd: 2.7 })
  })
  it('stops at the monthly budget', async () => {
    const r = await run(fakeSvc({ monthRows: [{ cost_usd: 30 }] }))
    expect(r).toMatchObject({ ok: false, code: 'budget_reached' })
  })
  it('stops everything with a zero budget', async () => {
    expect(await run(fakeSvc({}), 0)).toMatchObject({ ok: false, code: 'budget_reached' })
  })
  it('allows exactly the limit (the count includes the request being checked)', async () => {
    expect(await run(fakeSvc({ minute: RATE_LIMIT_PER_MINUTE }))).toMatchObject({ ok: true })
  })
  it('rate limits the request after that', async () => {
    const r = await run(fakeSvc({ minute: RATE_LIMIT_PER_MINUTE + 1 }))
    expect(r).toMatchObject({ ok: false, code: 'rate_limited' })
  })
  it('fails closed when the usage log cannot be read', async () => {
    const r = await run(fakeSvc({ fail: true }))
    expect(r).toMatchObject({ ok: false, code: 'usage_unavailable' })
  })
})

describe('nzMonthStartIso', () => {
  it('starts the month at NZ midnight on the 1st (never later)', () => {
    // 11 Dec 2026 NZ time. NZ midnight 1 Dec = 11:00 UTC on 30 Nov (NZDT).
    expect(nzMonthStartIso(new Date('2026-12-10T22:00:00Z'))).toBe('2026-11-30T11:00:00.000Z')
  })
  it('uses the NZ month, not the UTC month', () => {
    // 31 Dec 20:00 UTC is already 1 Jan in NZ.
    expect(nzMonthStartIso(new Date('2026-12-31T20:00:00Z'))).toBe('2026-12-31T11:00:00.000Z')
  })
})
