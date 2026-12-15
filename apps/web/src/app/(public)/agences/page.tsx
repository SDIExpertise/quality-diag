import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { agences } from '@/data/agences'
import { SectionLabel } from '@/components/architectural/SectionLabel'

export const metadata: Metadata = {
  title: "Nos agences — Zones d'intervention",
  description: "Les implantations Quality'Diag et leurs zones d'intervention.",
}

export default function AgencesPage() {
  return (
    <div className="bg-[var(--color-paper)]">
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Nos agences</span>
          </nav>

          <SectionLabel number="AGC" className="mt-10">Implantations</SectionLabel>
          <h1 className="qd-editorial-title mt-8">
            Nos agences
            <br />
            <span className="italic font-light">locales.</span>
          </h1>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-16">
          <div className="grid lg:grid-cols-2 gap-6">
            {agences.map((a) => (
              <Link
                key={a.slug}
                href={`/agences/${a.slug}`}
                className="group block rounded-md border border-[var(--color-border)] p-8 hover:border-[var(--color-brand-blue)] transition-colors"
              >
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <span className="qd-tech-label text-[var(--color-brand-red)]">Agence · {a.num}</span>
                    <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                      {a.nom}
                    </h2>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[var(--color-ink-muted)] group-hover:text-[var(--color-brand-red)]" />
                </div>
                <p className="mt-4 text-sm text-[var(--color-ink-muted)]">
                  {a.adresse}, {a.codePostal} {a.ville}
                </p>
                <p className="mt-2 text-sm text-[var(--color-ink-muted)]">Zone : {a.zone}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
