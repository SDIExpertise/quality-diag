'use client'

import Image from 'next/image'
import Link from 'next/link'

/* ── Pixel grid (paper over ink) ─────────────────────────────── */

const COLS = 14
const ROWS = 6
const seededRand = (n: number) =>
  Math.abs(Math.sin(n * 127.1 + 83.9) * 43758.5453) % 1

function ProPixelGrid() {
  return (
    <span className="qd-pro-pixel-grid" aria-hidden>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const col = i % COLS
        const baseDelay = (col / COLS) * 110
        const delay = Math.round(baseDelay + seededRand(i) * 40)
        return (
          <span
            key={i}
            className="qd-pro-pixel"
            style={{ '--pro-pixel-delay': `${delay}ms` } as React.CSSProperties}
          />
        )
      })}
    </span>
  )
}

/* ── Data ─────────────────────────────────────────────────────── */

const PRO_PROFILES = [
  {
    num: '01',
    label: 'Agences &\nMandataires',
    desc: "Tarifs partenaires négociés, priorité d’intervention sous 24h et remise directe des DDT.",
    href: '/agences',
  },
  {
    num: '02',
    label: 'Syndics &\nCopropriétés',
    desc: "DPE collectif, PPPT, DTA et audits énergétiques d'immeubles en Seine-et-Marne.",
    href: '/professionnels',
  },
  {
    num: '03',
    label: 'Notaires &\nMarchands',
    desc: 'Conformité réglementaire garantie avant compromis et veille juridique complète.',
    href: '/professionnels',
  },
  {
    num: '04',
    label: 'Bailleurs &\nTertiaire',
    desc: 'Gestion multi-lots, locaux commerciaux, bureaux et repérages avant travaux.',
    href: '/professionnels',
  },
]

/* ── Component ────────────────────────────────────────────────── */

export function ProfessionnelsModeNuit() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ backgroundColor: '#1A1A1A' }}
      aria-labelledby="pro-heading"
    >
      {/* Background registration marks */}
      <RegistrationMarks />

      {/* Main content */}
      <div className="qd-container relative z-10 pt-20 lg:pt-28">

        {/* Header */}
        <div className="max-w-4xl">
          <span
            className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.28em] tabular-nums"
            style={{ color: 'var(--color-brand-red)' }}
          >
            006 // Espace professionnels
          </span>

          <h2
            id="pro-heading"
            className="mt-5 font-[family-name:var(--font-space-grotesk)] font-bold leading-[1.05] tracking-tight"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 4rem)',
              color: '#F4F3EF',
            }}
          >
            Vous êtes un{' '}
            <em
              className="not-italic"
              style={{ color: 'var(--color-brand-red)' }}
            >
              professionnel
            </em>
            <br />
            de l&rsquo;immobilier&nbsp;?
          </h2>

          <p
            className="mt-5 text-base leading-relaxed max-w-lg"
            style={{ color: 'rgba(244,243,239,0.60)' }}
          >
            Quality&rsquo;Diag accompagne les acteurs du 77 avec des tarifs
            dédiés, un interlocuteur unique et des délais prioritaires.
          </p>
        </div>

        {/* 4-column grid */}
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l"
          style={{ borderColor: 'rgba(244,243,239,0.15)' }}
        >
          {PRO_PROFILES.map((p) => (
            <Link
              key={p.num}
              href={p.href}
              className="qd-pro-card group relative flex flex-col justify-between border-b border-r p-8 min-h-[260px] no-underline"
              style={{ borderColor: 'rgba(244,243,239,0.15)' }}
            >
              {/* Pixel reveal overlay */}
              <ProPixelGrid />

              {/* Corner marker TL */}
              <span
                className="absolute top-[-1px] left-[-1px] text-[10px] leading-none select-none z-10"
                style={{ color: 'rgba(244,243,239,0.35)', fontFamily: 'monospace' }}
                aria-hidden
              >
                +
              </span>

              {/* Content */}
              <div className="relative z-10 flex flex-col h-full">
                <span
                  className="qd-pro-num font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.28em] tabular-nums transition-colors duration-200"
                  style={{ color: 'var(--color-brand-red)' }}
                >
                  {p.num}
                </span>

                <h3
                  className="qd-pro-title mt-5 font-[family-name:var(--font-space-grotesk)] font-semibold text-xl leading-snug transition-colors duration-200 whitespace-pre-line"
                  style={{ color: '#F4F3EF' }}
                >
                  {p.label}
                </h3>

                <p
                  className="qd-pro-desc mt-4 text-sm leading-relaxed flex-1 transition-colors duration-200"
                  style={{ color: 'rgba(244,243,239,0.55)' }}
                >
                  {p.desc}
                </p>

                <span
                  className="qd-pro-cta mt-8 inline-flex items-center gap-2 text-xs font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.18em] transition-all duration-200"
                  style={{ color: 'rgba(244,243,239,0.40)' }}
                >
                  Accéder à l&rsquo;espace pro
                  <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden>→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Cityscape panorama */}
      <div className="relative mt-0 w-full" style={{ height: 'clamp(140px, 20vw, 280px)' }}>
        <Image
          src="/architectural/cityscape-77-panorama.jpg"
          alt="Panorama architectural du territoire Seine-et-Marne"
          fill
          className="object-cover object-bottom"
          sizes="100vw"
          priority={false}
        />
        {/* Gradient fade top to transparent */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, #1A1A1A 0%, rgba(26,26,26,0.3) 40%, transparent 65%)',
          }}
          aria-hidden
        />
        {/* Red baseline */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px]"
          style={{ backgroundColor: 'var(--color-brand-red)' }}
          aria-hidden
        />
      </div>
    </section>
  )
}

/* ── Background registration marks ───────────────────────────── */

function RegistrationMarks() {
  // Coordinates in a 1440×500 viewBox (scales with the section)
  const crosses = [
    { x: 115,  y: 60  },
    { x: 360,  y: 40  },
    { x: 792,  y: 50  },
    { x: 1152, y: 35  },
    { x: 1325, y: 70  },
    { x: 216,  y: 260 },
    { x: 1037, y: 240 },
  ]
  const redSquares = [
    { x: 72,   y: 350 },
    { x: 1366, y: 325 },
    { x: 475,  y: 390 },
    { x: 965,  y: 375 },
  ]
  return (
    <svg
      viewBox="0 0 1440 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden
    >
      {crosses.map((m, i) => (
        <text
          key={i}
          x={m.x}
          y={m.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="16"
          fill="rgba(244,243,239,0.12)"
          fontFamily="monospace"
        >
          +
        </text>
      ))}
      {redSquares.map((m, i) => (
        <rect
          key={i}
          x={m.x}
          y={m.y}
          width="8"
          height="8"
          fill="#CC0000"
          opacity="0.55"
        />
      ))}
    </svg>
  )
}
