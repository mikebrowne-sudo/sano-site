'use client'

// Sano AI assistant — one small button, one panel.
//
// Optional and out of the way: a round button in the bottom-right corner
// that opens a panel for asking questions in plain words, typed or spoken.
// It only looks things up and links to the existing pages. Closing it
// leaves the page exactly as it was; nothing on the page is touched.
// Renders nothing unless the assistant is switched on for this user.

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { ArrowUp, Mic, Sparkles, Square, X } from 'lucide-react'
import { useAiFlags } from './AiProvider'
import { useDictation } from './useDictation'

interface LinkItem { label: string; href: string }
interface Turn { role: 'user' | 'assistant'; content: string; links?: LinkItem[]; error?: boolean }

const RECORD_PAGE = /^\/portal\/(jobs|invoices|quotes|clients)\/[0-9a-f-]{36}/i

function suggestionsFor(path: string): string[] {
  const m = path.match(RECORD_PAGE)
  const here = m ? [{ jobs: 'Summarise this job', invoices: 'What is owing on this invoice?', quotes: 'Summarise this quote', clients: 'What work have we done for this customer?' }[m[1].toLowerCase() as 'jobs']] : []
  return [...here, 'What needs doing in accounts?', "What's on today?", 'Which invoices are overdue?'].slice(0, 4)
}

/** Turn "INV-0123" style numbers in an answer into links, where we know the record. */
function withLinks(text: string, links: LinkItem[], onNavigate: () => void) {
  const byNumber = new Map<string, string>()
  for (const l of links) {
    const n = l.label.match(/\b(?:INV|JOB|QUO)-\d+\b/i)?.[0]
    if (n && !byNumber.has(n.toUpperCase())) byNumber.set(n.toUpperCase(), l.href)
  }
  return text.split(/(\b(?:INV|JOB|QUO)-\d+\b)/gi).map((part, i) => {
    const href = byNumber.get(part.toUpperCase())
    return href
      ? <Link key={i} href={href} onClick={onNavigate} className="font-semibold text-sage-500 underline underline-offset-2">{part}</Link>
      : <span key={i}>{part}</span>
  })
}

export function AssistantButton() {
  const flags = useAiFlags()
  if (!flags.assistant) return null
  return <Assistant voice={flags.voice} />
}

