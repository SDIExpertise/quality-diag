'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionLabel } from './SectionLabel'

type Zone = {
  id: string
  slug: string
  nom: string
  diag: string
  desc: string
  // Position du marqueur sur le SVG (viewBox 520x540)
  x: number
  y: number
}

const zones: Zone[] = [
  {
    id: 'enveloppe',
    slug: 'dpe',
    nom: 'Enveloppe thermique',
    diag: 'DPE',
    desc: "Isolation, performance énergétique globale du logement et classe A à G attribuée au bien.",
    x: 400,
    y: 300,
  },
  {
    id: 'combles',
    slug: 'amiante',
    nom: 'Combles & toiture',
    diag: 'Amiante',
    desc: "Recherche de matériaux contenant de l'amiante dans le bâti antérieur à juillet 1997.",
    x: 260,
    y: 220,
  },
  {
    id: 'electricite',
    slug: 'electricite',
    nom: 'Installation électrique',
    diag: 'Électricité',
    desc: "État de l'installation intérieure d'électricité des logements de plus de 15 ans.",
    x: 347.5,
    y: 305,
  },
  {
    id: 'gaz',
    slug: 'gaz',
    nom: 'Installation gaz',
    diag: 'Gaz',
    desc: "État de l'installation intérieure de gaz des logements de plus de 15 ans.",
    x: 200,
    y: 395,
  },
  {
    id: 'surface',
    slug: 'loi-carrez',
    nom: 'Surface privative',
    diag: 'Loi Carrez',
    desc: "Mesurage des lots de copropriété opposable lors de la vente.",
    x: 260,
    y: 390,
  },
]

export function BuildingExplorer() {
  const [active, setActive] = useState<string>(zones[0].id)
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  // Navigation clavier Flèches gauche/droite
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const idx = zones.findIndex((z) => z.id === active)
      if (idx < 0) return
      const nextIdx =
        e.key === 'ArrowRight'
          ? (idx + 1) % zones.length
          : (idx - 1 + zones.length) % zones.length
      const nextId = zones[nextIdx].id
      setActive(nextId)
      btnRefs.current[nextId]?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  const activeZone = zones.find((z) => z.id === active)!

  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 mb-12">
          <div className="lg:col-span-7">
            <SectionLabel number="X01">Building Explorer</SectionLabel>
            <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-4xl lg:text-5xl font-semibold text-[var(--color-brand-blue)] leading-[1.05] tracking-tight">
              Le bâtiment,
              <br />
              <span className="italic font-light">zone par zone.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              Explorez les points de contrôle réglementaires d’un logement standard. Chaque zone est reliée à une
              expertise que nous réalisons.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Illustration interactive */}
          <div
            className="lg:col-span-7 relative"
            role="group"
            aria-label="Explorateur architectural — utilisez les flèches gauche et droite pour naviguer"
          >
            <ExplorerSvg zones={zones} active={active} setActive={setActive} btnRefs={btnRefs} />
          </div>

          {/* Panneau d'annotation */}
          <aside
            className="lg:col-span-5 lg:sticky lg:top-28"
            role="region"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="rounded-md border border-[var(--color-brand-red)] bg-[var(--color-paper)] p-7">
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                  Zone · {String(zones.findIndex((z) => z.id === activeZone.id) + 1).padStart(2, '0')}
                </span>
                <span className="h-[1px] flex-1 bg-[var(--color-border)]" />
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                {activeZone.nom}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-ink)]">
                {activeZone.desc}
              </p>
              <div className="mt-6 pt-5 border-t border-[var(--color-border)] flex items-center justify-between gap-4">
                <div>
                  <span className="qd-tech-label">Diagnostic</span>
                  <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
                    {activeZone.diag}
                  </p>
                </div>
                <Link
                  href={`/diagnostics/${activeZone.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
                >
                  Voir le diagnostic
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Liste mobile / nav clavier */}
            <ul className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-1">
              {zones.map((z, i) => (
                <li key={z.id}>
                  <button
                    type="button"
                    onClick={() => setActive(z.id)}
                    className={`w-full text-left flex items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors ${
                      active === z.id
                        ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)]'
                        : 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] tabular-nums text-[var(--color-brand-red)]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{z.nom}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ─── SVG interactif ─── */

