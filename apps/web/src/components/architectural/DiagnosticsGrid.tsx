'use client'

import { useState } from 'react'
import Link from 'next/link'

type FilterKey = 'tous' | 'vente' | 'location' | 'travaux'

const FILTERS: { key: FilterKey; label: string; count: number }[] = [
  { key: 'tous',     label: 'TOUS',          count: 10 },
  { key: 'vente',    label: 'VENTE',          count: 8  },
  { key: 'location', label: 'LOCATION',       count: 6  },
  { key: 'travaux',  label: 'AVANT TRAVAUX',  count: 3  },
]

const DIAGNOSTICS: {
  num: string
  slug: string
  name: string
  desc: string
  validite: string
  tags: FilterKey[]
}[] = [
  {
    num: '01', slug: 'dpe', name: 'DPE',
    desc: 'Évaluation de la performance énergétique, classe A à G.',
    validite: 'Validité : 10 ans',
    tags: ['vente', 'location'],
  },
  {
    num: '02', slug: 'amiante', name: 'Amiante',
    desc: 'Recherche dans les constructions antérieures au 1er juillet 1997.',
    validite: 'Illimité si négatif',
    tags: ['vente', 'travaux'],
  },
  {
    num: '03', slug: 'plomb', name: 'Plomb (CREP)',
    desc: "Constat de risque d'exposition dans les logements antérieurs à 1949.",
    validite: '1 an si positif',
    tags: ['vente', 'location', 'travaux'],
  },
  {
    num: '04', slug: 'electricite', name: 'Électricité',
    desc: 'Conformité et sécurité des installations intérieures de plus de 15 ans.',
    validite: '3 ans à la vente',
    tags: ['vente', 'location'],
  },
  {
    num: '05', slug: 'gaz', name: 'Gaz',
    desc: 'État des installations intérieures de gaz de plus de 15 ans.',
    validite: '3 ans à la vente',
    tags: ['vente', 'location'],
  },
  {
    num: '06', slug: 'termites', name: 'Termites',
    desc: 'Présence de termites et insectes xylophages dans les zones réglementées.',
    validite: 'Validité : 6 mois',
    tags: ['vente'],
  },
  {
    num: '07', slug: 'erp', name: 'ERP',
    desc: "État des risques naturels, miniers, technologiques et pollutions des sols.",
    validite: 'Validité : 6 mois',
    tags: ['vente', 'location'],
  },
  {
    num: '08', slug: 'loi-carrez', name: 'Carrez',
    desc: 'Surface privative des lots de copropriété à vendre.',
    validite: 'Illimité sans travaux',
    tags: ['vente'],
  },
  {
    num: '09', slug: 'loi-boutin', name: 'Boutin',
    desc: "Surface habitable d'un logement mis en location.",
    validite: 'Illimité sans travaux',
    tags: ['location'],
  },
  {
    num: '10', slug: 'amiante-avant-travaux', name: 'Avant travaux',
    desc: 'Repérages amiante et plomb avant démolition ou chantier de rénovation.',
    validite: 'Selon chantier',
    tags: ['travaux'],
  },
]

/* Pixel order: shuffled so the fill feels organic, not top→bottom */
const PIXEL_ORDER = [5, 10, 1, 14, 7, 12, 3, 8, 15, 0, 6, 11, 2, 13, 4, 9]

export function DiagnosticsGrid() {
  const [active, setActive] = useState<FilterKey>('tous')

  return (
    <div>
      {/* ── Filter bar ───────────────────────────────────────────── */}
      <div className="flex flex-wrap border border-[var(--color-ink)] border-b-0 w-fit">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setActive(f.key)}
            className={[
              'font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em]',
              'px-5 py-3 border-r border-[var(--color-ink)] last:border-r-0',
              'transition-colors duration-100 whitespace-nowrap',
              active === f.key
                ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                : 'bg-transparent text-[var(--color-ink)] hover:bg-[var(--color-ink)]/[0.06]',
            ].join(' ')}
          >
            {f.label}&thinsp;<span className="opacity-40">({f.count})</span>
          </button>
        ))}
      </div>

      {/* ── Grid ─────────────────────────────────────────────────── */}
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t border-l border-[var(--color-ink)]">
        {DIAGNOSTICS.map((d) => {
          const isMatch = active === 'tous' || d.tags.includes(active)
          return (
            <li
              key={d.slug}
              className={[
                'group relative border-r border-b border-[var(--color-ink)] overflow-hidden',
                'transition-opacity duration-300',
                isMatch ? 'opacity-100' : 'opacity-[0.22]',
              ].join(' ')}
            >
              {/* Pixel-grid hover overlay */}
              {PIXEL_ORDER.map((idx, order) => (
                <div
                  key={idx}
                  aria-hidden
                  className="absolute bg-[var(--color-ink)] opacity-0 group-hover:opacity-100 pointer-events-none"
                  style={{
                    width: '25%',
                    height: '25%',
                    left: `${(idx % 4) * 25}%`,
                    top: `${Math.floor(idx / 4) * 25}%`,
                    transitionProperty: 'opacity',
                    transitionDuration: '80ms',
                    transitionDelay: `${order * 6}ms`,
                  }}
                />
              ))}

              {/* Card content */}
              <div className="relative z-10 flex flex-col p-6 gap-4 min-h-[196px]">

                {/* Index */}
                <span className="font-[family-name:var(--font-plex-mono)] text-lg font-bold text-[var(--color-brand-red)] tabular-nums leading-none">
                  {d.num}
                </span>

                {/* Title + description */}
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-paper)] transition-colors duration-75">
                    {d.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--color-ink-muted)] group-hover:text-[var(--color-paper)]/65 transition-colors duration-75">
                    {d.desc}
                  </p>
                </div>

                {/* Footer: validité + CTA */}
                <div className="pt-3 border-t border-[var(--color-ink)]/12 group-hover:border-[var(--color-paper)]/12 transition-colors duration-75">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.18em] text-[var(--color-brand-red)] mb-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-75">
                    {d.validite}
                  </p>
                  <Link
                    href={`/diagnostics/${d.slug}`}
                    className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] inline-flex items-center gap-1.5 text-[var(--color-ink-muted)] group-hover:text-[var(--color-paper)] transition-colors duration-75"
                    tabIndex={isMatch ? 0 : -1}
                  >
                    EN SAVOIR PLUS →
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
