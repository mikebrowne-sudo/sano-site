// First names for staff user ids, for "sent 4 minutes ago by Carol" and the
// Recent activity list on Accounts to-do. Server-only (service client reads
// auth users). Unknown or failed lookups just have no name — never an error.

import { getServiceSupabase } from './supabase-service'

const KNOWN: Record<string, string> = {
  'michael@sano.nz': 'Mike',
  'carol@sano.nz': 'Carol',
}

/** "michael@sano.nz" → "Mike"; "jo.smith@x.nz" → "Jo". */
export function staffNameFromEmail(email: string | null | undefined): string | null {
  if (!email) return null
  const lower = email.toLowerCase()
  if (KNOWN[lower]) return KNOWN[lower]
  const first = lower.split('@')[0].split(/[._-]/)[0]
  return first ? first[0].toUpperCase() + first.slice(1) : null
}

export async function loadStaffNames(ids: Array<string | null | undefined>): Promise<Map<string, string>> {
  const unique = Array.from(new Set(ids.filter((x): x is string => !!x)))
  const out = new Map<string, string>()
  if (unique.length === 0) return out
  try {
    const admin = getServiceSupabase().auth.admin
    await Promise.all(unique.map(async (id) => {
      const { data } = await admin.getUserById(id)
      const name = staffNameFromEmail(data?.user?.email)
      if (name) out.set(id, name)
    }))
  } catch {
    // Names are a nicety — carry on without them.
  }
  return out
}
