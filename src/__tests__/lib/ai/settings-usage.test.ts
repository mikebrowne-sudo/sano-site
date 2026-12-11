/** @jest-environment node */
import { AI_SETTINGS_DEFAULTS, flagsForRole, parseAiSettings } from '@/lib/ai/settings'
import { checkLimits, nzMonthStartIso } from '@/lib/ai/usage'
import { aiConfigured, aiKeyPresent, estimateTextCostUsd, estimateTranscribeCostUsd, RATE_LIMIT_PER_MINUTE } from '@/lib/ai/config'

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
    expect(flagsForRole(AI_SETTINGS_DEFAULTS, 'admin', true)).toMatchObject({ voice: false, assist: false, assistant: false })
    expect(flagsForRole(on, 'admin', false)).toMatchObject({ voice: false, assist: false, assistant: false })
    expect(flagsForRole(on, 'admin', true)).toEqual({ voice: true, assist: true, assistant: false })
    expect(flagsForRole({ ...on, ai_assistant_enabled: true }, 'admin', true).assistant).toBe(true)
  })
  it('keeps contractors off until explicitly enabled', () => {
    const on = { ...AI_SETTINGS_DEFAULTS, ai_enabled: true }
    expect(flagsForRole(on, 'contractor', true)).toMatchObject({ voice: false, assist: false, assistant: false })
    expect(flagsForRole({ ...on, ai_contractor_enabled: true, ai_assist_enabled: false }, 'contractor', true))
      .toEqual({ voice: true, assist: false, assistant: false })
    // the assistant is never offered to contractors, even with everything on
    expect(flagsForRole({ ...on, ai_contractor_enabled: true, ai_assistant_enabled: true }, 'contractor', true).assistant).toBe(false)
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

describe('AI key and environment', () => {
  const withEnv = (vars: Record<string, string | undefined>, fn: () => void) => () => {
    const before: Record<string, string | undefined> = {}
    for (const k of Object.keys(vars)) { before[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k] }
    try { fn() } finally { for (const k of Object.keys(before)) { if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k] } }
  }
  it('the live site ignores a key unless production AI was deliberately enabled', withEnv({ OPENAI_API_KEY: 'sk-x', NEXT_PUBLIC_SANO_ENV: undefined, AI_PRODUCTION_ENABLED: undefined }, () => {
    expect(aiKeyPresent()).toBe(true)
    expect(aiConfigured()).toBe(false)
  }))
  it('a test environment may use its key', withEnv({ OPENAI_API_KEY: 'sk-x', NEXT_PUBLIC_SANO_ENV: 'test', AI_PRODUCTION_ENABLED: undefined }, () => {
    expect(aiConfigured()).toBe(true)
  }))
  it('the live site may use a key once enabled', withEnv({ OPENAI_API_KEY: 'sk-x', NEXT_PUBLIC_SANO_ENV: undefined, AI_PRODUCTION_ENABLED: 'true' }, () => {
    expect(aiConfigured()).toBe(true)
  }))
  it('anything other than exactly "true" does not enable it', withEnv({ OPENAI_API_KEY: 'sk-x', NEXT_PUBLIC_SANO_ENV: undefined, AI_PRODUCTION_ENABLED: 'yes' }, () => {
    expect(aiConfigured()).toBe(false)
  }))
  it('no key means not usable anywhere', withEnv({ OPENAI_API_KEY: undefined, NEXT_PUBLIC_SANO_ENV: 'test' }, () => {
    expect(aiConfigured()).toBe(false)
  }))
})
