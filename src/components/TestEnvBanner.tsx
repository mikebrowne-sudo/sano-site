// A strip across the top of every page in a test environment, so nobody
// mistakes it for the live portal. Renders nothing in production.

import { isTestEnv } from '@/lib/test-env'

export function TestEnvBanner() {
  if (!isTestEnv()) return null
  return (
    <div
      role="status"
      className="sticky top-0 z-50 bg-amber-400 px-3 py-1.5 text-center text-xs font-semibold text-amber-950 print:hidden"
    >
      TEST ENVIRONMENT · fictional data · emails, texts and payments here are not real
    </div>
  )
}
