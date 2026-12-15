'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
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
  const list = cat === 'Tous' ? conseils : conseils.filter((c) => c.categorie === cat)

  return (
    <div className="bg-[var(--color-paper)] min-h-screen">

      {/* ── HEADER ───────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] qd-bg-paper">
        <div className="qd-container pt-10 pb-0">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Conseils & actualités</span>
          </nav>
        </div>

        <div className="pt-10 pb-10 text-center px-6">
          <h1
            className="font-[family-name:var(--font-space-grotesk)] font-black uppercase leading-none tracking-tight text-[var(--color-ink)]"
            style={{ fontSize: 'clamp(56px, 10vw, 140px)' }}
          >
            CONSEILS
          </h1>
          <p className="mt-4 text-[var(--color-ink-muted)] text-sm max-w-sm mx-auto leading-relaxed">
            Articles pédagogiques sur les diagnostics immobiliers, la réglementation et les bonnes pratiques avant vente, location ou travaux.
          </p>
        </div>

        {/* ── FILTER TABS ──────────────────────────────────────────── */}
        <div className="border-t border-[var(--color-border)]">
          <div className="flex items-center justify-center flex-wrap gap-0">
            {categoriesConseils.map((c) => {
              const count = c === 'Tous' ? conseils.length : conseils.filter((a) => a.categorie === c).length
              const active = cat === c
              return (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-6 py-4 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em] transition-colors border-r border-[var(--color-border)] last:border-r-0 ${
                    active
                      ? 'text-[var(--color-brand-red)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {c}{' '}
                  <span className={active ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-ink-muted)] opacity-60'}>
                    [{count}]
                  </span>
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
          className="grid border-b border-[var(--color-border)]"
          style={{ gridTemplateColumns: `repeat(${Math.min(list.length, 4)}, 1fr)` }}
        >
          {list.map((a, i) => {
            const isFirst = i === 0
            const bg = catGradient[a.categorie] ?? catDefault

            return (
              <li
                key={a.slug}
                className={`border-r border-[var(--color-border)] last:border-r-0 ${
                  isFirst ? 'bg-[var(--color-brand-blue)]' : 'bg-[var(--color-paper)]'
                }`}
              >
                <Link href={`/conseils/${a.slug}`} className="group block h-full relative">
                  {/* corner marks — first card only */}
                  {isFirst && (
                    <>
                      <span className="absolute top-3 left-3 font-[family-name:var(--font-plex-mono)] text-[var(--color-paper)] opacity-40 text-sm leading-none z-10">+</span>
                      <span className="absolute top-3 right-3 font-[family-name:var(--font-plex-mono)] text-[var(--color-paper)] opacity-40 text-sm leading-none z-10">+</span>
                    </>
                  )}

                  {/* image */}
                  <div
                    className="w-full overflow-hidden relative"
                    style={{ aspectRatio: '4/3' }}
                  >
                    {a.image ? (
                      <Image
                        src={a.image}
                        alt={a.altImage ?? `Illustration ${a.categorie} — ${a.titre}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{ background: isFirst ? 'rgba(255,255,255,0.05)' : bg }}
                      >
                        {isFirst && (
                          <div
                            className="absolute inset-4 border border-[rgba(255,255,255,0.15)]"
                            style={{ background: bg }}
                          />
                        )}
                        <div
                          className="absolute bottom-0 right-0 opacity-20"
                          style={{
                            width: '60%',
                            height: '60%',
                            background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* card body */}
                  <div className={`p-5 ${isFirst ? 'pb-7' : ''}`}>
                    <div className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] mb-3">
                      <span className="text-[var(--color-brand-red)]">{a.categorie}</span>
                      <span className={`${isFirst ? 'text-[rgba(255,255,255,0.3)]' : 'text-[var(--color-border)]'}`}>|</span>
                      <span className={isFirst ? 'text-[rgba(255,255,255,0.5)]' : 'text-[var(--color-ink-muted)]'}>{a.date}</span>
                    </div>

                    <h2
                      className={`font-[family-name:var(--font-space-grotesk)] font-bold uppercase text-base leading-tight tracking-tight line-clamp-3 group-hover:opacity-80 transition-opacity ${
                        isFirst ? 'text-[var(--color-paper)]' : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {a.titre}
                    </h2>

                    <p
                      className={`mt-2 text-sm leading-snug line-clamp-2 ${
                        isFirst ? 'text-[rgba(255,255,255,0.55)]' : 'text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {a.extrait}
                    </p>

                    {isFirst && (
                      <span className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-brand-red)] group-hover:gap-2.5 transition-all">
                        Lire <ArrowUpRight className="h-3 w-3" />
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
