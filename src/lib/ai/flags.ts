// Sano AI — the flags the browser is given. Kept in its own file so client
// components can import it without pulling in any server-only code.

/** What the browser is told. No secrets, no budget figures. */
export interface AiClientFlags {
  voice: boolean
  assist: boolean
  /** The Sano AI assistant button. Optional for older callers; absent means off. */
  assistant?: boolean
}

export const AI_FLAGS_OFF: AiClientFlags = { voice: false, assist: false, assistant: false }
