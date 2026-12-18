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
import { fetchFaqs, fetchReviews, type ReviewEntry } from '@/lib/api/content'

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



/* ─────────────────────────────── Page ─────────────────────────────── */

export default async function HomePage() {
  const [faqs, reviews] = await Promise.all([
    fetchFaqs('homepage'),
    fetchReviews(),
  ])

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={organization()} />
      <JsonLd data={webSite()} />
      <HeroScrollPortal />
      <ChateauSection />
      <ValeurCabinetSection />
      <Expertises />
      <MethodeRailSection />
      <AvisClients reviews={reviews} />
      <TeamSection />
      <HomeFaq faqs={faqs} />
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

function AvisClients({ reviews }: { reviews: ReviewEntry[] }) {
  if (reviews.length === 0) return null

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
            {reviews.map((r) => (
              <div key={r.id} className="bg-[var(--color-paper)] p-8 flex flex-col gap-5">
                <div className="flex gap-0.5" aria-label={`${r.rating} étoiles`}>
                  {[1, 2, 3, 4, 5].map((j) => (
                    <span
                      key={j}
                      className={j <= r.rating ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-border)]'}
                      aria-hidden
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-ink)] flex-1">
                  «&nbsp;{r.comment}&nbsp;»
                </p>
                <div className="border-t border-[#1A1A1A] pt-4 flex items-end justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[#1A1A1A]">
                        {r.authorName}
                      </span>
                      <Image src="/images/icon-verified.svg" alt="Avis vérifié" width={14} height={14} className="object-contain" />
                    </div>
                    <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      {r.city ?? ''}{r.city && r.reviewDate ? ' · ' : ''}{r.reviewDate ?? ''}
                    </span>
                  </div>
                  {r.source && (
                    <div className="flex items-center gap-1.5">
                      <Image src="/images/logo-google.png" alt="Google" width={16} height={16} className="object-contain" />
                      <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                        {r.source}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}



