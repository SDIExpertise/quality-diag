'use client'

import { useState, useEffect, useCallback } from 'react'
import { MapPin, X } from 'lucide-react'

const DISMISS_KEY = 'dpeSocialProofDismissed'
const FIRST_DELAY_MS = 4000
const VISIBLE_MS = 6000
const GAP_MS = 8000

const ENTRIES = [
  { name: 'Camille', city: 'Serris', cp: '77700' },
  { name: 'Antoine', city: 'Melun', cp: '77000' },
  { name: 'Sophie', city: 'Chelles', cp: '77500' },
  { name: 'Pierre', city: 'Fontainebleau', cp: '77300' },
]

export function DpeSocialProofToast() {
  const [visible, setVisible] = useState(false)
  const [index, setIndex] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  const dismiss = useCallback(() => {
    setDismissed(true)
    setVisible(false)
    try { sessionStorage.setItem(DISMISS_KEY, '1') } catch {}
  }, [])

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') return
    } catch {}

    let timer: ReturnType<typeof setTimeout>

    function showNext(idx: number, delay: number) {
      timer = setTimeout(() => {
        setIndex(idx % ENTRIES.length)
        setVisible(true)

        timer = setTimeout(() => {
          setVisible(false)
          showNext(idx + 1, GAP_MS)
        }, VISIBLE_MS)
      }, delay)
    }

    showNext(0, FIRST_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!visible || dismissed) return null

  const entry = ENTRIES[index]

  return (
    <div
      key={index}
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex items-center gap-3 p-3 pr-10 bg-[var(--color-paper)] qd-grid-in"
      style={{
        border: '1px solid #1A1A1A',
        boxShadow: '4px 4px 0 var(--color-brand-blue)',
      }}
    >
      {/* Blue square */}
      <div className="w-12 h-12 shrink-0 bg-[var(--color-brand-blue)] flex items-center justify-center">
        <MapPin className="h-5 w-5 text-white" />
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--color-ink)]">
          <strong>{entry.name}</strong>
          <span className="font-normal text-[var(--color-ink-muted)]"> ({entry.city}, {entry.cp})</span>
        </p>
        <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
          vient de réserver son{' '}
          <strong className="text-[var(--color-brand-blue)]">DPE</strong>
        </p>
        <p className="flex items-center gap-1.5 mt-1 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
          <span className="w-1.5 h-1.5 bg-[var(--color-brand-red)]" aria-hidden />
          il y a quelques instants
        </p>
      </div>

      {/* Close */}
      <button
        onClick={dismiss}
        className="absolute top-2 right-2 p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        aria-label="Fermer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
