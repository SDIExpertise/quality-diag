import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { fetchInterventions } from '@/lib/api/content'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { JsonLd, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: 'Nos interventions — Vente, location, travaux, professionnels',
  description:
    "Quality'Diag accompagne vos projets de vente, location, travaux et vos partenariats professionnels. Découvrez nos interventions.",
}

export default async function InterventionsPage() {
  const interventions = await fetchInterventions()

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: 'Nos interventions', url: '/interventions' }])} />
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
            <span className="text-[var(--color-brand-blue)]">Nos interventions</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 items-end">
            <div className="lg:col-span-8">
              <SectionLabel number="004">Nos interventions</SectionLabel>
              <h1 className="qd-editorial-title mt-8">
                À chaque projet,
                <br />
                <span className="italic font-light">son diagnostic.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
                Vente, location, travaux, professionnels : nous construisons des parcours techniques sur mesure,
                adaptés à la nature de votre bien et à vos échéances.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-6">
            {interventions.map((it) => (
              <Link
                key={it.slug}
                href={`/interventions/${it.slug}`}
                className="group relative flex flex-col justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10 min-h-[260px] transition-all hover:border-[var(--color-brand-blue)] hover:shadow-[0_20px_40px_-20px_rgba(36,73,106,0.15)]"
              >
                <div>
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                    {it.num}
                  </span>
                  <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-medium text-[var(--color-brand-blue)]">
                    {it.title.replace(/\.$/, '')}
                  </h2>
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)]">{it.subTitle}</p>
                  <p className="mt-6 text-[15px] leading-relaxed text-[var(--color-ink)] max-w-lg">{it.intro}</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] group-hover:gap-3 transition-all">
                  Voir le parcours
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
