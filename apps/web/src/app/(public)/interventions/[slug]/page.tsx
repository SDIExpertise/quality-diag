import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, ChevronRight, Phone } from 'lucide-react'
import { fetchIntervention, fetchInterventions, fetchDiagnostics } from '@/lib/api/content'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { BuildingIllustration } from '@/components/architectural/BuildingIllustration'
import { JsonLd, breadcrumb } from '@/lib/jsonld'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'

function interventionServiceJsonLd(slug: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    provider: {
      '@type': 'LocalBusiness',
      name: "Quality'Diag",
      url: 'https://www.qualitydiag.fr',
    },
    areaServed: { '@type': 'State', name: 'Seine-et-Marne' },
    url: `${SITE}/interventions/${slug}`,
  }
}

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slugs = await fetchInterventions()
  return slugs.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const it = await fetchIntervention(slug)
  if (!it) return { title: 'Intervention' }
  return {
    title: it.seoTitle ?? `${it.name} — ${it.subTitle ?? 'Diagnostic immobilier'}`,
    description: it.seoDescription ?? it.intro ?? undefined,
  }
}

export default async function InterventionPage({ params }: Props) {
  const { slug } = await params
  const [it, allInterventions, allDiagnostics] = await Promise.all([
    fetchIntervention(slug),
    fetchInterventions(),
    fetchDiagnostics(),
  ])
  if (!it) notFound()

  const diagsApplicables = it.diagnosticSlugs
    .map((s) => allDiagnostics.find((d) => d.slug === s))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))

  const otherInterventions = allInterventions.filter((i) => i.slug !== it.slug)

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={interventionServiceJsonLd(it.slug, it.name, it.intro ?? it.subTitle ?? it.name)} />
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Nos interventions', url: '/interventions' },
          { name: it.name, url: `/interventions/${it.slug}` },
        ])}
      />
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20 lg:pb-24">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/interventions" className="hover:text-[var(--color-brand-blue)]">
              Nos interventions
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">{it.name}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 lg:mt-14 items-center">
            <div className="lg:col-span-7">
              <SectionLabel number={it.num}>{it.name}</SectionLabel>
              <h1 className="qd-editorial-title mt-8">{it.title}</h1>
              <p className="qd-editorial-lead mt-8">{it.subTitle}</p>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  href={`/devis?intervention=${it.slug}`}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Démarrer mon devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:0160434829"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <BuildingIllustration className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Intro + étapes */}
      <section className="qd-bg-paper">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-7 space-y-16">
              <div>
                <SectionLabel number="01">Présentation</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  En quoi consiste ce parcours ?
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-[var(--color-ink)] max-w-2xl">{it.intro}</p>
              </div>

              {it.etapes.length > 0 && (
                <div>
                  <SectionLabel number="02">Déroulement</SectionLabel>
                  <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                    Les étapes du parcours.
                  </h2>
                  <ol className="mt-8 grid sm:grid-cols-2 gap-6">
                    {it.etapes.map((step) => (
                      <li key={step.num} className="border-l-2 border-[var(--color-brand-blue)] pl-5 py-1">
                        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                          Étape {step.num}
                        </span>
                        <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                          {step.titre}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">{step.desc}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {diagsApplicables.length > 0 && (
                <div>
                  <SectionLabel number="03">Diagnostics applicables</SectionLabel>
                  <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                    Les expertises susceptibles d&apos;être réalisées.
                  </h2>
                  <ul className="mt-8 border-t border-[var(--color-border)]">
                    {diagsApplicables.map((d, i) => (
                      <li key={d.slug} className="border-b border-[var(--color-border)]">
                        <Link
                          href={`/diagnostics/${d.slug}`}
                          className="group grid grid-cols-12 items-center gap-4 py-5 transition-colors hover:bg-[var(--color-stone)]/50"
                        >
                          <span className="col-span-2 sm:col-span-1 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="col-span-10 sm:col-span-3 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)] group-hover:translate-x-1 transition-transform">
                            {d.name}
                          </span>
                          <span className="col-span-12 sm:col-span-7 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                            {d.shortDescription}
                          </span>
                          <span className="hidden sm:flex sm:col-span-1 justify-end">
                            <ArrowUpRight className="h-4 w-4 text-[var(--color-ink-muted)] group-hover:text-[var(--color-brand-red)]" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-[var(--color-ink-muted)] max-w-xl">
                    Cette liste est indicative. La composition exacte du dossier dépend de la nature, de l&apos;ancienneté
                    et de la localisation du bien, et est validée lors de la qualification de la demande.
                  </p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 self-start">
              {it.documents.length > 0 && (
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                  <SectionLabel number="A">Documents à préparer</SectionLabel>
                  <ul className="mt-5 space-y-3">
                    {it.documents.map((doc, i) => (
                      <li key={doc} className="flex items-start gap-3 text-sm">
                        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums pt-0.5">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[var(--color-ink)]">{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {it.bonASavoir && (
                <div className="rounded-md border border-[var(--color-sdi-purple)]/40 bg-[var(--color-sdi-purple-soft)] p-6">
                  <SectionLabel number="B">Bon à savoir</SectionLabel>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink)]">{it.bonASavoir}</p>
                </div>
              )}

              <div className="rounded-md bg-[var(--color-brand-blue)] text-[var(--color-paper)] p-6">
                <SectionLabel number="C" variant="paper">
                  Devis
                </SectionLabel>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-white">
                  Démarrer mon dossier.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[rgba(243,241,236,0.78)]">
                  Qualifiez votre projet en quelques minutes et recevez une proposition adaptée.
                </p>
                <Link
                  href={`/devis?intervention=${it.slug}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-md bg-[var(--color-brand-red)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Lancer le simulateur
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Autres parcours */}
      {otherInterventions.length > 0 && (
        <section className="qd-bg-paper border-t border-[var(--color-border)]">
          <div className="qd-container py-20">
            <SectionLabel number="04">Autres parcours</SectionLabel>
            <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
              Explorer les autres interventions.
            </h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherInterventions.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/interventions/${r.slug}`}
                    className="group block rounded-md border border-[var(--color-border)] p-6 h-full hover:border-[var(--color-brand-blue)]"
                  >
                    <span className="qd-tech-label text-[var(--color-brand-red)]">{r.num}</span>
                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)]">
                      {r.name}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--color-ink-muted)]">{r.subTitle}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-2 transition-all">
                      Voir le parcours
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}
