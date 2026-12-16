'use client'

import { useState, useRef } from 'react'
import { Award, Users, CheckCircle, Clock, Shield, MapPin } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { AnimatedButton } from '@/components/architectural/AnimatedButton'

/* ── Tokens ────────────────────────────────────────────────── */
const INK    = '#1A1A1A'
const PAPER  = '#F4F3EF'
const RED    = '#E63900'
const BLUE   = '#163A6D'
const BORDER = '#1A1A1A'

/* ── Données grille ─────────────────────────────────────────── */
const CELLS = [
  {
    num: '01',
    icon: Award,
    title: 'Expertise',
    desc: 'Diagnostiqueurs formés et certifiés, avec une maîtrise approfondie des réglementations en vigueur.',
    metric: '100 %',
    metricLabel: 'certifications à jour',
  },
  {
    num: '02',
    icon: Shield,
    title: 'Certifications',
    desc: "Certification COFRAC, assurance RC Pro 5 M€, habilitations à jour — rien n'est laissé au hasard.",
    metric: '5 M€',
    metricLabel: 'garantis',
  },
  {
    num: '03',
    icon: CheckCircle,
    title: 'Qualité de service',
    desc: 'Rapports lisibles, structurés et pédagogiques, prêts à être transmis à vos interlocuteurs sans délai.',
    metric: '< 24h',
    metricLabel: 'délai remise rapport',
  },
  {
    num: '04',
    icon: MapPin,
    title: 'Proximité régionale',
    desc: null, // replaced by ZoneChecker
    metric: '296',
    metricLabel: 'communes couvertes',
    zoneChecker: true,
  },
  {
    num: '05',
    icon: Clock,
    title: 'Disponibilité',
    desc: 'Prise en charge rapide, planification selon vos délais notariaux ou locatifs, disponible 6 j/7.',
    metric: null,
    metricLabel: null,
  },
  {
    num: '06',
    icon: Users,
    title: 'Accompagnement',
    desc: 'Du devis initial à la remise des rapports, un suivi personnalisé et rigoureux à chaque étape.',
    metric: null,
    metricLabel: null,
  },
]

