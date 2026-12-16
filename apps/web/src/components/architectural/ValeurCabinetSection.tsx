'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Award, Users, CheckCircle, Clock, Shield, MapPin, ChevronLeft, ChevronRight } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { AnimatedButton } from '@/components/architectural/AnimatedButton'

/* ── Tokens ────────────────────────────────────────────────── */
const INK    = '#1A1A1A'
const PAPER  = '#F4F3EF'
const RED    = '#E63900'
const BLUE   = '#163A6D'
const BORDER = '#1A1A1A'

/* ── Données grille 3×2 ─────────────────────────────────────── */
const CELLS = [
  {
    num: '01', icon: Award, title: 'Expertise',
    desc: 'Diagnostiqueurs formés et certifiés, avec une maîtrise approfondie des réglementations en vigueur.',
    metric: '100 %', metricLabel: 'certifications à jour',
  },
  {
    num: '02', icon: Shield, title: 'Certifications',
    desc: "Certification COFRAC, assurance RC Pro 5 M€, habilitations à jour — rien n'est laissé au hasard.",
    metric: '5 M€', metricLabel: 'garantis',
  },
  {
    num: '03', icon: CheckCircle, title: 'Qualité de service',
    desc: 'Rapports lisibles, structurés et pédagogiques, prêts à être transmis à vos interlocuteurs sans délai.',
    metric: '< 24h', metricLabel: 'délai remise rapport',
  },
  {
    num: '04', icon: MapPin, title: 'Proximité régionale',
    desc: null, metric: '296', metricLabel: 'communes couvertes', zoneChecker: true,
  },
  {
    num: '05', icon: Clock, title: 'Disponibilité',
    desc: 'Prise en charge rapide, planification selon vos délais notariaux ou locatifs, disponible 6 j/7.',
    metric: null, metricLabel: null,
  },
  {
    num: '06', icon: Users, title: 'Accompagnement',
    desc: 'Du devis initial à la remise des rapports, un suivi personnalisé et rigoureux à chaque étape.',
    metric: null, metricLabel: null,
  },
]

/* ── Données équipe ─────────────────────────────────────────── */
const TEAM = [
  { initials: 'SD', name: 'S. Durand',  role: 'Co-fondateur',           tag: 'COFRAC · DPE · AMIANTE · PLOMB',  gender: 'M' },
  { initials: 'ML', name: 'M. Leroy',   role: 'Responsable technique',  tag: 'COFRAC · GAZ · ÉLEC · TERMITES',  gender: 'M' },
  { initials: 'AB', name: 'A. Bernard', role: 'Diagnostiqueur senior',  tag: 'COFRAC · DPE · CARREZ · ERP',     gender: 'F' },
  { initials: 'CV', name: 'C. Vidal',   role: 'Diagnostiqueur',         tag: 'COFRAC · AMIANTE · PLOMB · GAZ',  gender: 'M' },
  { initials: 'EM', name: 'E. Martin',  role: 'Diagnostiqueur',         tag: 'COFRAC · DPE · ÉLEC · CARREZ',    gender: 'F' },
  { initials: 'PB', name: 'P. Benoît',  role: 'Diagnostiqueur',         tag: 'COFRAC · GAZ · PLOMB · ERP',      gender: 'M' },
  { initials: 'JR', name: 'J. Richard', role: 'Diagnostiqueur',         tag: 'COFRAC · AMIANTE · DPE · GAZ',    gender: 'M' },
  { initials: 'TN', name: 'T. Nicolas', role: 'Diagnostiqueur',         tag: 'COFRAC · ÉLEC · TERMITES · ERP',  gender: 'M' },
  { initials: 'FL', name: 'F. Laurent', role: 'Diagnostiqueur junior',  tag: 'COFRAC · DPE · CARREZ · PLOMB',   gender: 'M' },
]

/* ─────────────────────────── SVG portraits ──────────────────── */

