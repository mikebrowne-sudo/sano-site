/** @jest-environment node */
const getUser = jest.fn()
jest.mock('@/lib/supabase-server', () => ({ createClient: () => ({ auth: { getUser: () => getUser() } }) }))
jest.mock('@/lib/ai/settings', () => ({ loadAiSettings: async () => ({ ai_enabled: false }) }))
jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ from: () => ({ select: () => ({ limit: async () => ({ error: null }) }) }) }),
}))

import { GET } from '@/app/api/health/env/route'

const env = { ...process.env }
beforeEach(() => {
  jest.clearAllMocks()
  process.env = { ...env, NEXT_PUBLIC_SUPABASE_URL: 'https://rcfzlvablzehyawmrdqs.supabase.co', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'a', SUPABASE_SERVICE_ROLE_KEY: 'b', OPENAI_API_KEY: 'sk-secret-value', SANO_TEST_INBOX: 'inbox@example.com' }
  delete process.env.NEXT_PUBLIC_SANO_ENV
  delete process.env.AI_PRODUCTION_ENABLED
})
afterAll(() => { process.env = env })

describe('GET /api/health/env', () => {
  it('tells a signed-out visitor nothing', async () => {
    getUser.mockResolvedValue({ data: { user: null } })
    const res = await GET()
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ ok: false, error: 'Not available.' })
  })

  it('tells a signed-in non-admin nothing', async () => {
    getUser.mockResolvedValue({ data: { user: { email: 'cleaner.test@example.com' } } })
    expect((await GET()).status).toBe(401)
  })

  it('refuses if the session cannot be read', async () => {
    getUser.mockRejectedValue(new Error('boom'))
    expect((await GET()).status).toBe(401)
  })

  it('gives an administrator the full picture, without any key', async () => {
    getUser.mockResolvedValue({ data: { user: { email: 'michael@sano.nz' } } })
    const res = await GET()
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(body).toMatchObject({
      environment: 'production', database: 'production',
      ai_key_present: true, ai_usable_here: false, ai_switched_on: false,
      preview_only_settings_visible: ['OPENAI_API_KEY', 'SANO_TEST_INBOX'],
    })
    // describes the secret without revealing it
    expect(body.ai_key_shape).toMatchObject({ present: true, length: 15, looks_like_a_real_key: false })
    expect(body.ai_key_shape.fingerprint).toMatch(/^[0-9a-f]{8}$/)
    const text = JSON.stringify(body)
    expect(text).not.toContain('sk-secret-value')
    expect(text).not.toContain('inbox@example.com')
  })
})
