// Sano AI — the only file that talks to the AI provider.
//
// Plain fetch (same approach as the Twilio wrapper) so there is no SDK
// dependency. Server-side only: the key is read from the environment here
// and never leaves the server.

import {
  aiAllowedHere, openAiBaseUrl, providerTimeoutMs, textModel, textReasoningEffort, transcribeModel,
} from './config'

export class AiProviderError extends Error {
  code: string
  /**
   * The provider's own reason (error type/code and message). For server
   * logs and the test environment only: never shown to users in production.
   */
  detail: string | null
  constructor(code: string, message: string, detail: string | null = null) {
    super(message)
    this.code = code
    this.detail = detail
  }
}

function key(): string {
  // Defence in depth: never read the key in an environment not allowed to use it.
  if (!aiAllowedHere()) throw new AiProviderError('not_configured', 'AI is not set up.')
  const k = process.env.OPENAI_API_KEY?.trim()
  if (!k) throw new AiProviderError('not_configured', 'AI is not set up.')
  return k
}

async function call(path: string, init: RequestInit): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), providerTimeoutMs())
  let res: Response
  try {
    res = await fetch(`${openAiBaseUrl()}${path}`, {
      ...init,
      headers: { ...(init.headers ?? {}), Authorization: `Bearer ${key()}` },
      signal: controller.signal,
      cache: 'no-store',
    })
  } catch (e) {
    if (e instanceof AiProviderError) throw e
    // Our own timer is the only thing that aborts this request.
    throw new AiProviderError(controller.signal.aborted ? 'timeout' : 'network', 'The AI service did not respond.')
  } finally {
    clearTimeout(timer)
  }
  if (!res.ok) {
    // Do not pass provider error text to the browser.
    const code =
      res.status === 401 || res.status === 403 ? 'provider_auth'
      : res.status === 429 ? 'provider_rate_limited'
      : res.status >= 500 ? 'provider_down'
      : 'provider_rejected'
    let detail: string | null = null
    try {
      const body = (await res.json()) as { error?: { type?: string; code?: string; param?: string; message?: string } }
      const e = body?.error
      if (e) detail = [res.status, e.type, e.code, e.param, e.message].filter(Boolean).join(' | ').slice(0, 400)
    } catch { /* no readable body */ }
    console.error('[sano-ai] provider error', path, detail ?? res.status)
    throw new AiProviderError(code, 'The AI service could not complete that.', detail ?? String(res.status))
  }
  try {
    return await res.json()
  } catch {
    throw new AiProviderError('bad_response', 'The AI service returned an unreadable reply.')
  }
}

export interface TranscribeResult {
  text: string
  model: string
  /** Seconds billed, when the provider reports it. */
  seconds: number | null
}

export async function transcribeAudio(input: {
  audio: Blob
  filename: string
  /** Vocabulary hint: place names, trade terms. Not an instruction. */
  hint?: string
  /** Try a different model. Callers only pass this in a test environment. */
  model?: string
}): Promise<TranscribeResult> {
  const model = input.model || transcribeModel()
  const form = new FormData()
  form.append('file', input.audio, input.filename)
  form.append('model', model)
  // gpt-transcribe takes a different language field; the spelling hint
  // already steers it to New Zealand English, so only the older models
  // are sent the explicit language.
  if (model !== 'gpt-transcribe') form.append('language', 'en')
  form.append('response_format', 'json')
  if (input.hint) form.append('prompt', input.hint)

  const json = (await call('/audio/transcriptions', { method: 'POST', body: form })) as {
    text?: unknown
    usage?: { type?: string; seconds?: number }
  }
  if (typeof json.text !== 'string') {
    throw new AiProviderError('bad_response', 'The AI service returned an unreadable reply.')
  }
  const seconds = json.usage?.type === 'duration' && typeof json.usage.seconds === 'number'
    ? json.usage.seconds
    : null
  return { text: json.text.trim(), model, seconds }
}

export interface ChatMessage {
  role: 'system' | 'user'
  content: string
}

export interface ChatResult {
  text: string
  model: string
  inputTokens: number
  outputTokens: number
  /** True when the model stopped because it ran out of output room. */
  truncated: boolean
}

export async function completeText(
  messages: ChatMessage[],
  maxOutputTokens: number,
  /** Try a different model or effort. Callers only pass this in a test environment. */
  override?: { model?: string; effort?: string | null },
): Promise<ChatResult> {
  const model = override?.model || textModel()
  const body: Record<string, unknown> = {
    model,
    messages,
    max_completion_tokens: maxOutputTokens,
  }
  const effort = override && 'effort' in override ? override.effort : textReasoningEffort()
  if (effort) body.reasoning_effort = effort

  const json = (await call('/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })) as {
    choices?: { message?: { content?: unknown }; finish_reason?: string }[]
    usage?: { prompt_tokens?: number; completion_tokens?: number }
  }
  const choice = json.choices?.[0]
  const text = typeof choice?.message?.content === 'string' ? choice.message.content.trim() : ''
  return {
    text,
    model,
    inputTokens: json.usage?.prompt_tokens ?? 0,
    outputTokens: json.usage?.completion_tokens ?? 0,
    truncated: choice?.finish_reason === 'length',
  }
}

// ── Tool calling (the assistant) ──────────────────────────────────────

export interface ToolSpec {
  name: string
  description: string
  /** JSON Schema for the arguments. */
  parameters: Record<string, unknown>
}

export interface ToolCall {
  id: string
  name: string
  /** Raw JSON string from the model. Parse and validate before use. */
  arguments: string
}

export type ToolMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[] }
  | { role: 'tool'; tool_call_id: string; content: string }

export interface ToolTurn {
  text: string
  toolCalls: ToolCall[]
  model: string
  inputTokens: number
  outputTokens: number
  truncated: boolean
}

/** One model turn that may ask for tools. The caller runs them and calls again. */
export async function completeWithTools(messages: ToolMessage[], tools: ToolSpec[], maxOutputTokens: number): Promise<ToolTurn> {
  const model = textModel()
  const body: Record<string, unknown> = {
    model,
    messages,
    max_completion_tokens: maxOutputTokens,
    tools: tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } })),
  }
  const effort = textReasoningEffort()
  if (effort) body.reasoning_effort = effort

  const json = (await call('/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })) as {
    choices?: { message?: { content?: unknown; tool_calls?: { id?: string; function?: { name?: string; arguments?: string } }[] }; finish_reason?: string }[]
    usage?: { prompt_tokens?: number; completion_tokens?: number }
  }
  const choice = json.choices?.[0]
  const toolCalls = (choice?.message?.tool_calls ?? [])
    .filter((c) => c.id && c.function?.name)
    .map((c) => ({ id: c.id as string, name: c.function!.name as string, arguments: c.function!.arguments ?? '{}' }))
  return {
    text: typeof choice?.message?.content === 'string' ? choice.message.content.trim() : '',
    toolCalls,
    model,
    inputTokens: json.usage?.prompt_tokens ?? 0,
    outputTokens: json.usage?.completion_tokens ?? 0,
    truncated: choice?.finish_reason === 'length',
  }
}
