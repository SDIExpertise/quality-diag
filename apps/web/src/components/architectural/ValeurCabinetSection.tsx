'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatedButton } from '@/components/architectural/AnimatedButton'

/* ── Tokens ────────────────────────────────────────────────── */
const INK    = '#1A1A1A'
const PAPER  = '#F4F3EF'
const RED    = '#E63900'
const BLUE   = '#173B68'
const BORDER = '#1A1A1A'

/* ─────────────────────────── SVG portraits ──────────────────── */
function TeamAvatarSvg({ initials, gender = 'M' }: { initials: string; gender?: string }) {
  return (
    <svg viewBox="0 0 100 120" fill="none" aria-hidden className="w-full h-full">
      <rect width="100" height="120" fill={BLUE} />
      <ellipse cx="50" cy="38" rx="17" ry="20" stroke={PAPER} strokeWidth="0.8" />
      {gender === 'F' ? (
        <>
          <path d="M33 34 Q30 16 50 17 Q70 16 67 34" stroke={PAPER} strokeWidth="0.8" />
          <path d="M33 38 Q26 62 29 73" stroke={PAPER} strokeWidth="0.8" />
          <path d="M67 38 Q74 62 71 73" stroke={PAPER} strokeWidth="0.8" />
        </>
      ) : (
        <path d="M33 34 Q33 18 50 19 Q67 18 67 34" stroke={PAPER} strokeWidth="0.8" />
      )}
      <line x1="40" y1="36" x2="44" y2="36" stroke={PAPER} strokeWidth="0.8" />
      <line x1="56" y1="36" x2="60" y2="36" stroke={PAPER} strokeWidth="0.8" />
      <path d="M44 46 Q50 49 56 46" stroke={PAPER} strokeWidth="0.8" />
      <line x1="44" y1="58" x2="42" y2="66" stroke={PAPER} strokeWidth="0.8" />
      <line x1="56" y1="58" x2="58" y2="66" stroke={PAPER} strokeWidth="0.8" />
      <path d="M4 110 Q18 76 42 66 L58 66 Q72 76 96 110" stroke={PAPER} strokeWidth="0.8" />
      {gender === 'F' ? (
        <path d="M42 66 Q50 74 58 66" stroke={PAPER} strokeWidth="0.8" />
      ) : (
        <path d="M42 66 L48 76 L50 74 L52 76 L58 66" stroke={PAPER} strokeWidth="0.8" />
      )}
      <text
        x="50" y="100"
        fontSize="11"
        fontFamily="monospace"
        fill={PAPER}
        opacity="0.18"
        letterSpacing="0.1em"
        textAnchor="middle"
      >{initials}</text>
      <line x1="0" y1="119" x2="100" y2="119" stroke={RED} strokeWidth="1.5" />
    </svg>
  )
}

/* ── Équipe ─────────────────────────────────────────────────── */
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

/* ── SVG cible/visée ─────────────────────────────────────────── */
function Reticle({ color = RED }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="6"   stroke={color} strokeWidth="0.8" />
      <circle cx="9" cy="9" r="2"   stroke={color} strokeWidth="0.8" />
      <line x1="9" y1="1"    x2="9" y2="3.5"  stroke={color} strokeWidth="0.8" />
      <line x1="9" y1="14.5" x2="9" y2="17"   stroke={color} strokeWidth="0.8" />
      <line x1="1"   y1="9"  x2="3.5"  y2="9" stroke={color} strokeWidth="0.8" />
      <line x1="14.5" y1="9" x2="17"   y2="9" stroke={color} strokeWidth="0.8" />
    </svg>
  )
}

/* ── Données piliers ─────────────────────────────────────────── */
const PILLARS = [
  {
    num: '01',
    eyebrow: 'EXPERTISE & GARANTIES',
    title: 'Expertise & Garanties',
    sub: 'Diagnostiqueurs certifiés COFRAC, assurance RC Pro 5 M€.',
    bullets: [
      'Certifications COFRAC à jour sur l’ensemble des diagnostics réglementaires',
      'Assurance RC Professionnelle couvrant jusqu’à 5 000 000 € par dossier',
      'Équipements de pointe et formation technique continue de nos techniciens',
    ],
    badge: 'CERTIFIÉ COFRAC / RC PRO : 5 000 000 € • GARANTIE TOTALE',
    dark: false,
  },
  {
    num: '02',
    eyebrow: 'INDÉPENDANCE ABSOLUE',
    title: 'Indépendance Absolue',
    sub: '100 % neutre et impartial, sans aucun conflit d’intérêt.',
    bullets: [
      'Aucun accord commercial ni commission avec agences ou entreprises de travaux',
      'Neutralité légale garantie : notre unique engagement est la conformité de votre DDT',
      'Rapports certifiés impartiaux, immédiatement recevables par tous les notaires',
    ],
    badge: '100% INDÉPENDANT / SANS CONFLIT D’INTÉRÊT • NEUTRALITÉ',
    dark: false,
  },
  {
    num: '03',
    eyebrow: 'RÉACTIVITÉ & RAPPORT SOUS 24H',
    title: 'Réactivité & Rapport sous 24h',
    sub: 'Intervention rapide, dossiers clairs et immédiatement exploitables.',
    bullets: [
      'Remise du dossier DDT complet sous 24h après le passage sur site',
      'Rapports pédagogiques et structurés, faciles à lire et à transmettre',
      'Interlocuteur technique dédié et unique du devis à la signature',
    ],
    badge: 'RAPPORT : < 24H • DISPONIBLE 6J/7',
    dark: true,
  },
]

