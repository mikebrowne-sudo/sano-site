/**
 * @jest-environment node
 */
// The route saves the application to the database and checks for repeat
// submissions; both are stood in for here.
const insert = jest.fn()
jest.mock('@/lib/supabase-service', () => ({
  getServiceSupabase: () => ({ from: () => ({ insert: (row: unknown) => insert(row) }) }),
}))
const isThrottled = jest.fn()
jest.mock('@/lib/form-guard', () => ({ ...jest.requireActual('@/lib/form-guard'), isThrottled: (...a: unknown[]) => isThrottled(...a) }))
jest.mock('@/lib/resend', () => ({ sendInternalEmail: jest.fn().mockResolvedValue(undefined), getResendClient: jest.fn() }))

import { POST } from '@/app/api/submit-application/route'
import { NextRequest } from 'next/server'
import type { JobApplicationPayload } from '@/types/application'

function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/submit-application', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function validBody(): JobApplicationPayload {
  return {
    first_name: 'Jane',
    last_name: 'Doe',
    phone: '021 000 0000',
    email: 'jane@example.com',
    suburb: 'Mount Eden',
    date_of_birth: null,
    application_type: 'contractor',
    has_license: true,
    has_vehicle: true,
    can_travel: true,
    has_experience: true,
    experience_types: ['residential'],
    experience_notes: '',
    has_equipment: true,
    available_days: [],
    preferred_hours: '',
    travel_areas: '',
    independent_work: true,
    work_rights_nz: true,
    has_insurance: null,
    willing_to_get_insurance: null,
    why_join_sano: '',
    confirm_truth: true,
  }
}

describe('POST /api/submit-application', () => {
  const originalLog = console.log
  beforeEach(() => {
    console.log = jest.fn()
    insert.mockReset().mockResolvedValue({ error: null })
    isThrottled.mockReset().mockResolvedValue(false)
  })
  afterEach(() => {
    console.log = originalLog
  })

  it('returns 200 and { ok: true } for a valid payload', async () => {
    const res = await POST(makeRequest(validBody()))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
  })

  it('saves the application as new, with the email tidied', async () => {
    await POST(makeRequest({ ...validBody(), email: '  Jane@Example.com ', first_name: ' Jane ' }))
    expect(insert).toHaveBeenCalledTimes(1)
    expect(insert.mock.calls[0][0]).toMatchObject({
      status: 'new', first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com',
      suburb: 'Mount Eden', application_type: 'contractor',
    })
  })

  it('does not write the applicant\'s details to the server log', async () => {
    await POST(makeRequest(validBody()))
    expect(JSON.stringify((console.log as jest.Mock).mock.calls)).not.toContain('jane@example.com')
  })

  it('refuses a repeat submission without saving it', async () => {
    isThrottled.mockResolvedValue(true)
    const res = await POST(makeRequest(validBody()))
    expect(res.status).toBe(429)
    expect(insert).not.toHaveBeenCalled()
  })

  it('returns a generic error when the save fails, without database detail', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    insert.mockResolvedValue({ error: { message: 'duplicate key value violates unique constraint' } })
    const res = await POST(makeRequest(validBody()))
    expect(res.status).toBe(500)
    expect(JSON.stringify(await res.json())).not.toContain('duplicate key')
    errorSpy.mockRestore()
  })

  it('returns 400 when first_name is missing', async () => {
    const res = await POST(makeRequest({ ...validBody(), first_name: '' }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when email is invalid', async () => {
    const res = await POST(makeRequest({ ...validBody(), email: 'not-an-email' }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when confirm_truth is false', async () => {
    const res = await POST(makeRequest({ ...validBody(), confirm_truth: false }))
    expect(res.status).toBe(400)
  })

  it('returns 200 when insurance booleans are null (insurance is optional)', async () => {
    const res = await POST(makeRequest({ ...validBody(), has_insurance: null, willing_to_get_insurance: null }))
    expect(res.status).toBe(200)
  })
})
