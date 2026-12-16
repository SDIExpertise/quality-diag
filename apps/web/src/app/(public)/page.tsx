import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowUpRight,
} from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { HomeFaq } from '@/components/sections/HomeFaq'
import { HeroScrollPortal } from '@/components/architectural/HeroScrollPortal'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { ChateauSection } from '@/components/architectural/ChateauSection'
import { DiagnosticsOrbitSection } from '@/components/architectural/DiagnosticsOrbitSection'
import { MethodeRailSection } from '@/components/architectural/MethodeRailSection'
import { ValeurCabinetSection, TeamSection } from '@/components/architectural/ValeurCabinetSection'
import { JsonLd, organization, webSite } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: "Quality'Diag — Cabinet de diagnostic immobilier en Seine-et-Marne",
  description:
    "Quality'Diag réalise vos diagnostics immobiliers obligatoires en Seine-et-Marne : DPE, amiante, plomb, termites, gaz, électricité, audit énergétique. Certifiés, réactifs, disponibles sous 24–48 h.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Quality'Diag — Diagnostic immobilier en Seine-et-Marne",
    description: "DPE, amiante, plomb, termites, gaz, électricité, audit énergétique. Diagnostiqueurs certifiés, intervention sous 24–48 h en Seine-et-Marne.",
    url: '/',
    type: 'website',
  },
}

/* ─────────────────────────────── Data ─────────────────────────────── */






const avisClients = [
  {
    note: 5,
    commentaire: "Intervention rapide et sérieuse pour notre vente. Le rapport DPE était clair et prêt pour le notaire en moins de 48 h. Je recommande.",
    prenom: "Marie-Christine",
    ville: "Bussy-Saint-Georges",
    date: "oct. 2026",
    source: "Google",
  },
  {
    note: 5,
    commentaire: "Professionnel, ponctuel et pédagogue. Il a pris le temps d'expliquer les résultats du diagnostic amiante. Dossier complet et bien présenté.",
    prenom: "Laurent",
    ville: "Chessy",
    date: "sep. 2026",
    source: "Google",
  },
  {
    note: 5,
    commentaire: "Cabinet très réactif. J'avais un délai serré pour la signature chez le notaire, ils ont réussi à intervenir sous 24 h. Merci pour le professionnalisme.",
    prenom: "Sophie",
    ville: "Serris",
    date: "août 2026",
    source: "Google",
  },
]

/* ─────────────────────────────── Page ─────────────────────────────── */

export default function HomePage() {
  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={organization()} />
      <JsonLd data={webSite()} />
      <HeroScrollPortal />
      <ChateauSection />
      <ValeurCabinetSection />
      <Expertises />
      <MethodeRailSection />
      <AvisClients />
      <TeamSection />
      <HomeFaq />
    </div>
  )
}

/* ────────────────────── 01 — Hero (see HeroScrollPortal) ────────────────────── */

/* ────────────────────── 01b — Château section (see ChateauSection.tsx) ── */

/* ────────────────────── 02 — Réassurance → voir EngagementsSection.tsx ── */

/* ────────────────────── 03 — Nos diagnostics ────────────────────── */

function Expertises() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="004">Nos diagnostics</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Dix diagnostics<br />
              <em>réglementaires.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              De la performance énergétique au repérage des matériaux à risque, Quality&rsquo;Diag
              couvre l'ensemble des diagnostics applicables à votre bien.
            </p>
            <Link
              href="/diagnostics"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
            >
              Voir tout le catalogue
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <DiagnosticsOrbitSection />
      </div>
    </section>
  )
}




/* ────────────────────── 09 — Avis clients ────────────────────── */

function AvisClients() {
  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="009">Avis clients</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              La confiance de<br />
              <em>nos clients.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <div className="flex items-center gap-5">
              <div>
                <span className="font-[family-name:var(--font-space-grotesk)] text-5xl font-bold text-[var(--color-brand-blue)] leading-none">
                  5,0
                </span>
                <div className="flex gap-0.5 mt-2" aria-label="5 étoiles sur 5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className="text-[var(--color-brand-red)] text-base leading-none" aria-hidden>★</span>
                  ))}
                </div>
              </div>
              <div className="border-l border-[var(--color-border)] pl-5">
                <p className="text-sm text-[var(--color-ink-muted)] leading-snug">
                  <span className="font-medium text-[var(--color-ink)]">Google My Business</span><br />
                  Avis vérifiés
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Grille architecturale 3 colonnes jointives */}
        <div className="relative border border-[#1A1A1A]">
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ top: -5, right: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, left: -5 }} aria-hidden />
          <span className="qd-tick-plus qd-tick-plus--sm absolute" style={{ bottom: -5, right: -5 }} aria-hidden />

          <div className="grid lg:grid-cols-3 gap-px bg-[#1A1A1A]">
            {avisClients.map((avis, i) => (
              <div key={i} className="bg-[var(--color-paper)] p-8 flex flex-col gap-5">
                <div className="flex gap-0.5" aria-label={`${avis.note} étoiles`}>
                  {[1, 2, 3, 4, 5].map((j) => (
                    <span
                      key={j}
                      className={j <= avis.note ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-border)]'}
                      aria-hidden
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-ink)] flex-1">
                  «&nbsp;{avis.commentaire}&nbsp;»
                </p>
                <div className="border-t border-[#1A1A1A] pt-4 flex items-end justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[#1A1A1A]">
                        {avis.prenom}
                      </span>
                      <Image src="/images/icon-verified.svg" alt="Avis vérifié" width={14} height={14} className="object-contain" />
                    </div>
                    <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      {avis.ville} · {avis.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Image src="/images/logo-google.png" alt="Google" width={16} height={16} className="object-contain" />
                    <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                      {avis.source}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}



