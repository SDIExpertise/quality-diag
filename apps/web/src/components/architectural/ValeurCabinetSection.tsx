'use client'

import { useState } from 'react'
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

/* ── Données citations dirigeants ───────────────────────────── */
const CITATIONS = [
  {
    id: 'A',
    quote: "Cabinet 100 % indépendant : aucun lien avec une agence ou une entreprise de travaux. Nos diagnostics sont strictement impartiaux.",
    name: 'S. Durand',
    role: 'Co-fondateur',
  },
  {
    id: 'B',
    quote: "Zéro sous-traitance : chaque bien en Seine-et-Marne est contrôlé par nos propres diagnostiqueurs certifiés COFRAC, avec un suivi direct jusqu'au notaire.",
    name: 'M. Leroy',
    role: 'Associé · Responsable technique',
  },
]

/* ── Données équipe ─────────────────────────────────────────── */
const TEAM = [
  { initials: 'SD', name: 'S. Durand',  role: 'Co-fondateur',           tag: 'COFRAC · DPE · AMIANTE · PLOMB' },
  { initials: 'ML', name: 'M. Leroy',   role: 'Responsable technique',  tag: 'COFRAC · GAZ · ÉLEC · TERMITES' },
  { initials: 'AB', name: 'A. Bernard', role: 'Diagnostiqueur senior',  tag: 'COFRAC · DPE · CARREZ · ERP' },
  { initials: 'CV', name: 'C. Vidal',   role: 'Diagnostiqueur',         tag: 'COFRAC · AMIANTE · PLOMB · GAZ' },
]

/* ─────────────────────────── SVG portraits ──────────────────── */

/* Portrait au trait fin (blocs citations, lignes beige sur fond bleu) */
function PortraitLineSvg({ variant = 'A', stroke = PAPER }: { variant?: 'A' | 'B'; stroke?: string }) {
  const sw = 0.75
  return (
    <svg viewBox="0 0 90 112" fill="none" aria-hidden className="w-full h-full">
      {/* Tête */}
      <ellipse cx="45" cy="30" rx="16" ry="19" stroke={stroke} strokeWidth={sw} />
      {/* Cheveux — variante A (trait droit-souple) */}
      {variant === 'A' && (
        <path d="M29 26 Q32 10 45 11 Q58 10 61 26" stroke={stroke} strokeWidth={sw} />
      )}
      {/* Cheveux — variante B (légèrement ondulé) */}
      {variant === 'B' && (
        <path d="M30 28 Q30 10 45 11 Q62 10 61 24" stroke={stroke} strokeWidth={sw} />
      )}
      {/* Yeux — 2 tirets horizontaux */}
      <line x1="36" y1="29" x2="40" y2="29" stroke={stroke} strokeWidth={sw} />
      <line x1="50" y1="29" x2="54" y2="29" stroke={stroke} strokeWidth={sw} />
      {/* Bouche */}
      <path d="M40 38 Q45 41 50 38" stroke={stroke} strokeWidth={sw} />
      {/* Cou */}
      <line x1="40" y1="49" x2="38" y2="60" stroke={stroke} strokeWidth={sw} />
      <line x1="50" y1="49" x2="52" y2="60" stroke={stroke} strokeWidth={sw} />
      {/* Épaules */}
      <path d="M8 100 Q22 68 38 60 L52 60 Q68 68 82 100" stroke={stroke} strokeWidth={sw} />
      {/* Col costume en V */}
      <path d="M38 60 L44 72 L45 70 L46 72 L52 60" stroke={stroke} strokeWidth={sw} />
      {/* Ligne centrale veste */}
      <line x1="45" y1="72" x2="45" y2="100" stroke={stroke} strokeWidth={sw} strokeDasharray="2 2" opacity="0.5" />
      {/* Revers gauche */}
      <path d="M38 60 L30 75 L40 80" stroke={stroke} strokeWidth={sw} opacity="0.6" />
      {/* Revers droit */}
      <path d="M52 60 L60 75 L50 80" stroke={stroke} strokeWidth={sw} opacity="0.6" />
      {/* Poche gauche */}
      {variant === 'A' && (
        <rect x="22" y="84" width="10" height="6" rx="0" stroke={stroke} strokeWidth={sw} opacity="0.4" />
      )}
    </svg>
  )
}

