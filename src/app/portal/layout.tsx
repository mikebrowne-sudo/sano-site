import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser, isAccountantUser } from '@/lib/is-admin'
import { PortalSidebar } from './_components/PortalSidebar'
import { PortalTopbar } from './_components/PortalTopbar'
import { PortalScrollRestoration } from './_components/PortalScrollRestoration'
import { mfaStep, enforcedStep, mfaEnrolmentRequired } from '@/lib/mfa-gate'
import { AiProvider } from '@/components/ai/AiProvider'
import { AssistantButton } from '@/components/ai/AssistantButton'
import { loadAiClientFlags } from '@/lib/ai/settings'
import { AI_FLAGS_OFF } from '@/lib/ai/flags'

export const metadata: Metadata = {
  title: 'Sano Portal',
  robots: 'noindex, nofollow',
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Login page renders without the shell
  if (!user) {
    return <>{children}</>
  }

  // Until the second factor is done (set-up or code entry), render the bare
  // page — no sidebar or menu for a password-only session.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (enforcedStep(mfaStep(aal), mfaEnrolmentRequired()) !== 'ok') {
    return <>{children}</>
  }

  // Accountant (finance) logins are read-only and see only the finance area.
  const financeOnly = isAccountantUser(user) && !isAdminUser(user)

  // Optional AI field tools (microphone + improve wording). Off unless an
  // admin has switched them on; never offered to finance-only logins.
  const aiFlags = !financeOnly && isAdminUser(user) ? await loadAiClientFlags('admin') : AI_FLAGS_OFF

  return (
    <div className="flex min-h-screen bg-[#FAFBFC] print:block print:min-h-0 print:bg-white">
      <PortalScrollRestoration />
      <PortalSidebar financeOnly={financeOnly} />
      <div className="flex-1 flex flex-col min-w-0">
        <PortalTopbar email={user.email} financeOnly={financeOnly} />
        <main className="flex-1 p-4 md:p-10 print:p-0">
          <div className="max-w-7xl mx-auto w-full print:max-w-none">
            <AiProvider flags={aiFlags}>
              {children}
              <AssistantButton />
            </AiProvider>
          </div>
        </main>
      </div>
    </div>
  )
}