/* ── Colonne pilier ──────────────────────────────────────────── */
function PillarColumn({ p }: { p: typeof PILLARS[0] }) {
  const bg         = p.dark ? BLUE  : PAPER
  const text       = p.dark ? PAPER : INK
  const muted      = p.dark ? 'rgba(244,243,239,0.65)' : '#686C72'
  const plus       = p.dark ? 'rgba(244,243,239,0.7)'  : RED
  const eyeNum     = p.dark ? 'rgba(244,243,239,0.7)'  : RED
  const reticleClr = p.dark ? PAPER : RED
  const badgeBdr   = p.dark ? PAPER : INK

  return (
    <div className="flex flex-col justify-between p-8" style={{ backgroundColor: bg, color: text }}>

      {/* Bloc supérieur */}
      <div className="flex flex-col gap-5">

        {/* Eyebrow monospace */}
        <div className="flex items-center gap-2">
          <span
            className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase"
            style={{ color: eyeNum }}
          >
            {p.num}&nbsp;/
          </span>
          <span
            className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase"
            style={{ color: muted }}
          >
            {p.eyebrow}
          </span>
        </div>

        {/* Grand numéro décoratif + cible */}
        <div className="flex items-end gap-3">
          <span
            className="font-[family-name:var(--font-space-grotesk)] font-bold leading-none tabular-nums select-none"
            style={{ fontSize: 'clamp(4rem, 8vw, 6rem)', color: RED }}
          >
            {p.num}
          </span>
          <span className="mb-2 opacity-50">
            <Reticle color={reticleClr} />
          </span>
        </div>

        {/* Titre colonne */}
        <h3
          className="font-[family-name:var(--font-space-grotesk)] font-bold leading-snug"
          style={{ fontSize: '1.5rem', color: text }}
        >
          {p.title}
        </h3>

        {/* Sous-titre */}
        <p className="text-sm leading-relaxed" style={{ color: muted }}>
          {p.sub}
        </p>

        {/* Liste + */}
        <ul className="flex flex-col gap-3 mt-1">
          {p.bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-sm leading-snug">
              <span
                className="shrink-0 font-bold text-base leading-tight mt-px"
                style={{ color: plus }}
                aria-hidden
              >+</span>
              <span style={{ color: muted }}>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Badge bas */}
      <div
        className="mt-8 px-4 py-3 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] leading-relaxed"
        style={{ border: `1px solid ${badgeBdr}`, borderRadius: 0, color: text }}
      >
        {p.badge}
      </div>
    </div>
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
            <div
              className="lg:w-[35%] flex flex-col justify-between p-8 lg:p-10 border-b lg:border-b-0 lg:border-r"
              style={{ borderColor: BORDER, backgroundColor: PAPER }}
            >
              <div>
                <span
                  className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: RED }}
                >
                  L&rsquo;équipe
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
                <a
                  href="/le-cabinet"
                  className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] flex items-center gap-2 transition-opacity hover:opacity-70"
                  style={{ color: RED }}
                >
                  <span className="inline-block w-4 shrink-0" style={{ height: 1, backgroundColor: RED }} aria-hidden />
                  Découvrir l&rsquo;équipe
                </a>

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

/* ─────────────────── Section 003 — La valeur d'un cabinet ──── */
export function ValeurCabinetSection() {
  return (
    <section style={{ borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, backgroundColor: PAPER }}>
      <div className="qd-container py-16 lg:py-20">

        {/* En-tête */}
        <div className="mb-12">

          {/* Micro-index */}
          <div className="flex items-center gap-3 mb-8">
            <span
              className="inline-block h-px w-8 shrink-0"
              style={{ backgroundColor: INK, opacity: 0.3 }}
              aria-hidden
            />
            <span
              className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase"
              style={{ color: RED }}
            >
              003
            </span>
            <span
              className="font-[family-name:var(--font-plex-mono)] text-[11px] tracking-[0.2em] uppercase"
              style={{ color: '#686C72' }}
            >
              Pourquoi Quality&rsquo;Diag&nbsp;?
            </span>
          </div>

          {/* Titre + chapô */}
          <div className="grid lg:grid-cols-2 gap-10 items-end">
            <h2
              className="font-[family-name:var(--font-space-grotesk)] font-bold uppercase leading-[1.1] tracking-tight"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)', color: INK }}
            >
              La valeur d&rsquo;un cabinet<br />
              <em>qui s&rsquo;engage.</em>
            </h2>
            <p className="text-base leading-relaxed" style={{ color: '#686C72' }}>
              Choisir Quality&rsquo;Diag, c&rsquo;est choisir un prestataire certifié, indépendant
              et réactif, qui met la rigueur technique au service de votre projet immobilier.
            </p>
          </div>
        </div>

        {/* Grille 3 colonnes jointives */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1A1A1A]"
          style={{ border: `1px solid ${BORDER}`, borderRadius: 0 }}
        >
          {PILLARS.map((p) => (
            <PillarColumn key={p.num} p={p} />
          ))}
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
