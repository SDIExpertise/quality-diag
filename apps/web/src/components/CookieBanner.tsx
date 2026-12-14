'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const STORAGE_KEY = 'qd_cookie_consent_v1'

type Consent = 'accepted' | 'refused'

function readConsent(): Consent | null {
  if (typeof window === 'undefined') return null
  const v = localStorage.getItem(STORAGE_KEY)
  if (v === 'accepted' || v === 'refused') return v
  return null
}

function writeConsent(c: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, c)
    window.dispatchEvent(new CustomEvent('qd:consent', { detail: c }))
  } catch { /* noop */ }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!readConsent()) setVisible(true)
    const onReset = () => setVisible(true)
    window.addEventListener('qd:consent-reset', onReset)
    return () => window.removeEventListener('qd:consent-reset', onReset)
  }, [])

  if (!visible) return null

  const close = (c: Consent) => {
    writeConsent(c)
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Préférences cookies"
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-xl z-[60] rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] shadow-[0_20px_40px_-20px_rgba(36,73,106,0.25)] p-5 lg:p-6"
    >
      <p className="qd-tech-label text-[var(--color-brand-red)]">Cookies</p>
      <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
        Vous préférez accepter ou refuser les cookies ?
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        Nous utilisons un nombre limité de cookies de mesure d’audience anonymisée. Aucun cookie tiers n’est
        déposé avant votre consentement. Vous pourrez modifier ce choix à tout moment via la page{' '}
        <Link href="/politique-confidentialite#cookies" className="underline underline-offset-2 text-[var(--color-brand-blue)]">
          politique de confidentialité
        </Link>
        .
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => close('refused')}
          className="inline-flex items-center justify-center rounded-md border border-[var(--color-brand-blue)] px-5 py-2.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={() => close('accepted')}
          className="inline-flex items-center justify-center rounded-md bg-[var(--color-brand-red)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] transition-colors"
        >
          Accepter
        </button>
      </div>
    </div>
  )
}
