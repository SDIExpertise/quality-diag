'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getConsent, saveConsent } from '@/lib/consent'
export type { ConsentState } from '@/lib/consent'
export { getConsent, hasAnalyticsConsent } from '@/lib/consent'

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const existing = getConsent()
    if (!existing) {
      setVisible(true)
    }
    const onReset = () => {
      setAnalytics(false)
      setMarketing(false)
      setVisible(true)
    }
    window.addEventListener('qd:consent-reset', onReset)
    return () => window.removeEventListener('qd:consent-reset', onReset)
  }, [])

  if (!visible) return null

  const handleAcceptAll = () => {
    saveConsent(true, true)
    setVisible(false)
  }

  const handleSave = () => {
    saveConsent(analytics, marketing)
    setVisible(false)
  }

  const handleRefuseAll = () => {
    saveConsent(false, false)
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Préférences cookies"
      className="fixed bottom-0 left-0 right-0 z-[60] bg-[var(--color-paper)] border-t border-[var(--color-border)] shadow-[0_-8px_30px_-10px_rgba(36,73,106,0.18)]"
    >
      <div className="max-w-6xl mx-auto px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[var(--color-brand-blue)]">
              Vos préférences de cookies
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Nous utilisons des cookies pour mesurer l&apos;audience de manière anonymisée. Aucun cookie tiers n&apos;est
              déposé avant votre consentement.{' '}
              <Link
                href="/politique-confidentialite#cookies"
                className="underline underline-offset-2 text-[var(--color-brand-blue)]"
              >
                En savoir plus
              </Link>
            </p>
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-2.5 sm:shrink-0 sm:w-72">
            {/* Necessary — always on */}
            <label className="flex items-center justify-between gap-3">
              <span className="text-xs text-[var(--color-ink)]">
                <span className="font-medium">Nécessaires</span>
                <span className="ml-1.5 text-[var(--color-ink-muted)]">— toujours activés</span>
              </span>
              <span
                aria-disabled="true"
                className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-[var(--color-brand-blue)] opacity-60 cursor-not-allowed"
              >
                <span className="inline-block h-3.5 w-3.5 translate-x-4 rounded-full bg-white shadow" />
              </span>
            </label>

            {/* Analytics */}
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs text-[var(--color-ink)]">
                <span className="font-medium">Analytiques</span>
                <span className="ml-1.5 text-[var(--color-ink-muted)]">— mesure d&apos;audience</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={analytics}
                onClick={() => setAnalytics((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  analytics ? 'bg-[var(--color-brand-blue)]' : 'bg-[var(--color-border)]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                    analytics ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>

            {/* Marketing */}
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs text-[var(--color-ink)]">
                <span className="font-medium">Marketing</span>
                <span className="ml-1.5 text-[var(--color-ink-muted)]">— publicités personnalisées</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={marketing}
                onClick={() => setMarketing((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  marketing ? 'bg-[var(--color-brand-blue)]' : 'bg-[var(--color-border)]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                    marketing ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 sm:shrink-0 sm:justify-center">
            <button
              type="button"
              onClick={handleAcceptAll}
              className="inline-flex items-center justify-center rounded-md bg-[var(--color-brand-red)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] transition-colors whitespace-nowrap"
            >
              Tout accepter
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center rounded-md border border-[var(--color-brand-blue)] px-5 py-2.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors whitespace-nowrap"
            >
              Enregistrer mes choix
            </button>
            <button
              type="button"
              onClick={handleRefuseAll}
              className="text-center text-xs text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
            >
              Tout refuser
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CookieBanner
