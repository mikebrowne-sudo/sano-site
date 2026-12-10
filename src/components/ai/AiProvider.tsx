'use client'

// Sano AI — tells the field tools whether they are switched on.
//
// The portal and contractor layouts work the flags out on the server and
// pass them in. Outside a provider, or with everything off, the default is
// "off" and the field tools render nothing at all.

import { createContext, useContext, type ReactNode } from 'react'
import { AI_FLAGS_OFF, type AiClientFlags } from '@/lib/ai/flags'

const AiFlagsContext = createContext<AiClientFlags>(AI_FLAGS_OFF)

export function AiProvider({ flags, children }: { flags: AiClientFlags; children: ReactNode }) {
  return <AiFlagsContext.Provider value={flags}>{children}</AiFlagsContext.Provider>
}

export function useAiFlags(): AiClientFlags {
  return useContext(AiFlagsContext)
}
