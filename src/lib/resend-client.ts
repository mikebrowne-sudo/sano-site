// The one place the portal gets its email client from.
//
// In production this is exactly the Resend SDK. In a test environment
// (see lib/test-env) no email ever reaches its real recipient:
//   - with SANO_TEST_INBOX set and a key present, the email is delivered to
//     that inbox only, with the intended recipients shown in the subject;
//   - otherwise nothing is sent and a made-up id is returned, so the
//     surrounding workflow carries on as if it had sent.
//
// Import `Resend` from here, never from 'resend' directly (lint enforces it).

import { Resend as RealResend } from 'resend'
import { isTestEnv } from './test-env'

type SendArgs = Parameters<RealResend['emails']['send']>
type SendResult = ReturnType<RealResend['emails']['send']>

const asList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? [v] : []

/** What a test-environment send does with one email. Exported for tests. */
export function redirectForTest(payload: Record<string, unknown>, inbox: string | null): Record<string, unknown> | null {
  if (!inbox) return null
  const intended = [...asList(payload.to), ...asList(payload.cc), ...asList(payload.bcc)]
  const { cc: _cc, bcc: _bcc, ...rest } = payload
  void _cc; void _bcc
  return {
    ...rest,
    to: [inbox],
    subject: `[TEST to: ${intended.join(', ') || 'nobody'}] ${String(payload.subject ?? '')}`,
  }
}

let fakeCounter = 0
const fakeResult = () => ({ data: { id: `test-email-${Date.now()}-${++fakeCounter}` }, error: null })

export class Resend extends RealResend {
  constructor(key?: string) {
    // The SDK throws without a key; a test environment may have none.
    super(key || (isTestEnv() ? 're_test_environment_no_key' : key))
    if (!isTestEnv()) return

    const hasKey = !!key
    const inbox = hasKey ? (process.env.SANO_TEST_INBOX?.trim() || null) : null
    const realSend = this.emails.send.bind(this.emails)

    const safeSend = (async (...args: SendArgs) => {
      const redirected = redirectForTest(args[0] as unknown as Record<string, unknown>, inbox)
      if (!redirected) return fakeResult()
      return realSend(redirected as unknown as SendArgs[0], args[1])
    }) as unknown as (...args: SendArgs) => SendResult
    this.emails.send = safeSend

    // Batch sends: handle each email the same way.
    const batch = this.batch as unknown as { send: (payloads: unknown[], options?: unknown) => Promise<unknown> }
    batch.send = async (payloads: unknown[]) => {
      const results = []
      for (const p of payloads) results.push((await safeSend(p as SendArgs[0])) as { data: { id: string } | null })
      return { data: { data: results.map((r) => ({ id: r.data?.id ?? '' })) }, error: null }
    }
  }
}