/* ── SVG département 77 ─────────────────────────────────────── */
function Dept77Svg({ highlighted }: { highlighted: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[140px]" aria-hidden>
      <path
        d="M 72 12 L 95 8 L 118 14 L 142 10 L 162 28 L 170 52 L 165 76 L 172 96 L 162 122 L 142 148 L 112 162 L 86 165 L 60 158 L 38 142 L 22 120 L 18 94 L 26 68 L 22 44 L 36 24 Z"
        fill="none"
        stroke={highlighted ? RED : INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.3s' }}
      />
      <path
        d="M 65 48 Q 90 55 105 72 Q 120 88 108 108 Q 96 128 112 145"
        fill="none"
        stroke={INK}
        strokeWidth="0.75"
        strokeDasharray="3 3"
        opacity="0.35"
      />
      <circle cx="105" cy="108" r="3" fill={RED} opacity="0.9" />
      <text x="112" y="112" fontSize="8" fontFamily="monospace" fill={INK} opacity="0.6" letterSpacing="0.05em">MELUN</text>
      <text x="80" y="92" fontSize="28" fontFamily="monospace" fontWeight="bold" fill={INK} opacity="0.06" letterSpacing="-0.04em">77</text>
    </svg>
  )
}

/* ── Vérificateur code postal ───────────────────────────────── */
type Status = 'available' | 'unavailable' | null
function checkPostalCode(code: string): Status {
  if (code.length !== 5) return null
  return code.startsWith('77') ? 'available' : 'unavailable'
}

function ZoneChecker({ textColor }: { textColor: string }) {
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<Status>(null)

  function handleChange(v: string) {
    const sanitized = v.replace(/\D/g, '').slice(0, 5)
    setCode(sanitized)
    setStatus(checkPostalCode(sanitized))
  }

  const highlighted = status === 'available'

  return (
    <div className="flex flex-col h-full gap-4">
      <div>
        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase" style={{ color: RED }}>04</span>
        <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-snug transition-colors duration-300" style={{ color: textColor }}>
          Proximité régionale
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed" style={{ color: textColor === PAPER ? 'rgba(244,243,239,0.65)' : '#686C72' }}>
          Seine-et-Marne (77) · 296 communes
        </p>
      </div>

      <div className="flex justify-center">
        <Dept77Svg highlighted={highlighted} />
      </div>

      <div className="mt-auto">
        <label
          htmlFor="cp-check-merged"
          className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.15em] block mb-2"
          style={{ color: textColor }}
        >
          Vérifier votre commune
        </label>
        <div className="relative">
          <input
            id="cp-check-merged"
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="Code postal"
            value={code}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full text-sm py-2 px-3 outline-none font-[family-name:var(--font-plex-mono)] placeholder:opacity-30 transition-colors duration-200"
            style={{
              border: `1px solid ${status === 'available' ? RED : status === 'unavailable' ? '#686C72' : textColor === PAPER ? 'rgba(244,243,239,0.4)' : INK}`,
              backgroundColor: 'transparent',
              color: textColor,
            }}
          />
        </div>
        <div
          className="mt-2 flex items-center gap-2 transition-opacity duration-300"
          style={{ opacity: status ? 1 : 0, minHeight: '20px' }}
          aria-live="polite"
        >
          {status === 'available' && (
            <>
              <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: RED }} />
              <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] font-semibold" style={{ color: RED }}>
                Diagnostiqueur disponible
              </span>
            </>
          )}
          {status === 'unavailable' && (
            <>
              <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#686C72' }} />
              <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em]" style={{ color: '#686C72' }}>
                Hors zone · nous contacter
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Cellule générique avec hover ───────────────────────────── */
function GridCell({ cell }: { cell: typeof CELLS[0] }) {
  const [hovered, setHovered] = useState(false)
  const Icon = cell.icon
  const textColor = hovered ? PAPER : INK
  const descColor = hovered ? 'rgba(244,243,239,0.65)' : '#686C72'
  const iconColor = hovered ? PAPER : RED

  if (cell.zoneChecker) {
    return (
      <li
        className="relative flex flex-col p-6 transition-colors duration-300"
        style={{ backgroundColor: hovered ? BLUE : PAPER }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <ZoneChecker textColor={textColor} />
      </li>
    )
  }

  return (
    <li
      className="relative flex flex-col gap-3 p-6 transition-colors duration-300 cursor-default"
      style={{ backgroundColor: hovered ? BLUE : PAPER }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase tabular-nums" style={{ color: RED }}>
        {cell.num}
      </span>
      <Icon className="h-5 w-5 shrink-0 transition-colors duration-300" style={{ color: iconColor }} strokeWidth={1.5} />
      <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-snug transition-colors duration-300" style={{ color: textColor }}>
        {cell.title}
      </h3>
      <p className="text-xs leading-relaxed transition-colors duration-300 flex-1" style={{ color: descColor }}>
        {cell.desc}
      </p>
      {cell.metric && (
        <div
          className="pt-3 transition-all duration-300"
          style={{
            borderTop: `1px solid ${hovered ? 'rgba(255,255,255,0.12)' : 'transparent'}`,
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateY(0)' : 'translateY(6px)',
          }}
        >
          <span className="font-[family-name:var(--font-plex-mono)] text-lg font-bold tabular-nums block" style={{ color: RED }}>
            {cell.metric}
          </span>
          <span className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.18em] mt-0.5 block" style={{ color: 'rgba(244,243,239,0.5)' }}>
            {cell.metricLabel}
          </span>
        </div>
      )}
    </li>
  )
}

/* ── Section principale ─────────────────────────────────────── */
export function ValeurCabinetSection() {
  return (
    <section className="border-y" style={{ borderColor: BORDER, backgroundColor: PAPER }}>
      <div className="qd-container py-16 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-10">
          <div className="lg:col-span-7">
            <SectionLabel number="003">Pourquoi Quality&rsquo;Diag ?</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              La valeur d&rsquo;un cabinet<br />
              <em>qui s&rsquo;engage.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              Choisir Quality&rsquo;Diag, c&rsquo;est choisir un prestataire certifié, local et disponible,
              qui met la rigueur technique au service de votre projet immobilier.
            </p>
          </div>
        </div>

        {/* Grille architecturale 3×2 */}
        <div className="relative border" style={{ borderColor: BORDER }}>
          {/* Repères + aux coins */}
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

          <ul
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px"
            style={{ backgroundColor: BORDER }}
          >
            {CELLS.map((cell) => (
              <GridCell key={cell.num} cell={cell} />
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <AnimatedButton href="/le-cabinet" label="Découvrir le cabinet" variant="outline" />
          <AnimatedButton href="/devis" label="Obtenir mon devis" hoverLabel="→ Lancer le simulateur" variant="fill" pixelReveal />
        </div>
      </div>
    </section>
  )
}
