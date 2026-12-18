'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { simulatePrice, type SimulateResponse } from '@/lib/api/pricing'
import { SectionLabel } from '@/components/architectural/SectionLabel'

interface Props {
  diagnosticSlug: string
  diagnosticName: string
}

export function UnitPriceSimulator({ diagnosticSlug, diagnosticName }: Props) {
  const [surface, setSurface] = useState('')
  const [result, setResult] = useState<SimulateResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSimulate() {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const sqm = surface ? parseInt(surface, 10) : undefined
      const res = await simulatePrice(diagnosticSlug, sqm)
      setResult(res)
    } catch {
      setError('Impossible d\'obtenir une estimation. Contactez-nous.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
      <SectionLabel number="D">Simulateur de prix</SectionLabel>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
        Obtenez une estimation indicative pour ce diagnostic.
      </p>

      <div className="mt-5 space-y-3">
        <div>
          <label
            htmlFor={`surface-${diagnosticSlug}`}
            className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5"
            style={{ color: '#686C72' }}
          >
            Surface (m²)
          </label>
          <input
            id={`surface-${diagnosticSlug}`}
            type="number"
            min="1"
            max="9999"
            value={surface}
            onChange={(e) => setSurface(e.target.value)}
            placeholder="ex : 65"
            className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>

        <button
          type="button"
          onClick={handleSimulate}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: 'var(--color-brand-blue)' }}
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Calcul…
            </>
          ) : (
            'Estimer le prix'
          )}
        </button>
      </div>

      {error && (
        <p className="mt-3 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em]" style={{ color: '#B23B3B' }}>
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 border-t border-[var(--color-border)] pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]"
              style={{ color: '#686C72' }}
            >
              {result.isEstimate ? 'Estimation' : 'Tarif'}
            </span>
            <span className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[var(--color-brand-blue)]">
              {result.label}
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
            {result.caveat}
          </p>
          <a
            href={`/devis?diag=${diagnosticSlug}`}
            className="mt-4 inline-flex items-center justify-center w-full gap-2 py-2.5 text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] transition-colors"
            style={{ backgroundColor: 'var(--color-brand-red)' }}
          >
            Réserver à ce tarif
          </a>
        </div>
      )}
    </div>
  )
}
