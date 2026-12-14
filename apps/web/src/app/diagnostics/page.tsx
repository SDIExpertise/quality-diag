'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { diagnostics, type Diagnostic } from '@/data/diagnostics'
import { SectionLabel } from '@/components/architectural/SectionLabel'

type Category = 'all' | Diagnostic['category']

const categoryLabels: Record<Category, string> = {
  all: 'Toutes',
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Énergie',
  technique: 'Technique',
}

export default function DiagnosticsPage() {
  const [active, setActive] = useState<Category>('all')
  const filtered = active === 'all' ? diagnostics : diagnostics.filter((d) => d.category === active)

  return (
    <div className="bg-[var(--color-paper)]">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper">
        <div className="qd-blueprint-grid absolute inset-0 opacity-50 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16 lg:pt-12 lg:pb-20">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Expertises</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 items-end">
            <div className="lg:col-span-8">
              <SectionLabel number="003">Expertises</SectionLabel>
              <h1 className="qd-editorial-title mt-8">
                Toutes les
                <br />
                <span className="italic font-light">expertises.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
                {diagnostics.length} diagnostics immobiliers réalisés par Quality’Diag — pour la vente, la location,
                la rénovation et le suivi technique de votre bien.
              </p>
            </div>
          </div>

          {/* Filtres */}
          <div className="mt-10 flex flex-wrap gap-2">
            {(Object.keys(categoryLabels) as Category[]).map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-colors ${
                  active === c
                    ? 'bg-[var(--color-brand-blue)] border-[var(--color-brand-blue)] text-white'
                    : 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]'
                }`}
              >
                {categoryLabels[c]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Liste */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <ul className="border-t border-[var(--color-border)]">
            {filtered.map((d, i) => (
              <li key={d.slug} className="border-b border-[var(--color-border)]">
                <Link
                  href={`/diagnostics/${d.slug}`}
                  className="group grid grid-cols-12 items-center gap-6 py-6 lg:py-7 transition-colors hover:bg-[var(--color-stone)]/50"
                >
                  <span className="col-span-2 sm:col-span-1 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="col-span-10 sm:col-span-3 font-[family-name:var(--font-space-grotesk)] text-xl lg:text-2xl font-medium text-[var(--color-brand-blue)] transition-transform group-hover:translate-x-1">
                    {d.name}
                  </span>
                  <span className="hidden sm:flex sm:col-span-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)]">
                    {categoryLabels[d.category]}
                  </span>
                  <span className="col-span-12 sm:col-span-5 text-sm lg:text-[15px] leading-relaxed text-[var(--color-ink-muted)]">
                    {d.shortDescription}
                  </span>
                  <span className="hidden sm:flex sm:col-span-1 justify-end">
                    <ArrowUpRight className="h-5 w-5 text-[var(--color-ink-muted)] group-hover:text-[var(--color-brand-red)] transition-colors" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