/* Avatar équipe — couleur bleue, variant homme / femme */
function TeamAvatarSvg({ initials, gender = 'M' }: { initials: string; gender?: string }) {
  return (
    <svg viewBox="0 0 100 120" fill="none" aria-hidden className="w-full h-full">
      <rect width="100" height="120" fill={BLUE} />
      {/* Tête */}
      <ellipse cx="50" cy="38" rx="17" ry="20" stroke={PAPER} strokeWidth="0.8" />
      {/* Cheveux */}
      {gender === 'F' ? (
        <>
          <path d="M33 34 Q30 16 50 17 Q70 16 67 34" stroke={PAPER} strokeWidth="0.8" />
          <path d="M33 38 Q26 62 29 73" stroke={PAPER} strokeWidth="0.8" />
          <path d="M67 38 Q74 62 71 73" stroke={PAPER} strokeWidth="0.8" />
        </>
      ) : (
        <path d="M33 34 Q33 18 50 19 Q67 18 67 34" stroke={PAPER} strokeWidth="0.8" />
      )}
      {/* Yeux */}
      <line x1="40" y1="36" x2="44" y2="36" stroke={PAPER} strokeWidth="0.8" />
      <line x1="56" y1="36" x2="60" y2="36" stroke={PAPER} strokeWidth="0.8" />
      {/* Bouche */}
      <path d="M44 46 Q50 49 56 46" stroke={PAPER} strokeWidth="0.8" />
      {/* Cou */}
      <line x1="44" y1="58" x2="42" y2="66" stroke={PAPER} strokeWidth="0.8" />
      <line x1="56" y1="58" x2="58" y2="66" stroke={PAPER} strokeWidth="0.8" />
      {/* Épaules */}
      <path d="M4 110 Q18 76 42 66 L58 66 Q72 76 96 110" stroke={PAPER} strokeWidth="0.8" />
      {/* Col — V pour homme, arrondi pour femme */}
      {gender === 'F' ? (
        <path d="M42 66 Q50 74 58 66" stroke={PAPER} strokeWidth="0.8" />
      ) : (
        <path d="M42 66 L48 76 L50 74 L52 76 L58 66" stroke={PAPER} strokeWidth="0.8" />
      )}
      {/* Initiales watermark */}
      <text
        x="50" y="100"
        fontSize="11"
        fontFamily="monospace"
        fill={PAPER}
        opacity="0.18"
        letterSpacing="0.1em"
        textAnchor="middle"
      >{initials}</text>
      {/* Accent rouge bas */}
      <line x1="0" y1="119" x2="100" y2="119" stroke={RED} strokeWidth="1.5" />
    </svg>
  )
}

/* ─────────────────────── SVG département 77 ─────────────────── */
function Dept77Svg({ highlighted }: { highlighted: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[140px]" aria-hidden>
      <path
        d="M 72 12 L 95 8 L 118 14 L 142 10 L 162 28 L 170 52 L 165 76 L 172 96 L 162 122 L 142 148 L 112 162 L 86 165 L 60 158 L 38 142 L 22 120 L 18 94 L 26 68 L 22 44 L 36 24 Z"
        fill="none" stroke={highlighted ? RED : INK} strokeWidth="1.5" strokeLinejoin="round"
        style={{ transition: 'stroke 0.3s' }}
      />
      <path d="M 65 48 Q 90 55 105 72 Q 120 88 108 108 Q 96 128 112 145"
        fill="none" stroke={INK} strokeWidth="0.75" strokeDasharray="3 3" opacity="0.35" />
      <circle cx="105" cy="108" r="3" fill={RED} opacity="0.9" />
      <text x="112" y="112" fontSize="8" fontFamily="monospace" fill={INK} opacity="0.6" letterSpacing="0.05em">MELUN</text>
      <text x="80" y="92" fontSize="28" fontFamily="monospace" fontWeight="bold" fill={INK} opacity="0.06" letterSpacing="-0.04em">77</text>
    </svg>
  )
}

