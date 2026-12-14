'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { conseils, categoriesConseils, type CategorieConseil } from '@/data/conseils'

export default function ConseilsPage() {
  const [cat, setCat] = useState<CategorieConseil>('Tous')
  const list = cat === 'Tous' ? conseils : conseils.filter((c) => c.categorie === cat)

  return (
    <div className="bg-[var(--color-paper)]">
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Conseils & actualités</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 items-end">
            <div className="lg:col-span-8">
              <SectionLabel number="008">Conseils & actualités</SectionLabel>
              <h1 className="qd-editorial-title mt-8">
                Comprendre
                <br />
                <span className="italic font-light">la réglementation.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
                Articles pédagogiques sur les diagnostics immobiliers, la réglementation et les bonnes pratiques
                avant vente, location ou travaux.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {categoriesConseils.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-colors ${
                  cat === c
                    ? 'bg-[var(--color-brand-blue)] border-[var(--color-brand-blue)] text-white'
                    : 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          {list.length === 0 ? (
            <p className="text-[var(--color-ink-muted)]">Aucun article dans cette catégorie pour l’instant.</p>
          ) : (
            <ul className="grid lg:grid-cols-2 gap-10">
              {list.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/conseils/${a.slug}`}
                    className="group block border-t border-[var(--color-brand-blue)] pt-6"
                  >
                    <div className="flex items-center gap-3 text-[11px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.2em]">
                      <span className="text-[var(--color-brand-red)]">{a.categorie}</span>
                      <span className="h-[1px] w-4 bg-[var(--color-border)]" />
                      <time dateTime={a.dateIso} className="text-[var(--color-ink-muted)]">
                        {a.date}
                      </time>
                      <span className="h-[1px] w-4 bg-[var(--color-border)]" />
                      <span className="text-[var(--color-ink-muted)]">{a.tempsLecture}</span>
                    </div>
                    <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-medium text-[var(--color-brand-blue)] leading-snug">
                      {a.titre}
                    </h2>
                    <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-ink-muted)]">{a.extrait}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-3 transition-all">
                      Lire l’article
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
