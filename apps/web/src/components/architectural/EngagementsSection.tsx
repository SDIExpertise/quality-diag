'use client'

import { useState, useRef } from 'react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

/* ── Design tokens (brutaliste) ───────────────────────────────── */
const INK    = '#1A1A1A'
const PAPER  = '#F4F3EF'
const RED    = '#E63900'
const BORDER = '#1A1A1A'

/* ── Données ─────────────────────────────────────────────────── */
const ENGAGEMENTS = [
  {
    num: '01',
    title: 'Diagnostiqueurs certifiés COFRAC',
    desc: 'Certifiés par des organismes accrédités COFRAC, tous nos diagnostiqueurs disposent des habilitations réglementaires à jour.',
    metric: '100 %',
    metricLabel: 'certifications à jour',
  },
  {
    num: '02',
    title: 'Assurance RC Professionnelle',
    desc: 'Couverts par une assurance responsabilité civile professionnelle, pour votre sécurité et la nôtre.',
    metric: '5 M€',
    metricLabel: 'garantis',
  },
  {
    num: '03',
    title: 'Expertise locale Seine-et-Marne (77)',
    desc: 'Cabinet ancré en Seine-et-Marne, intervenants qui connaissent votre secteur et ses spécificités réglementaires.',
    metric: '296',
    metricLabel: 'communes couvertes',
  },
  {
    num: '04',
    title: 'Interlocuteur dédié & rapport sous 24h',
    desc: 'Un interlocuteur dédié, disponible du premier contact à la remise de vos rapports sous 24 h.',
    metric: '< 24h',
    metricLabel: 'délai remise rapport',
  },
]

/* ── Carte engagement ────────────────────────────────────────── */
function EngagementCard({
  num, title, desc, metric, metricLabel,
}: typeof ENGAGEMENTS[0]) {
  const [hovered, setHovered] = useState(false)

  return (
    <li
      className="relative flex flex-col gap-3 p-6 transition-colors duration-300"
      style={{ backgroundColor: hovered ? INK : PAPER, cursor: 'default' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Numéro technique */}
      <span
        className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase tabular-nums"
        style={{ color: RED }}
      >
        {num}
      </span>

      {/* Titre */}
      <h3
        className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-snug transition-colors duration-300"
        style={{ color: hovered ? PAPER : INK }}
      >
        {title}
      </h3>

      {/* Description */}
      <p
        className="text-xs leading-relaxed transition-colors duration-300 flex-1"
        style={{ color: hovered ? 'rgba(244,243,239,0.65)' : '#686C72' }}
      >
        {desc}
      </p>

      {/* Indicateur clé — toujours rendu pour stabiliser la hauteur */}
      <div
        className="pt-4 transition-all duration-300"
        style={{
          borderTop: `1px solid ${hovered ? 'rgba(255,255,255,0.12)' : 'transparent'}`,
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0)' : 'translateY(6px)',
        }}
        aria-hidden={!hovered}
      >
        <span
          className="font-[family-name:var(--font-plex-mono)] text-xl font-bold tabular-nums block"
          style={{ color: RED }}
        >
          {metric}
        </span>
        <span
          className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.18em] mt-0.5 block"
          style={{ color: 'rgba(244,243,239,0.5)' }}
        >
          {metricLabel}
        </span>
      </div>
    </li>
  )
}

/* ── SVG schématique Département 77 ──────────────────────────── */
function Dept77Svg({ highlighted }: { highlighted: boolean }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full max-w-[200px]"
      style={{ display: 'block' }}
      aria-hidden
    >
      {/* Contour simplifié Seine-et-Marne */}
      <path
        d="
          M  72  12
          L  95   8
          L 118  14
          L 142  10
          L 162  28
          L 170  52
          L 165  76
          L 172  96
          L 162 122
          L 142 148
          L 112 162
          L  86 165
          L  60 158
          L  38 142
          L  22 120
          L  18  94
          L  26  68
          L  22  44
          L  36  24
          Z
        "
        fill="none"
        stroke={highlighted ? RED : INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.3s' }}
      />
      {/* Rivière Seine (schématique) */}
      <path
        d="M 65 48 Q 90 55 105 72 Q 120 88 108 108 Q 96 128 112 145"
        fill="none"
        stroke={INK}
        strokeWidth="0.75"
        strokeDasharray="3 3"
        opacity="0.35"
      />
      {/* Melun — préfecture */}
      <circle cx="105" cy="108" r="3" fill={RED} opacity="0.9" />
      <text
        x="112"
        y="112"
        fontSize="8"
        fontFamily="monospace"
        fill={INK}
        opacity="0.6"
        letterSpacing="0.05em"
      >
        MELUN
      </text>
      {/* Label 77 */}
      <text
        x="80"
        y="92"
        fontSize="28"
        fontFamily="monospace"
        fontWeight="bold"
        fill={INK}
        opacity="0.06"
        letterSpacing="-0.04em"
      >
        77
      </text>
    </svg>
  )
}