/* ───────────────────── Vérificateur code postal ─────────────── */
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
        <Dept77Svg highlighted={status === 'available'} />
      </div>
      <div className="mt-auto">
        <label htmlFor="cp-check-merged"
          className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.15em] block mb-2"
          style={{ color: textColor }}>
          Vérifier votre commune
        </label>
        <input
          id="cp-check-merged" type="text" inputMode="numeric" maxLength={5}
          placeholder="Code postal" value={code}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full text-sm py-2 px-3 outline-none font-[family-name:var(--font-plex-mono)] placeholder:opacity-30 transition-colors duration-200"
          style={{
            border: `1px solid ${status === 'available' ? RED : status === 'unavailable' ? '#686C72' : textColor === PAPER ? 'rgba(244,243,239,0.4)' : INK}`,
            backgroundColor: 'transparent', color: textColor,
          }}
        />
        <div className="mt-2 flex items-center gap-2 transition-opacity duration-300"
          style={{ opacity: status ? 1 : 0, minHeight: '20px' }} aria-live="polite">
          {status === 'available' && (<>
            <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: RED }} />
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] font-semibold" style={{ color: RED }}>
              Diagnostiqueur disponible
            </span>
          </>)}
          {status === 'unavailable' && (<>
            <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#686C72' }} />
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em]" style={{ color: '#686C72' }}>
              Hors zone · nous contacter
            </span>
          </>)}
        </div>
      </div>
    </div>
  )
}

/* ───────────────────── Cellule grille 3×2 ───────────────────── */
function GridCell({ cell }: { cell: typeof CELLS[0] }) {
  const [hovered, setHovered] = useState(false)
  const Icon = cell.icon
  const textColor = hovered ? PAPER : INK
  const descColor = hovered ? 'rgba(244,243,239,0.65)' : '#686C72'

  if (cell.zoneChecker) {
    return (
      <li className="relative flex flex-col p-6 transition-colors duration-300"
        style={{ backgroundColor: hovered ? BLUE : PAPER }}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <ZoneChecker textColor={textColor} />
      </li>
    )
  }

  return (
    <li className="relative flex flex-col gap-3 p-6 transition-colors duration-300 cursor-default"
      style={{ backgroundColor: hovered ? BLUE : PAPER }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <span className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase tabular-nums" style={{ color: RED }}>
        {cell.num}
      </span>
      <Icon className="h-5 w-5 shrink-0 transition-colors duration-300" style={{ color: hovered ? PAPER : RED }} strokeWidth={1.5} />
      <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-snug transition-colors duration-300" style={{ color: textColor }}>
        {cell.title}
      </h3>
      <p className="text-xs leading-relaxed transition-colors duration-300 flex-1" style={{ color: descColor }}>{cell.desc}</p>
      {cell.metric && (
        <div className="pt-3 transition-all duration-300" style={{
          borderTop: `1px solid ${hovered ? 'rgba(255,255,255,0.12)' : 'transparent'}`,
          opacity: hovered ? 1 : 0, transform: hovered ? 'translateY(0)' : 'translateY(6px)',
        }}>
          <span className="font-[family-name:var(--font-plex-mono)] text-lg font-bold tabular-nums block" style={{ color: RED }}>{cell.metric}</span>
          <span className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.18em] mt-0.5 block" style={{ color: 'rgba(244,243,239,0.5)' }}>{cell.metricLabel}</span>
        </div>
      )}
    </li>
  )
}

/* ──────────────────────── Carte membre équipe ──────────────── */
function TeamCard({ member }: { member: typeof TEAM[0] }) {
  const [hovered, setHovered] = useState(false)

  return (
    <li
      className="flex flex-col cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="relative w-full aspect-square overflow-hidden"
        style={{
          filter: hovered ? 'grayscale(0%)' : 'grayscale(100%)',
          transition: 'filter 0.5s ease',
        }}
      >
        <TeamAvatarSvg initials={member.initials} gender={member.gender} />
      </div>

      <div
        className="p-4 flex flex-col gap-1 transition-colors duration-300"
        style={{ backgroundColor: hovered ? BLUE : PAPER }}
      >
        <span
          className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold leading-tight transition-colors duration-300"
          style={{ color: hovered ? PAPER : INK }}
        >
          {member.name}
        </span>
        <span
          className="font-[family-name:var(--font-space-grotesk)] text-xs leading-tight transition-colors duration-300"
          style={{ color: hovered ? 'rgba(244,243,239,0.7)' : '#686C72' }}
        >
          {member.role}
        </span>
        <span
          className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.14em] mt-1 leading-snug transition-colors duration-300"
          style={{ color: hovered ? RED : BLUE }}
        >
          {member.tag}
        </span>
      </div>
    </li>
  )
}