function Assistant({ voice }: { voice: boolean }) {
  const pathname = usePathname() ?? '/portal'
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [micNote, setMicNote] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)
  const inputValue = useRef(input)
  inputValue.current = input

  const dictation = useDictation({
    purpose: 'general',
    onText: (text) => { setInput((inputValue.current ? inputValue.current.trimEnd() + ' ' : '') + text.trim()); setMicNote(null); inputRef.current?.focus() },
    onError: (m) => setMicNote(m),
  })

  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [turns, busy])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function ask(question: string) {
    const q = question.trim()
    if (!q || busy) return
    const next: Turn[] = [...turns, { role: 'user', content: q }]
    setTurns(next)
    setInput('')
    setBusy(true)
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname, messages: next.filter((t) => !t.error).map((t) => ({ role: t.role, content: t.content })) }),
      })
      const json = await res.json().catch(() => null) as { ok?: boolean; text?: string; links?: LinkItem[]; error?: string } | null
      if (res.ok && json?.ok && json.text) setTurns([...next, { role: 'assistant', content: json.text, links: json.links ?? [] }])
      else setTurns([...next, { role: 'assistant', content: json?.error || 'The assistant is not available right now.', error: true }])
    } catch {
      setTurns([...next, { role: 'assistant', content: 'Could not reach the server. Check your connection and try again.', error: true }])
    } finally {
      setBusy(false)
    }
  }

  // Sit above the back-to-top button and action bar on a quote page.
  const raised = /^\/portal\/quotes\/[0-9a-f-]{36}/i.test(pathname)
  const recording = dictation.state === 'recording'

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the Sano assistant"
          title="Ask Sano"
          className={clsx(
            'fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-sage-500 text-white shadow-lg transition-colors hover:bg-sage-700 print:hidden md:right-6',
            raised ? 'bottom-40' : 'bottom-5',
          )}
        >
          <Sparkles size={20} />
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Sano assistant"
          className="fixed inset-x-0 bottom-0 z-50 flex h-[78vh] flex-col rounded-t-2xl border border-sage-100 bg-white shadow-2xl print:hidden md:inset-x-auto md:bottom-0 md:right-0 md:top-0 md:h-full md:w-[400px] md:rounded-none md:border-y-0 md:border-r-0"
        >
          <header className="flex items-center justify-between border-b border-sage-100 px-4 py-3">
            <div>
              <h2 className="font-sans text-sm font-semibold text-sage-800">Ask Sano</h2>
              <p className="text-xs text-sage-500">Looks things up. It can&rsquo;t change anything.</p>
            </div>
            <div className="flex items-center gap-1">
              {turns.length > 0 && (
                <button type="button" onClick={() => setTurns([])} className="rounded-lg px-2 py-1 text-xs text-sage-600 hover:bg-sage-100">Clear</button>
              )}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close the assistant" className="flex h-11 w-11 items-center justify-center rounded-lg text-sage-600 hover:bg-sage-100">
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
            {turns.length === 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-sm text-sage-600">Ask about jobs, customers, invoices or what needs doing.</p>
                {suggestionsFor(pathname).map((s) => (
                  <button key={s} type="button" onClick={() => void ask(s)} className="block w-full rounded-lg border border-sage-200 px-3 py-2.5 text-left text-sm text-sage-800 hover:bg-sage-50">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {turns.map((t, i) => t.role === 'user' ? (
              <p key={i} className="ml-8 whitespace-pre-wrap rounded-2xl rounded-br-md bg-sage-500 px-3.5 py-2 text-sm text-white">{t.content}</p>
            ) : (
              <div key={i} className={clsx('mr-4 rounded-2xl rounded-bl-md px-3.5 py-2 text-sm', t.error ? 'bg-red-50 text-red-700' : 'bg-sage-50 text-sage-800')}>
                <p className="whitespace-pre-wrap leading-relaxed">{withLinks(t.content, t.links ?? [], () => setOpen(false))}</p>
                {!!t.links?.length && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {t.links.map((l) => (
                      <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="max-w-full truncate rounded-full border border-sage-200 bg-white px-2.5 py-1 text-xs font-medium text-sage-800 hover:border-sage-500">
                        {l.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="mr-4 rounded-2xl rounded-bl-md bg-sage-50 px-3.5 py-2 text-sm text-sage-600">Looking that up…</p>}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); void ask(input) }}
            className="border-t border-sage-100 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
          >
            {(recording || dictation.state === 'processing' || dictation.state === 'starting' || micNote) && (
              <p className={clsx('mb-1 px-1 text-xs', micNote ? 'text-red-600' : 'text-sage-600')} aria-live="polite">
                {micNote ?? (recording ? `Recording… ${dictation.elapsed}s. Tap the square when done.` : dictation.state === 'starting' ? 'Allow the microphone to start…' : 'Transcribing…')}
              </p>
            )}
            <div className="flex items-end gap-1.5">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void ask(input) } }}
                rows={1}
                maxLength={1000}
                placeholder="Ask a question…"
                aria-label="Your question"
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-sage-200 px-3 py-2.5 text-base text-sage-800 md:text-sm placeholder:text-sage-300 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sage-500"
              />
              {voice && (recording ? (
                <button type="button" onClick={dictation.stop} aria-label="Stop recording" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white hover:bg-red-700">
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <button type="button" onClick={() => { setMicNote(null); void dictation.start() }} disabled={busy || dictation.state !== 'idle'} aria-label="Speak your question" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sage-600 hover:bg-sage-100 disabled:opacity-40">
                  <Mic size={18} />
                </button>
              ))}
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-500 text-white hover:bg-sage-700 disabled:opacity-40">
                <ArrowUp size={18} />
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  )
}
