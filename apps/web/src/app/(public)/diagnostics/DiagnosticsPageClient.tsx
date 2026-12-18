'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { DiagnosticSummary } from '@/lib/api/content'

type Category = 'all' | string

const categoryLabels: Record<string, string> = {
  all: 'Tous',
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Énergie',
  technique: 'Technique',
}

const catGradient: Record<string, string> = {
  vente:     'linear-gradient(135deg, #24496A 0%, #193750 60%, #0F2235 100%)',
  location:  'linear-gradient(135deg, #C65358 0%, #A94349 50%, #8A3038 100%)',
  travaux:   'linear-gradient(135deg, #3D2B1F 0%, #6B4226 60%, #8B5E3C 100%)',
  energie:   'linear-gradient(135deg, #2D5A27 0%, #3D7A36 50%, #24496A 100%)',
  technique: 'linear-gradient(135deg, #292D32 0%, #3D4349 50%, #24496A 100%)',
}

export function DiagnosticsPageClient({ diagnostics }: { diagnostics: DiagnosticSummary[] }) {
  const [active, setActive] = useState<Category>('all')
  const categories = ['all', ...Array.from(new Set(diagnostics.map(d => d.category)))]
  const filtered = active === 'all' ? diagnostics : diagnostics.filter(d => d.category === active)

  return (
    <div className="bg-[var(--color-paper)] min-h-screen">
      {/* Filter tabs */}
      <div className="border-t border-[var(--color-border)]">
        <div className="flex items-center justify-center flex-wrap gap-0">
          {categories.map((c) => {
            const count = c === 'all' ? diagnostics.length : diagnostics.filter(d => d.category === c).length
            const isActive = active === c
            return (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`px-6 py-4 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em] transition-colors border-r border-[var(--color-border)] last:border-r-0 ${
                  isActive ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {categoryLabels[c] ?? c}{' '}
                <span className={isActive ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-ink-muted)] opacity-60'}>
                  [{count}]
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="qd-container py-20 text-[var(--color-ink-muted)] text-sm">
          Aucun diagnostic dans cette catégorie.
        </div>
      ) : (
        <ul
          className="grid border-b border-[var(--color-border)]"
          style={{ gridTemplateColumns: `repeat(${Math.min(filtered.length, 4)}, 1fr)` }}
        >
          {filtered.map((d, i) => {
            const isFirst = i === 0
            const bg = catGradient[d.category] ?? catGradient.vente
            return (
              <li
                key={d.slug}
                className={`border-r border-[var(--color-border)] last:border-r-0 ${isFirst ? 'bg-[var(--color-brand-blue)]' : 'bg-[var(--color-paper)]'}`}
              >
                <Link href={`/diagnostics/${d.slug}`} className="group block h-full relative">
                  {isFirst && (
                    <>
                      <span className="absolute top-3 left-3 font-[family-name:var(--font-plex-mono)] text-[var(--color-paper)] opacity-40 text-sm leading-none z-10">+</span>
                      <span className="absolute top-3 right-3 font-[family-name:var(--font-plex-mono)] text-[var(--color-paper)] opacity-40 text-sm leading-none z-10">+</span>
                    </>
                  )}
                  <div
                    className="w-full overflow-hidden relative"
                    style={{ aspectRatio: '4/3', background: isFirst ? 'rgba(255,255,255,0.05)' : bg }}
                  >
                    {isFirst && (
                      <div className="absolute inset-4 border border-[rgba(255,255,255,0.15)]" style={{ background: bg }} />
                    )}
                    <div
                      className="absolute bottom-0 right-0 opacity-20"
                      style={{ width: '60%', height: '60%', background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)' }}
                    />
                  </div>
                  <div className={`p-5 ${isFirst ? 'pb-7' : ''}`}>
                    <div className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] mb-3">
                      <span className="text-[var(--color-brand-red)]">{categoryLabels[d.category] ?? d.category}</span>
                      <span className={isFirst ? 'text-[rgba(255,255,255,0.3)]' : 'text-[var(--color-border)]'}>|</span>
                      <span className={isFirst ? 'text-[rgba(255,255,255,0.5)]' : 'text-[var(--color-ink-muted)]'}>{d.duration}</span>
                    </div>
                    <h2
                      className={`font-[family-name:var(--font-space-grotesk)] font-bold uppercase text-base leading-tight tracking-tight line-clamp-3 group-hover:opacity-80 transition-opacity ${
                        isFirst ? 'text-[var(--color-paper)]' : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {d.name}
                    </h2>
                    <p className={`mt-2 text-sm leading-snug line-clamp-2 ${isFirst ? 'text-[rgba(255,255,255,0.55)]' : 'text-[var(--color-ink-muted)]'}`}>
                      {d.shortDescription}
                    </p>
                    {isFirst && (
                      <span className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-brand-red)] group-hover:gap-2.5 transition-all">
                        Découvrir <ArrowUpRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
