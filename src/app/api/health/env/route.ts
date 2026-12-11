// Which environment is this deploy actually running as?
//
// Reports, without revealing any key or any data: whether the test switch
// is on, which database it is pointed at, whether both database keys work,
// the Stripe mode, and what happens to emails and texts. Used to verify a
// deploy preview is isolated from production, and that production is not.
//
// Separate from /api/health, which stays dependency-free for uptime checks.

import { createHash } from 'crypto'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getStripeMode } from '@/lib/stripe'
import { aiConfigured, aiKeyPresent } from '@/lib/ai/config'
import { createClient as createSessionClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { loadAiSettings } from '@/lib/ai/settings'
import { isProductionDatabase, isTestEnv, supabaseUrl, TEST_SUPABASE_REF } from '@/lib/test-env'

export const dynamic = 'force-dynamic'

async function keyWorks(url: string, key: string | undefined): Promise<boolean> {
  if (!key) return false
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    // Asks for no rows; an invalid key is rejected, a valid one returns cleanly.
    const { error } = await client.from('clients').select('id', { head: true, count: 'exact' }).limit(1)
    return !error
  } catch {
    return false
  }
}

/**
 * Describe a secret without revealing it: how long it is, whether it has the
 * form of a real provider key, and a short one-way fingerprint so two
 * environments can be compared ("is this the same value?"). The fingerprint
 * cannot be turned back into the value.
 */
function describeSecret(raw: string | undefined) {
  const v = (raw ?? '').trim()
  if (!v) return { present: false as const }
  return {
    present: true as const,
    length: v.length,
    looks_like_a_real_key: /^sk-[A-Za-z0-9_-]{30,}$/.test(v),
    only_mask_characters: /^[*•x.\-_\s]+$/i.test(v),
    fingerprint: createHash('sha256').update(v).digest('hex').slice(0, 8),
  }
}

// Settings that are saved for deploy previews only. If any shows up in the
// live site's runtime, the hosting platform is leaking them across contexts.
const PREVIEW_ONLY = ['OPENAI_API_KEY', 'SANO_TEST_INBOX']

export async function GET() {
  // Administrators only. /api/health stays public for uptime checks.
  try {
    const session = createSessionClient()
    const { data: { user } } = await session.auth.getUser()
    if (!isAdminUser(user)) return NextResponse.json({ ok: false, error: 'Not available.' }, { status: 401 })
  } catch {
    return NextResponse.json({ ok: false, error: 'Not available.' }, { status: 401 })
  }

  const test = isTestEnv()
  let url: string | null = null
  let refused: string | null = null
  try {
    url = supabaseUrl()
  } catch (e) {
    refused = e instanceof Error ? e.message : 'refused'
  }
  const database = refused ? 'refused'
    : isProductionDatabase(url) ? 'production'
    : url && url.includes(TEST_SUPABASE_REF) ? 'test'
    : 'other'

  const [publicKeyWorks, serverKeyWorks] = url
    ? await Promise.all([
        keyWorks(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
        keyWorks(url, process.env.SUPABASE_SERVICE_ROLE_KEY),
      ])
    : [false, false]

  // AI: is a provider key present here, and is the master switch on? (yes/no only)
  const aiSettings = url ? await loadAiSettings() : null

  const inbox = !!process.env.SANO_TEST_INBOX?.trim() && !!process.env.RESEND_API_KEY?.trim()

  return NextResponse.json(
    {
      ok: true,
      environment: test ? 'test' : 'production',
      database,
      database_refused_reason: refused,
      database_public_key_works: publicKeyWorks,
      database_server_key_works: serverKeyWorks,
      stripe: getStripeMode(),
      email: test ? (inbox ? 'test inbox only' : 'not sent') : 'live',
      sms: test ? 'not sent' : 'live',
      ai_key_present: aiKeyPresent(),
      ai_key_shape: describeSecret(process.env.OPENAI_API_KEY),
      deploy_context: process.env.CONTEXT ?? null,
      ai_usable_here: aiConfigured(),
      ai_switched_on: !!aiSettings?.ai_enabled,
      preview_only_settings_visible: PREVIEW_ONLY.filter((k) => !!process.env[k]?.trim()),
      site_url: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      commit: process.env.BUILD_COMMIT || null,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } },
  )
}
