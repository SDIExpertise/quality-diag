'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const PRICE_TIERS = [
  { min: 20,  max: 50,  price: 99  },
  { min: 51,  max: 80,  price: 119 },
  { min: 81,  max: 120, price: 139 },
  { min: 121, max: 180, price: 169 },
  { min: 181, max: 250, price: 199 },
  { min: 251, max: 300, price: null },
]

const CHIPS = ['Tarif ferme TTC', 'Certifié COFRAC', 'Rapport sous 48 h']

function priceFor(s: number): number | null {
  for (const t of PRICE_TIERS) {
    if (s >= t.min && (t.max === null || s <= t.max)) return t.price
  }
  return null
}

export function DpePriceEstimator() {
  const [surface, setSurface] = useState(80)

  const pct = ((surface - 20) / (300 - 20)) * 100
  const trackStyle = {
    background: `linear-gradient(90deg, #24496A 0%, #24496A ${pct}%, var(--color-border) ${pct}%, var(--color-border) 100%)`,
  }

  const price = priceFor(surface)

  return (
    <div className="border border-[var(--color-border)] bg-[var(--color-paper)] p-8">
      {/* Webkit thumb override */}
      <style>{`
        .dpe-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          background: #24496A;
          border: 2px solid var(--color-paper);
          box-shadow: 0 0 0 1px #24496A;
          cursor: grab;
        }
        .dpe-range::-webkit-slider-thumb:active { cursor: grabbing; }
        .dpe-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #24496A;
          border: 2px solid var(--color-paper);
          box-shadow: 0 0 0 1px #24496A;
          cursor: grab;
          border-radius: 0;
        }
      `}</style>

      {/* Surface slider */}
      <div className="flex items-baseline justify-between mb-3">
        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
          Surface du bien
        </span>
        <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[var(--color-brand-blue)] tabular-nums leading-none">
          {surface >= 300 ? '300+' : surface}
          <span className="text-base font-normal text-[var(--color-ink-muted)] ml-1">m²</span>
        </span>
      </div>

      <input
        type="range"
        min={20}
        max={300}
        step={5}
        value={surface}
        onChange={e => setSurface(Number(e.target.value))}
        className="dpe-range w-full h-2 appearance-none outline-none cursor-pointer mb-2"
        style={trackStyle}
        aria-label="Surface du bien en mètres carrés"
      />

      <div className="flex justify-between font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-8">
        <span>20 m²</span>
        <span>300 m²+</span>
      </div>

      {/* Price result */}
      <div className="border border-[var(--color-brand-blue)] bg-[var(--color-brand-blue)] p-6">
        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[rgba(243,241,236,0.65)]">
          Votre DPE, tout compris
        </span>

        {price !== null ? (
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-[family-name:var(--font-space-grotesk)] text-5xl font-bold text-[var(--color-paper)] tabular-nums leading-none">
              {price}
            </span>
            <span className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[var(--color-paper)]">€</span>
            <span className="ml-2 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[rgba(243,241,236,0.65)]">
              TTC
            </span>
          </div>
        ) : (
          <div className="mt-2">
            <span className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[var(--color-paper)]">
              Sur devis
            </span>
            <p className="mt-1 text-xs text-[rgba(243,241,236,0.70)] leading-relaxed">
              Grande surface&nbsp;: nous établissons un devis personnalisé.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            href={`/devis?diag=dpe&surface=${surface}`}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
          >
            {price !== null ? 'Prendre rendez-vous' : 'Être rappelé.e'}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="tel:0160434829"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-[rgba(243,241,236,0.3)] px-6 py-3.5 text-sm font-medium text-[var(--color-paper)] hover:border-[var(--color-paper)]"
          >
            01 60 43 48 29
          </a>
        </div>
      </div>

      {/* Reassurance chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        {CHIPS.map(chip => (
          <span
            key={chip}
            className="inline-flex items-center gap-2 border border-[var(--color-border)] px-3 py-1.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]"
          >
            <span className="w-1.5 h-1.5 bg-[var(--color-brand-red)]" aria-hidden />
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}
