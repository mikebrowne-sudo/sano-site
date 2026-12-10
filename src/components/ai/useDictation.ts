'use client'

// Sano AI — voice-to-text recorder.
//
// The microphone is only ever opened by a tap, and is released the moment
// recording stops, is cancelled, hits the time limit, or the field leaves
// the screen. The recording lives in memory in this tab until it has been
// sent for transcription, then it is dropped.

import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_DICTATION_SECONDS } from '@/lib/ai/config'

export type DictationState = 'idle' | 'starting' | 'recording' | 'processing'

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']

function pickMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return undefined
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m))
}

export function dictationSupported(): boolean {
  return typeof window !== 'undefined'
    && typeof MediaRecorder !== 'undefined'
    && !!navigator.mediaDevices?.getUserMedia
}

export function useDictation(opts: {
  purpose: string
  onText: (text: string) => void
  onError: (message: string) => void
}) {
  const [state, setState] = useState<DictationState>('idle')
  const [elapsed, setElapsed] = useState(0)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const cancelledRef = useRef(false)
  const startedAtRef = useRef(0)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)
  const optsRef = useRef(opts)
  optsRef.current = opts

  const release = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    recorderRef.current = null
  }, [])

  const send = useCallback(async (blob: Blob, seconds: number) => {
    setState('processing')
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const form = new FormData()
      form.append('audio', blob, 'dictation')
      form.append('seconds', String(Math.max(1, Math.round(seconds))))
      form.append('purpose', optsRef.current.purpose)
      const res = await fetch('/api/ai/transcribe', { method: 'POST', body: form, signal: controller.signal })
      const json = await res.json().catch(() => null) as { ok?: boolean; text?: string; error?: string } | null
      if (!mountedRef.current) return
      if (res.ok && json?.ok && json.text) optsRef.current.onText(json.text)
      else optsRef.current.onError(json?.error || 'Voice-to-text is not available right now. Nothing was changed.')
    } catch (e) {
      if (!mountedRef.current) return
      if (!(e instanceof DOMException && e.name === 'AbortError')) {
        optsRef.current.onError('Could not reach the server. Nothing was changed.')
      }
    } finally {
      abortRef.current = null
      if (mountedRef.current) setState('idle')
    }
  }, [])

  const start = useCallback(async () => {
    if (state !== 'idle') return
    if (!dictationSupported()) {
      optsRef.current.onError('Voice-to-text is not supported in this browser.')
      return
    }
    setState('starting')
    cancelledRef.current = false
    chunksRef.current = []
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) { stream.getTracks().forEach((t) => t.stop()); return }
      streamRef.current = stream
      const mimeType = pickMime()
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 32000 } : undefined)
      recorderRef.current = recorder
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) chunksRef.current.push(ev.data) }
      recorder.onstop = () => {
        const seconds = (Date.now() - startedAtRef.current) / 1000
        const type = recorder.mimeType || mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type })
        chunksRef.current = []
        release()
        if (!mountedRef.current) return
        if (cancelledRef.current) { setState('idle'); return }
        if (blob.size === 0 || seconds < 0.5) {
          setState('idle')
          optsRef.current.onError('Nothing was recorded. Tap the microphone and speak.')
          return
        }
        void send(blob, seconds)
      }
      recorder.onerror = () => {
        cancelledRef.current = true
        release()
        if (mountedRef.current) {
          setState('idle')
          optsRef.current.onError('Recording stopped unexpectedly. Nothing was changed.')
        }
      }
      startedAtRef.current = Date.now()
      setElapsed(0)
      recorder.start()
      setState('recording')
      tickRef.current = setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000)
        setElapsed(secs)
        if (secs >= MAX_DICTATION_SECONDS && recorder.state === 'recording') recorder.stop()
      }, 250)
    } catch (e) {
      release()
      if (!mountedRef.current) return
      setState('idle')
      const name = e instanceof DOMException ? e.name : ''
      optsRef.current.onError(
        name === 'NotAllowedError' || name === 'SecurityError'
          ? 'Microphone access is blocked. Allow it in your browser or phone settings, then try again.'
          : name === 'NotFoundError'
            ? 'No microphone was found.'
            : 'Could not start the microphone.',
      )
    }
  }, [state, release, send])

  /** Finish and transcribe. */
  const stop = useCallback(() => {
    const r = recorderRef.current
    if (r && r.state === 'recording') r.stop()
  }, [])

  /** Throw the recording away (or abandon a transcription in flight). */
  const cancel = useCallback(() => {
    cancelledRef.current = true
    const r = recorderRef.current
    if (r && r.state === 'recording') r.stop()
    abortRef.current?.abort()
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      cancelledRef.current = true
      const r = recorderRef.current
      try { if (r && r.state === 'recording') r.stop() } catch { /* already stopped */ }
      abortRef.current?.abort()
      if (tickRef.current) clearInterval(tickRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return { state, elapsed, start, stop, cancel }
}
