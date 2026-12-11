/** @jest-environment node */
import { NextRequest } from 'next/server'

const authoriseAi = jest.fn()
const completeText = jest.fn()
const finishUsage = jest.fn()

jest.mock('@/lib/ai/access', () => ({ authoriseAi: (...a: unknown[]) => authoriseAi(...a) }))
jest.mock('@/lib/ai/openai', () => {
  class AiProviderError extends Error { code: string; constructor(code: string, m: string) { super(m); this.code = code } }
  return { AiProviderError, completeText: (...a: unknown[]) => completeText(...a) }
})
jest.mock('@/lib/ai/usage', () => ({ finishUsage: (...a: unknown[]) => finishUsage(...a) }))
jest.mock('@/lib/supabase-service', () => ({ getServiceSupabase: () => ({}) }))

import { POST } from '@/app/api/ai/improve/route'
import { AiProviderError } from '@/lib/ai/openai'

const req = (body: unknown) =>
  new NextRequest('http://localhost/api/ai/improve', { method: 'POST', body: JSON.stringify(body) })

const allow = () => authoriseAi.mockResolvedValue({ ok: true, actor: { userId: 'u1', role: 'admin', usageId: 'row-1' } })

beforeEach(() => { jest.clearAllMocks() })

describe('POST /api/ai/improve', () => {
  it('rejects an unknown action before doing anything', async () => {
    const res = await POST(req({ text: 'hi', action: 'delete_all' }))
    expect(res.status).toBe(400)
    expect(authoriseAi).not.toHaveBeenCalled()
  })

  it('rejects empty text without calling the provider', async () => {
    const res = await POST(req({ text: '   ', action: 'improve' }))
    expect(res.status).toBe(400)
    expect(completeText).not.toHaveBeenCalled()
  })

  it('refuses when the user is not allowed, and never calls the provider', async () => {
    authoriseAi.mockResolvedValue({ ok: false, status: 403, code: 'forbidden', message: 'AI is not available for this login.' })
    const res = await POST(req({ text: 'tidy this', action: 'improve' }))
    expect(res.status).toBe(403)
    expect(completeText).not.toHaveBeenCalled()
    expect(finishUsage).not.toHaveBeenCalled()
  })

  it('returns the improved text and logs usage without the text', async () => {
    allow()
    completeText.mockResolvedValue({ text: 'Three bedroom clean for $550.', model: 'm', inputTokens: 200, outputTokens: 20, truncated: false })
    const res = await POST(req({ text: '3 bed clean $550', action: 'improve', purpose: 'quote_description' }))
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.ok).toBe(true)
    expect(json.text).toBe('Three bedroom clean for $550.')
    // "3" became "Three": the application flags it rather than trusting the model.
    expect(json.warning).toMatch(/figures went missing \(3\)/)
    expect(authoriseAi.mock.calls[0]).toEqual(['improve', { action: 'improve', purpose: 'quote_description', model: expect.any(String) }])
    expect(finishUsage.mock.calls[0][1]).toBe('row-1')
    const logged = finishUsage.mock.calls[0][2]
    expect(logged).toMatchObject({ ok: true, inputTokens: 200, outputTokens: 20 })
    expect(JSON.stringify(logged)).not.toContain('550')
  })

  it('gives no warning when the figures all survive', async () => {
    allow()
    completeText.mockResolvedValue({ text: 'A 3 bedroom clean for $550.', model: 'm', inputTokens: 1, outputTokens: 1, truncated: false })
    const json = await (await POST(req({ text: '3 bed clean $550', action: 'improve' }))).json()
    expect(json.warning).toBeNull()
  })

  it('reports a failure plainly when the provider is down', async () => {
    allow()
    completeText.mockRejectedValue(new AiProviderError('provider_down', 'x'))
    const res = await POST(req({ text: 'tidy this', action: 'improve' }))
    const json = await res.json()
    expect(res.status).toBe(502)
    expect(json.ok).toBe(false)
    expect(json.error).toMatch(/has not been changed/)
    expect(finishUsage.mock.calls[0][2]).toMatchObject({ ok: false, errorCode: 'provider_down' })
  })

  it('treats a cut-off reply as a failure, not a result', async () => {
    allow()
    completeText.mockResolvedValue({ text: 'Half a sent', model: 'm', inputTokens: 1, outputTokens: 1, truncated: true })
    const res = await POST(req({ text: 'tidy this', action: 'improve' }))
    expect(res.status).toBe(502)
  })
})