function ExplorerSvg({
  zones,
  active,
  setActive,
  btnRefs,
}: {
  zones: Zone[]
  active: string
  setActive: (id: string) => void
  btnRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>
}) {
  const blue = '#24496A'
  const red = '#C65358'
  const muted = '#686C72'
  const paper = '#F3F1EC'

  return (
    <svg
      viewBox="0 0 520 540"
      className="w-full h-auto"
      role="img"
      aria-label="Coupe architecturale interactive"
    >
      <defs>
        <pattern id="bp-grid-ex" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={blue} strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="520" height="540" fill="url(#bp-grid-ex)" />

      <g stroke={muted} strokeOpacity="0.35" strokeWidth="0.75" fill="none">
        <rect x="24" y="24" width="472" height="492" />
        <rect x="32" y="32" width="456" height="476" strokeDasharray="2 3" />
      </g>

      <g fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={muted} letterSpacing="1.5">
        <text x="40" y="56">COUPE INTERACTIVE · ÉCH. 1:100</text>
        <text x="408" y="500">QUALITYDIAG</text>
      </g>

      <line x1="40" y1="440" x2="480" y2="440" stroke={blue} strokeWidth="1.5" />
      <g stroke={blue} strokeWidth="0.75" strokeOpacity="0.5">
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={50 + i * 20} y1="440" x2={42 + i * 20} y2="452" />
        ))}
      </g>

      <g fill="none" stroke={blue} strokeWidth="1.5">
        <path d="M 120 440 L 120 260 L 260 170 L 400 260 L 400 440 Z" />
        <line x1="120" y1="340" x2="400" y2="340" />
        <line x1="260" y1="440" x2="260" y2="340" strokeOpacity="0.5" strokeDasharray="3 3" />
        <line x1="120" y1="260" x2="400" y2="260" strokeOpacity="0.4" strokeDasharray="2 2" />
      </g>

      {/* Fenêtres */}
      <g fill="none" stroke={blue} strokeWidth="1.25">
        <rect x="150" y="365" width="45" height="55" />
        <line x1="172.5" y1="365" x2="172.5" y2="420" />
        <line x1="150" y1="392.5" x2="195" y2="392.5" />
        <rect x="325" y="365" width="45" height="55" />
        <line x1="347.5" y1="365" x2="347.5" y2="420" />
        <line x1="325" y1="392.5" x2="370" y2="392.5" />
        <rect x="150" y="285" width="45" height="40" />
        <line x1="172.5" y1="285" x2="172.5" y2="325" />
        <rect x="325" y="285" width="45" height="40" />
        <line x1="347.5" y1="285" x2="347.5" y2="325" />
        <rect x="240" y="370" width="40" height="70" />
        <rect x="325" y="195" width="18" height="40" />
      </g>

      {/* Zones cliquables */}
      <g>
        {zones.map((z, i) => {
          const selected = active === z.id
          return (
            <g key={z.id} transform={`translate(${z.x}, ${z.y})`}>
              <foreignObject x={-18} y={-18} width={36} height={36} style={{ overflow: 'visible' }}>
                <button
                  ref={(el) => {
                    btnRefs.current[z.id] = el
                  }}
                  type="button"
                  onClick={() => setActive(z.id)}
                  aria-pressed={selected}
                  aria-label={`${z.nom} — ${z.diag}`}
                  className="group relative h-9 w-9 rounded-full border-2 bg-[var(--color-paper)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-blue)] focus-visible:ring-offset-2"
                  style={{
                    borderColor: selected ? red : 'rgba(198, 83, 88, 0.6)',
                    transform: selected ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  <span
                    className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full transition-all"
                    style={{
                      background: selected ? red : 'rgba(198, 83, 88, 0.55)',
                    }}
                  />
                  {selected && (
                    <>
                      <span
                        className="absolute inset-[-6px] rounded-full border border-[var(--color-brand-red)] opacity-40"
                        style={{ animation: 'qd-pulse 1.8s ease-out infinite' }}
                      />
                      <span className="absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-red)]">
                        <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                        <span className="ml-2">{z.diag}</span>
                      </span>
                    </>
                  )}
                </button>
              </foreignObject>
            </g>
          )
        })}
      </g>

      <style>{`
        @keyframes qd-pulse {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes qd-pulse { 0%,100% { transform: none; opacity: 0.4; } }
        }
      `}</style>
    </svg>
  )
}