/* Avatar équipe (couleur bleue → greyscale par filtre CSS) */
function TeamAvatarSvg({ initials }: { initials: string }) {
  return (
    <svg viewBox="0 0 100 120" fill="none" aria-hidden className="w-full h-full">
      {/* Fond bleu */}
      <rect width="100" height="120" fill={BLUE} />
      {/* Tête */}
      <ellipse cx="50" cy="38" rx="17" ry="20" stroke={PAPER} strokeWidth="0.8" />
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
      {/* Col */}
      <path d="M42 66 L48 76 L50 74 L52 76 L58 66" stroke={PAPER} strokeWidth="0.8" />
      {/* Initiales en watermark */}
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

/* ─────────────────── Blocs citations dirigeants ─────────────── */
function CitationBlocks() {
  return (
    <div className="mt-10 grid sm:grid-cols-2 gap-px border border-[#1A1A1A] relative bg-[#1A1A1A]">
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

      {CITATIONS.map((c) => (
        <div
          key={c.id}
          className="relative overflow-hidden flex flex-col justify-between p-8 lg:p-10 min-h-[260px]"
          style={{ backgroundColor: BLUE }}
        >
          {/* Bordure rouge verticale accent */}
          <div
            className="absolute left-0 top-0 bottom-0"
            style={{ width: 3, backgroundColor: RED }}
            aria-hidden
          />

          {/* Citation */}
          <div className="pl-6">
            {/* Guillemet décoratif */}
            <span
              className="font-[family-name:var(--font-space-grotesk)] text-5xl font-bold leading-none select-none"
              style={{ color: RED, opacity: 0.6, lineHeight: 1 }}
              aria-hidden
            >
              "
            </span>
            <blockquote
              className="mt-2 font-[family-name:var(--font-space-grotesk)] text-sm lg:text-base leading-relaxed"
              style={{ color: PAPER }}
            >
              {c.quote}
            </blockquote>
          </div>

          {/* Signature + portrait */}
          <div className="pl-6 mt-8 flex items-end justify-between gap-6">
            <div>
              <span
                className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold block"
                style={{ color: PAPER }}
              >
                {c.name}
              </span>
              <span
                className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] mt-0.5 block"
                style={{ color: `rgba(244,243,239,0.55)` }}
              >
                {c.role}
              </span>
              {/* Tiret rouge sous la signature */}
              <div className="mt-2" style={{ width: 24, height: 1, backgroundColor: RED }} aria-hidden />
            </div>

            {/* Portrait au trait fin */}
            <div
              className="shrink-0"
              style={{ width: 72, height: 90, opacity: 0.55 }}
              aria-hidden
            >
              <PortraitLineSvg variant={c.id as 'A' | 'B'} stroke={PAPER} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ──────────────────────── Trombinoscope équipe ──────────────── */
function TeamCard({ member }: { member: typeof TEAM[0] }) {
  const [hovered, setHovered] = useState(false)

  return (
    <li
      className="flex flex-col cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Portrait carré */}
      <div
        className="relative w-full aspect-square overflow-hidden"
        style={{
          filter: hovered ? 'grayscale(0%)' : 'grayscale(100%)',
          transition: 'filter 0.5s ease',
        }}
      >
        <TeamAvatarSvg initials={member.initials} />
      </div>

      {/* Infos sous le portrait */}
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

function TeamSection() {
  return (
    <div className="mt-10 border border-[#1A1A1A] relative">
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
      <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

      <div className="flex flex-col lg:flex-row" style={{ backgroundColor: BORDER }}>
        {/* Gauche — présentation (35 %) */}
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
              Chaque membre de l'équipe est employé directement par Quality'Diag,
              formé en interne et certifié COFRAC. Aucun intermédiaire
              entre votre bien et notre rapport.
            </p>
          </div>
          <div
            className="mt-8 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] flex items-center gap-2"
            style={{ color: '#686C72' }}
          >
            <span className="inline-block w-4" style={{ height: 1, backgroundColor: RED }} aria-hidden />
            Secteur 77 · 296 communes
          </div>
        </div>

        {/* Droite — grille équipe jointive (65 %) */}
        <ul
          className="lg:w-[65%] grid grid-cols-2 sm:grid-cols-4 gap-px"
          style={{ backgroundColor: BORDER }}
        >
          {TEAM.map((m) => (
            <TeamCard key={m.initials} member={m} />
          ))}
        </ul>
      </div>
    </div>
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

        {/* Blocs citations incarnés */}
        <CitationBlocks />

        {/* Trombinoscope compact */}
        <TeamSection />

        {/* CTA */}
        <div className="mt-10 flex flex-wrap gap-3">
          <AnimatedButton href="/le-cabinet" label="Découvrir le cabinet" variant="outline" />
          <AnimatedButton href="/devis" label="Obtenir mon devis" hoverLabel="→ Lancer le simulateur" variant="fill" pixelReveal />
        </div>
      </div>
    </section>
  )
}