/* ──────────────────────── Trombinoscope carrousel ──────────── */
export function TeamSection() {
  const [page, setPage] = useState(0)
  const pageCount = Math.ceil(TEAM.length / 4)
  const slice = TEAM.slice(page * 4, page * 4 + 4)
  const visible = slice.length === 4 ? slice : [...slice, ...TEAM.slice(0, 4 - slice.length)]

  return (
    <section className="border-t border-[var(--color-border)]" style={{ backgroundColor: PAPER }}>
      <div className="qd-container py-24 lg:py-32">
        <div className="relative border border-[#1A1A1A]">
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

          <div className="flex flex-col lg:flex-row" style={{ backgroundColor: BORDER }}>
            {/* Gauche — présentation + CTA + pagination */}
            <div
              className="lg:w-[35%] flex flex-col justify-between p-8 lg:p-10 border-b lg:border-b-0 lg:border-r"
              style={{ borderColor: BORDER, backgroundColor: PAPER }}
            >
              <div>
                <span
                  className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: RED }}
                >
                  L'équipe
                </span>
                <h3
                  className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold leading-snug"
                  style={{ color: INK }}
                >
                  Des diagnostiqueurs<br />certifiés, pas des sous-traitants.
                </h3>
                <p className="mt-4 text-xs leading-relaxed" style={{ color: '#686C72' }}>
                  Chaque membre de l&rsquo;équipe est employé directement par Quality&rsquo;Diag,
                  formé en interne et certifié COFRAC. Aucun intermédiaire
                  entre votre bien et notre rapport.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between">
                {/* CTA */}
                <Link
                  href="/le-cabinet"
                  className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] flex items-center gap-2 transition-opacity hover:opacity-70"
                  style={{ color: RED }}
                >
                  <span className="inline-block w-4 shrink-0" style={{ height: 1, backgroundColor: RED }} aria-hidden />
                  Découvrir l&rsquo;équipe
                </Link>

                {/* Pagination */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    aria-label="Membres précédents"
                    className="flex items-center justify-center p-1 transition-opacity"
                    style={{
                      opacity: page === 0 ? 0.2 : 0.65,
                      background: 'none', border: 'none',
                      cursor: page === 0 ? 'default' : 'pointer',
                    }}
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <span
                    className="font-[family-name:var(--font-plex-mono)] text-[9px] tabular-nums"
                    style={{ color: '#686C72' }}
                  >
                    {page + 1}/{pageCount}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
                    disabled={page === pageCount - 1}
                    aria-label="Membres suivants"
                    className="flex items-center justify-center p-1 transition-opacity"
                    style={{
                      opacity: page === pageCount - 1 ? 0.2 : 0.65,
                      background: 'none', border: 'none',
                      cursor: page === pageCount - 1 ? 'default' : 'pointer',
                    }}
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>

            {/* Droite — grille carrousel 4 membres (65 %) */}
            <ul
              className="lg:w-[65%] grid grid-cols-2 sm:grid-cols-4 gap-px"
              style={{ backgroundColor: BORDER }}
            >
              {visible.map((m, i) => (
                <TeamCard key={`${page}-${i}`} member={m} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────── Section principale ─────────────────────── */
export function ValeurCabinetSection() {
  return (
    <section className="border-y" style={{ borderColor: BORDER, backgroundColor: PAPER }}>
      <div className="qd-container py-16 lg:py-20">
        {/* En-tête */}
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

        {/* Grille 3×2 avec zone checker */}
        <div className="relative border" style={{ borderColor: BORDER }}>
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px" style={{ backgroundColor: BORDER }}>
            {CELLS.map((cell) => (
              <GridCell key={cell.num} cell={cell} />
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="mt-10 flex flex-wrap gap-3">
          <AnimatedButton href="/le-cabinet" label="Découvrir le cabinet" variant="outline" />
          <AnimatedButton href="/devis" label="Obtenir mon devis" hoverLabel="→ Lancer le simulateur" variant="fill" pixelReveal />
        </div>
      </div>
    </section>
  )
}
