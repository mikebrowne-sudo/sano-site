/** @jest-environment node */
import { isProductionDatabase, isTestEnv, PRODUCTION_SUPABASE_REF, TEST_SUPABASE_REF, supabaseUrl } from '@/lib/test-env'
import { redirectForTest } from '@/lib/resend-client'

const PROD = `https://${PRODUCTION_SUPABASE_REF}.supabase.co`
const TEST = `https://${TEST_SUPABASE_REF}.supabase.co`

const withEnv = (vars: Record<string, string | undefined>, fn: () => void | Promise<void>) => async () => {
  const before: Record<string, string | undefined> = {}
  for (const k of Object.keys(vars)) { before[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k] }
  try { await fn() } finally {
    for (const k of Object.keys(before)) { if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k] }
  }
}

describe('test environment switch', () => {
  it('is off unless explicitly set', withEnv({ NEXT_PUBLIC_SANO_ENV: undefined }, () => {
    expect(isTestEnv()).toBe(false)
  }))

  it('production connects to production as normal', withEnv({ NEXT_PUBLIC_SANO_ENV: undefined, NEXT_PUBLIC_SUPABASE_URL: PROD }, () => {
    expect(supabaseUrl()).toBe(PROD)
  }))

  it('a test environment connects to the test database', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', NEXT_PUBLIC_SUPABASE_URL: TEST }, () => {
    expect(supabaseUrl()).toBe(TEST)
  }))

  it('a test environment REFUSES the production database', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', NEXT_PUBLIC_SUPABASE_URL: PROD }, () => {
    expect(() => supabaseUrl()).toThrow(/PRODUCTION database/)
    expect(isProductionDatabase(PROD)).toBe(true)
  }))
})

describe('the live site', () => {
  it('REFUSES the test database', withEnv({ NEXT_PUBLIC_SANO_ENV: undefined, NEXT_PUBLIC_SUPABASE_URL: TEST }, () => {
    expect(() => supabaseUrl()).toThrow(/NOT a test environment/)
  }))
})

describe('test environment email', () => {
  it('sends nothing when there is no test inbox', () => {
    expect(redirectForTest({ to: 'customer@example.com', subject: 'Invoice' }, null)).toBeNull()
  })

  it('redirects every recipient to the test inbox and drops cc/bcc', () => {
    const out = redirectForTest(
      { from: 'Sano <noreply@sano.nz>', to: ['customer@example.com'], cc: ['accounts@example.com'], bcc: 'x@example.com', subject: 'Invoice INV-0001', html: '<p>hi</p>' },
      'tester@sano.nz',
    )!
    expect(out.to).toEqual(['tester@sano.nz'])
    expect(out.cc).toBeUndefined()
    expect(out.bcc).toBeUndefined()
    expect(out.subject).toBe('[TEST to: customer@example.com, accounts@example.com, x@example.com] Invoice INV-0001')
    expect(out.html).toBe('<p>hi</p>')
  })

  it('the client never calls the provider in a test environment without an inbox', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', SANO_TEST_INBOX: undefined }, async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockRejectedValue(new Error('network must not be used'))
    const { Resend } = await import('@/lib/resend-client')
    const r = await new Resend(undefined).emails.send({ from: 'a@sano.nz', to: 'customer@example.com', subject: 's', html: 'h' })
    expect(r.error).toBeNull()
    expect(r.data?.id).toMatch(/^test-email-/)
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  }))

  it('redirects through the provider when an inbox and key are set', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', SANO_TEST_INBOX: 'tester@sano.nz' }, async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 'real-1' }), { status: 200, headers: { 'content-type': 'application/json' } }))
    const { Resend } = await import('@/lib/resend-client')
    await new Resend('re_fake').emails.send({ from: 'a@sano.nz', to: 'customer@example.com', cc: 'boss@example.com', subject: 'Quote', html: 'h' })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const body = JSON.parse(String((fetchSpy.mock.calls[0][1] as RequestInit).body))
    expect(body.to).toEqual(['tester@sano.nz'])
    expect(body.cc).toBeUndefined()
    expect(body.subject).toContain('[TEST to: customer@example.com, boss@example.com]')
    fetchSpy.mockRestore()
  }))
})

describe('test environment SMS and payments', () => {
  it('never calls Twilio', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', TWILIO_ACCOUNT_SID: 'ACreal', TWILIO_AUTH_TOKEN: 'tok', TWILIO_FROM_NUMBER: '+6400' }, async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockRejectedValue(new Error('network must not be used'))
    const { sendTwilioSms } = await import('@/lib/notifications/twilio')
    const r = await sendTwilioSms({ to: '021 000 000', body: 'hi' })
    expect(r.ok).toBe(true)
    expect(r.message_id).toMatch(/^SMtest/)
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  }))

  it('refuses a live Stripe key', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', STRIPE_SECRET_KEY: 'sk_live_abc' }, async () => {
    const { getStripe } = await import('@/lib/stripe')
    expect(() => getStripe()).toThrow(/LIVE Stripe key in a test environment/)
  }))

  it('accepts a Stripe test key', withEnv({ NEXT_PUBLIC_SANO_ENV: 'test', STRIPE_SECRET_KEY: 'sk_test_abc' }, async () => {
    const { getStripe } = await import('@/lib/stripe')
    expect(() => getStripe()).not.toThrow()
  }))
})
