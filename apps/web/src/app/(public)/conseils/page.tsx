'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronRight } from 'lucide-react'
import { conseils, categoriesConseils, type CategorieConseil } from '@/data/conseils'

const catGradient: Record<string, string> = {
  'DPE': 'linear-gradient(135deg, #24496A 0%, #193750 60%, #0F2235 100%)',
  'Audit énergétique': 'linear-gradient(135deg, #193750 0%, #24496A 50%, #2E5878 100%)',
  'Amiante': 'linear-gradient(135deg, #3D2B1F 0%, #6B4226 60%, #8B5E3C 100%)',
  'Location': 'linear-gradient(135deg, #C65358 0%, #A94349 50%, #8A3038 100%)',
  'Vente': 'linear-gradient(135deg, #2D5A27 0%, #3D7A36 50%, #24496A 100%)',
  'Réglementation': 'linear-gradient(135deg, #292D32 0%, #3D4349 50%, #24496A 100%)',
}
const catDefault = 'linear-gradient(135deg, #24496A 0%, #292D32 100%)'

export default function ConseilsPage() {
  const [cat, setCat] = useState<CategorieConseil>('Tous')
  const list = (cat === 'Tous' ? conseils : conseils.filter((c) => c.categorie === cat))
    .slice()
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso))

  return (
    <div className="bg-[var(--color-paper)] min-h-screen">

      {/* ── HEADER ───────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] qd-bg-paper">
        <div className="qd-container pt-10 pb-0">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Conseils & actualités</span>
          </nav>
        </div>

        <div className="pt-10 pb-10 text-center px-6">
          <h1
            className="font-[family-name:var(--font-space-grotesk)] font-black uppercase leading-none tracking-tight text-[var(--color-ink)]"
            style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
          >
            CONSEILS
          </h1>
          <p className="mt-4 text-[var(--color-ink-muted)] text-sm max-w-sm mx-auto leading-relaxed">
            Articles pédagogiques sur les diagnostics immobiliers, la réglementation et les bonnes pratiques avant vente, location ou travaux.
          </p>
        </div>

        {/* ── FILTER TABS ──────────────────────────────────────────────── */}
        <div className="border-t border-[var(--color-border)] overflow-x-auto scrollbar-none">
          <div className="flex items-stretch min-w-max mx-auto">
            {categoriesConseils.map((c) => {
              const count = c === 'Tous' ? conseils.length : conseils.filter((a) => a.categorie === c).length
              const active = cat === c
              return (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={[
                    'relative px-7 py-4 flex items-center gap-1.5',
                    'font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em]',
                    'border-r border-[var(--color-border)] last:border-r-0',
                    'transition-colors duration-200',
                    active
                      ? 'text-[var(--color-brand-red)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]',
                  ].join(' ')}
                >
                  {c}
                  <sup className={[
                    'ml-0.5 text-[9px] leading-none font-[family-name:var(--font-plex-mono)]',
                    active ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-ink-muted)] opacity-60',
                  ].join(' ')}>
                    [{count}]
                  </sup>
                  {/* active underline */}
                  <span
                    aria-hidden
                    className={[
                      'absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-brand-red)]',
                      'transition-transform duration-300 origin-left',
                      active ? 'scale-x-100' : 'scale-x-0',
                    ].join(' ')}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── GRID ─────────────────────────────────────────────────────── */}
      {list.length === 0 ? (
        <div className="qd-container py-20 text-[var(--color-ink-muted)] text-sm">
          Aucun article dans cette catégorie pour l'instant.
        </div>
      ) : (
        <ul
          key={cat}
          className="qd-grid-in grid border-b border-[var(--color-border)]"
          style={{ gridTemplateColumns: `repeat(${Math.min(list.length, 4)}, 1fr)` }}
        >
          {list.map((a) => {
            const bg = catGradient[a.categorie] ?? catDefault
            return (
              <li
                key={a.slug}
                className="border-r border-[var(--color-border)] last:border-r-0 bg-[var(--color-paper)]"
              >
                <Link href={`/conseils/${a.slug}`} className="group block h-full relative overflow-hidden">

                  {/* ── full-card black curtain — scaleY from bottom ── */}
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[#1A1A1A] origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] z-0 pointer-events-none"
                  />

                  {/* ── image outer — gains padding + black bg on hover ── */}
                  <div
                    className="relative z-10 group-hover:p-[14px] group-hover:bg-[#1A1A1A] transition-[padding,background-color] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ aspectRatio: '4/3' }}
                  >
                    {/* image inner — clips content, anchors corner marks */}
                    <div className="relative w-full h-full overflow-hidden">
                      {a.image ? (
                        <Image
                          src={a.image}
                          alt={a.altImage ?? `Illustration ${a.categorie} — ${a.titre}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 25vw"
                        />
                      ) : (
                        <div className="w-full h-full" style={{ background: bg }}>
                          <div
                            className="absolute bottom-0 right-0 opacity-20"
                            style={{
                              width: '60%', height: '60%',
                              background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                            }}
                          />
                        </div>
                      )}

                      {/* ── corner registration marks ── */}
                      {(['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'] as const).map((pos) => (
                        <span
                          key={pos}
                          aria-hidden
                          className={`absolute ${pos} flex items-center justify-center w-4 h-4 text-white text-sm font-extralight leading-none select-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 delay-200`}
                        >
                          +
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* ── card body — relies on full-card curtain for bg ── */}
                  <div className="relative z-10 p-5">
                    {/* meta */}
                    <div className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] mb-3">
                      <span className="text-[var(--color-brand-red)] group-hover:text-[#F87171] transition-colors duration-200">
                        {a.categorie}
                      </span>
                      <span className="text-[var(--color-border)] group-hover:text-[rgba(255,255,255,0.2)] transition-colors duration-200">|</span>
                      <span className="text-[var(--color-ink-muted)] group-hover:text-[rgba(255,255,255,0.45)] transition-colors duration-200">
                        {a.date}
                      </span>
                    </div>

                    {/* title */}
                    <h2 className="font-[family-name:var(--font-space-grotesk)] font-bold uppercase text-base leading-tight tracking-tight line-clamp-3 text-[var(--color-ink)] group-hover:text-white transition-colors duration-200">
                      {a.titre}
                    </h2>

                    {/* excerpt */}
                    <p className="mt-2 text-sm leading-snug line-clamp-2 text-[var(--color-ink-muted)] group-hover:text-[rgba(255,255,255,0.55)] transition-colors duration-200">
                      {a.extrait}
                    </p>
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
