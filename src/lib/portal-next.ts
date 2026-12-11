// Where to send someone after they sign in: back to the portal page they
// asked for (e.g. an Accounts to-do task opened from the email), so a link
// opened while signed out still lands on the right page.
//
// Only portal paths on this site are accepted, never another address, so the
// sign-in page can't be used to bounce someone to an outside site.

const NEXT_PARAM = 'next'

/** The path to return to, or null if it isn't a safe portal path. */
export function safePortalNext(raw: string | null | undefined): string | null {
  if (!raw) return null
  if (!raw.startsWith('/portal/')) return null
  // "//host", "/\host" and similar are read by browsers as another site.
  if (raw.startsWith('//') || raw.includes('\\') || Array.from(raw).some((ch) => ch.charCodeAt(0) < 32)) return null
  if (raw.startsWith('/portal/login')) return null
  return raw
}

/** The sign-in URL that returns to `pathWithSearch` afterwards. */
export function loginUrlFor(pathWithSearch: string): string {
  const next = safePortalNext(pathWithSearch)
  return next ? `/portal/login?${NEXT_PARAM}=${encodeURIComponent(next)}` : '/portal/login'
}

export { NEXT_PARAM }
