'use client'

// Sano AI — the two small buttons beside a text field.
//
//   Microphone  tap, speak, tap again: the words are added to the field.
//   Sparkle     one tap improves the wording; the arrow offers other options.
//
// Both only change what is in the field on screen. Nothing is saved, sent
// or submitted — the user reviews and saves exactly as they always have.
// With AI switched off this component renders nothing, so the form looks
// and behaves as it did before.
//
// Usage, directly under a controlled textarea:
//   <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
//   <AiFieldTools value={notes} onChange={setNotes} purpose="client_notes" />

import { useCallback, useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { ChevronDown, Mic, Sparkles, Square, Undo2, X } from 'lucide-react'
import {
  actionsForPurpose, appendDictation, IMPROVE_ACTION_LABELS,
  type AiPurpose, type ImproveAction,
} from '@/lib/ai/improve'
import { MAX_IMPROVE_CHARS } from '@/lib/ai/config'
import { useAiFlags } from './AiProvider'
import { useDictation } from './useDictation'

interface Props {
  value: string
  onChange: (value: string) => void
  purpose: AiPurpose
  disabled?: boolean
  className?: string
}

const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-lg text-sage-600 transition-colors ' +
  'hover:bg-sage-100 hover:text-sage-800 disabled:opacity-40 disabled:cursor-not-allowed'

function clock(secs: number): string {
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
}

export function AiFieldTools(props: Props) {
  const flags = useAiFlags()
  if (!flags.voice && !flags.assist) return null
  return <Tools {...props} voice={flags.voice} assist={flags.assist} />
}

function Tools({ value, onChange, purpose, disabled, className, voice, assist }: Props & { voice: boolean; assist: boolean }) {
  const valueRef = useRef(value)
  valueRef.current = value
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const [note, setNote] = useState<{ tone: 'info' | 'error'; text: string } | null>(null)
  const [improving, setImproving] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // The text as it was before the last AI change, kept so it can be put back.
  const [undo, setUndo] = useState<{ original: string; warning: string | null } | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  const dictation = useDictation({
    purpose,
    onText: useCallback((text: string) => {
      onChangeRef.current(appendDictation(valueRef.current, text))
      setNote(null)
    }, []),
    onError: useCallback((text: string) => setNote({ tone: 'error', text }), []),
  })

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  async function improve(action: ImproveAction) {
    setMenuOpen(false)
    const sent = valueRef.current
    if (!sent.trim()) { setNote({ tone: 'info', text: 'Type or dictate something first.' }); return }
    if (sent.length > MAX_IMPROVE_CHARS) { setNote({ tone: 'error', text: 'That text is too long to improve in one go.' }); return }
    setImproving(true)
    setNote(null)
    try {
      const res = await fetch('/api/ai/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sent, action, purpose }),
      })
      const json = await res.json().catch(() => null) as { ok?: boolean; text?: string; warning?: string | null; error?: string } | null
      if (!res.ok || !json?.ok || !json.text) {
        setNote({ tone: 'error', text: json?.error || 'AI is not available right now. Your text has not been changed.' })
        return
      }
      // If the user kept typing while AI was working, their typing wins.
      if (valueRef.current !== sent) {
        setNote({ tone: 'info', text: 'The text changed while AI was working, so nothing was replaced. Tap again to retry.' })
        return
      }
      setUndo({ original: sent, warning: json.warning ?? null })
      onChangeRef.current(json.text)
    } catch {
      setNote({ tone: 'error', text: 'Could not reach the server. Your text has not been changed.' })
    } finally {
      setImproving(false)
    }
  }

  const recording = dictation.state === 'recording'
  const busy = improving || dictation.state !== 'idle'
  const extra = actionsForPurpose(purpose)

  return (
    <div className={clsx('mt-1 print:hidden', className)}>
      <div className="flex items-center justify-end gap-1">
        {recording && (
          <span className="mr-1 flex items-center gap-1.5 text-xs font-medium text-red-600" aria-live="polite">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            Recording {clock(dictation.elapsed)}
          </span>
        )}
        {dictation.state === 'starting' && <span className="mr-1 text-xs text-sage-600" aria-live="polite">Allow the microphone to start…</span>}
        {dictation.state === 'processing' && <span className="mr-1 text-xs text-sage-600" aria-live="polite">Transcribing…</span>}
        {improving && <span className="mr-1 text-xs text-sage-600" aria-live="polite">Improving…</span>}

        {voice && (recording ? (
          <>
            <button type="button" onClick={dictation.cancel} className={iconBtn} aria-label="Cancel recording" title="Cancel">
              <X size={16} />
            </button>
            <button
              type="button"
              onClick={dictation.stop}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white transition-colors hover:bg-red-700"
              aria-label="Stop recording and add the text"
              title="Stop and add the text"
            >
              <Square size={14} fill="currentColor" />
            </button>
          </>
        ) : dictation.state === 'processing' ? (
          <button type="button" onClick={dictation.cancel} className={iconBtn} aria-label="Cancel" title="Cancel">
            <X size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => { setNote(null); void dictation.start() }}
            disabled={disabled || busy}
            className={iconBtn}
            aria-label="Dictate"
            title="Dictate"
          >
            <Mic size={16} />
          </button>
        ))}

        {assist && !recording && (
          <div className="relative flex items-center" ref={menuRef}>
            <button
              type="button"
              onClick={() => void improve('improve')}
              disabled={disabled || busy}
              className={iconBtn}
              aria-label="Improve wording"
              title="Improve wording"
            >
              <Sparkles size={16} />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              disabled={disabled || busy}
              className={clsx(iconBtn, '!w-7')}
              aria-label="More wording options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title="More options"
            >
              <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-60 rounded-lg border border-sage-100 bg-white py-1 shadow-lg">
                {extra.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="menuitem"
                    onClick={() => void improve(a)}
                    className="block w-full px-4 py-3 text-left text-sm text-sage-800 hover:bg-sage-50"
                  >
                    {IMPROVE_ACTION_LABELS[a]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {undo && (
        <div className="mt-1 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs text-sage-600">
          {undo.warning && <span className="text-amber-700">{undo.warning}</span>}
          <span>Wording updated. Not saved yet.</span>
          <button
            type="button"
            onClick={() => { onChangeRef.current(undo.original); setUndo(null) }}
            className="inline-flex items-center gap-1 font-semibold text-sage-800 underline-offset-2 hover:underline"
          >
            <Undo2 size={12} /> Restore original
          </button>
          <button type="button" onClick={() => setUndo(null)} className="text-sage-500 hover:text-sage-800" aria-label="Dismiss">
            <X size={12} />
          </button>
        </div>
      )}

      {note && (
        <p className={clsx('mt-1 text-right text-xs', note.tone === 'error' ? 'text-red-600' : 'text-sage-600')} role={note.tone === 'error' ? 'alert' : undefined}>
          {note.text}
        </p>
      )}
    </div>
  )
}
