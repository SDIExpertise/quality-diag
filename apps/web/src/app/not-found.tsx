import Link from 'next/link'
import { Phone } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { CornerMarkers } from '@/components/architectural/CornerMarkers'

export default function NotFound() {
  return (
    <section className="qd-bg-paper relative overflow-hidden">
      <div className="qd-grid-plus absolute inset-0 opacity-70 pointer-events-none" aria-hidden />

      <div className="qd-container relative py-24 lg:py-32">
        <CornerMarkers size="lg" className="mx-auto max-w-4xl px-4 lg:px-10 py-16 lg:py-24 text-center">
          <SectionLabel number="404" className="!justify-center">
            Page introuvable
          </SectionLabel>

          <UppercaseDisplay as="h1" scale="xxl" className="mt-10">
            Hors <em>plan.</em>
          </UppercaseDisplay>

          {/* Coordonnées perdues — clin d'œil technique */}
          <div className="mt-10 flex justify-center">
            <div className="qd-coord-readout !static inline-block">
              <div>X:---PX</div>
              <div>Y:---PX</div>
              <div className="mt-1 opacity-70">COORDONNÉES PERDUES</div>
            </div>
          </div>

          <p className="qd-editorial-lead mt-10 mx-auto">
            La page recherchée n&rsquo;existe pas ou a été déplacée. Revenez à l&rsquo;accueil pour retrouver vos repères,
            ou consultez l&rsquo;ensemble de nos expertises.
          </p>

          <div className="mt-12 flex flex-wrap justify-center items-stretch gap-3">
            <Link
              href="/"
              className="qd-nav-item inline-flex items-stretch bg-[var(--color-brand-red)] text-white hover:bg-[var(--color-brand-red-hover)] transition-colors"
            >
              <span className="px-5 py-4">Retour à l&rsquo;accueil</span>
              <span className="px-4 py-4 border-l border-white/30 flex items-center">→</span>
            </Link>
            <Link href="/diagnostics" className="qd-outline-cta">
              <span className="qd-outline-cta-label">Nos expertises</span>
              <span className="qd-outline-cta-arrow">→</span>
            </Link>
            <a
              href="tel:0160434829"
              className="qd-nav-item inline-flex items-center gap-2 border border-[var(--color-border)] px-5 py-4 text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--color-brand-red)]" aria-hidden />
              01 60 43 48 29
            </a>
          </div>
        </CornerMarkers>
      </div>
    </section>
  )
}