/* ── Vérificateur code postal ────────────────────────────────── */
type Status = 'available' | 'unavailable' | null

function checkPostalCode(code: string): Status {
  if (code.length !== 5) return null
  return code.startsWith('77') ? 'available' : 'unavailable'
}

function ZoneChecker() {
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<Status>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleChange(v: string) {
    const sanitized = v.replace(/\D/g, '').slice(0, 5)
    setCode(sanitized)
    setStatus(checkPostalCode(sanitized))
  }

  const highlighted = status === 'available'

  return (
    <div className="flex flex-col h-full p-6 gap-5">
      {/* En-tête */}
      <div>
        <span
          className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase"
          style={{ color: RED }}
        >
          05
        </span>
        <h3
          className="mt-2 font-[family-name:var(--font-plex-mono)] text-xs font-bold uppercase tracking-[0.15em] leading-tight"
          style={{ color: INK }}
        >
          Zone d'intervention
        </h3>
        <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: '#686C72' }}>
          Seine-et-Marne (77) · 296 communes
        </p>
      </div>

      {/* Schéma département */}
      <div className="flex justify-center">
        <Dept77Svg highlighted={highlighted} />
      </div>

      {/* Champ code postal */}
      <div className="mt-auto">
        <label
          htmlFor="cp-check"
          className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.15em] block mb-2"
          style={{ color: INK }}
        >
          Vérifier votre commune
        </label>
        <div className="relative">
          <input
            ref={inputRef}
            id="cp-check"
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="Code postal"
            value={code}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full text-sm py-2.5 px-3 outline-none font-[family-name:var(--font-plex-mono)] placeholder:opacity-30 transition-colors duration-200"
            style={{
              border: `1px solid ${status === 'available' ? RED : status === 'unavailable' ? '#686C72' : INK}`,
              backgroundColor: PAPER,
              color: INK,
            }}
          />
        </div>

        {/* Badge résultat */}
        <div
          className="mt-2 flex items-center gap-2 transition-opacity duration-300"
          style={{ opacity: status ? 1 : 0, minHeight: '24px' }}
          aria-live="polite"
        >
          {status === 'available' && (
            <>
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: RED }}
              />
              <span
                className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] font-semibold"
                style={{ color: RED }}
              >
                Diagnostiqueur disponible
              </span>
            </>
          )}
          {status === 'unavailable' && (
            <>
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: '#686C72' }}
              />
              <span
                className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em]"
                style={{ color: '#686C72' }}
              >
                Hors zone · nous contacter
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Section principale ──────────────────────────────────────── */
export function EngagementsSection() {
  return (
    <section
      className="border-y"
      style={{ borderColor: BORDER, backgroundColor: PAPER }}
    >
      <div className="qd-container py-16 lg:py-20">
        {/* En-tête */}
        <div className="mb-10">
          <SectionLabel number="003">Nos engagements</SectionLabel>
          <h2
            className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-semibold leading-tight max-w-xl"
            style={{ color: INK }}
          >
            Ce qui distingue Quality&rsquo;Diag à chaque intervention.
          </h2>
        </div>

        {/* Bento grid fermée */}
        <div
          className="relative border"
          style={{ borderColor: BORDER }}
        >
          {/* Repères + aux coins */}
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

          <div
            className="grid gap-px lg:grid-cols-[65fr_35fr]"
            style={{ backgroundColor: BORDER }}
          >
            {/* Gauche — grille 2×2 des 4 engagements */}
            <ul
              className="grid grid-cols-2 gap-px"
              style={{ backgroundColor: BORDER }}
            >
              {ENGAGEMENTS.map((e) => (
                <EngagementCard key={e.num} {...e} />
              ))}
            </ul>

            {/* Droite — Zone d'intervention */}
            <div style={{ backgroundColor: PAPER }}>
              <ZoneChecker />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
