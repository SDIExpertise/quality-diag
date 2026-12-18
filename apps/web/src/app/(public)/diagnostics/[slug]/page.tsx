import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ChevronRight, ArrowUpRight, ArrowRight, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import { fetchDiagnostic, fetchDiagnostics } from '@/lib/api/content'
import { DiagnosticFaq } from '@/components/DiagnosticFaq'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { BuildingIllustration } from '@/components/architectural/BuildingIllustration'
import { UnitPriceSimulator } from '@/components/UnitPriceSimulator'
import { JsonLd, breadcrumb, faqPage } from '@/lib/jsonld'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const diagnostics = await fetchDiagnostics()
  return diagnostics.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const diag = await fetchDiagnostic(slug)
  if (!diag) return { title: 'Diagnostic immobilier' }
  return {
    title: diag.seoTitle ?? `${diag.name} — Diagnostic immobilier`,
    description: diag.seoDescription ?? diag.shortDescription,
  }
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'

function diagnosticServiceJsonLd(slug: string, name: string, description: string) {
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
    url: `${SITE}/diagnostics/${slug}`,
  }
}

const categoryLabels: Record<string, string> = {
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Performance énergétique',
  technique: 'Technique',
}

const deroulement = [
  { num: '01', title: 'Prise de rendez-vous', text: "Nous qualifions votre bien et convenons d'un créneau d'intervention adapté à vos échéances." },
  { num: '02', title: 'Intervention sur site', text: "Un diagnostiqueur certifié se déplace, inspecte les éléments concernés et relève les constats réglementaires." },
  { num: '03', title: 'Analyse', text: "Les données sont consolidées, annotées et croisées avec les textes applicables au moment de l'intervention." },
  { num: '04', title: 'Remise du rapport', text: "Vous recevez un document lisible, structuré et prêt à être transmis à vos interlocuteurs." },
]

export default async function DiagnosticPage({ params }: Props) {
  const { slug } = await params
  const [diag, allDiags] = await Promise.all([fetchDiagnostic(slug), fetchDiagnostics()])
  if (!diag) notFound()

  const related = allDiags.filter((d) => d.slug !== diag.slug).slice(0, 4)

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Expertises', url: '/diagnostics' },
          { name: diag.name, url: `/diagnostics/${diag.slug}` },
        ])}
      />
      <JsonLd data={diagnosticServiceJsonLd(diag.slug, diag.name, diag.shortDescription)} />
      {diag.faqs.length > 0 && <JsonLd data={faqPage(diag.faqs)} />}

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden qd-bg-paper">
        <div className="qd-blueprint-grid absolute inset-0 opacity-50 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20 lg:pt-12 lg:pb-24">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/diagnostics" className="hover:text-[var(--color-brand-blue)]">Expertises</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">{diag.name}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 lg:mt-14 items-center">
            <div className="lg:col-span-7">
              <SectionLabel number={diag.slug.slice(0, 3).toUpperCase()}>
                {categoryLabels[diag.category] ?? diag.category}
              </SectionLabel>
              <h1 className="qd-editorial-title mt-8">{diag.name}.</h1>
              <p className="qd-editorial-lead mt-8">{diag.shortDescription}</p>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  href={`/devis?diag=${diag.slug}`}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Demander un devis pour un {diag.name}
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
              {diag.illustrationPath ? (
                <div className="group relative" style={{ aspectRatio: '4/3' }}>
                  <div className="relative w-full h-full overflow-hidden border border-[var(--color-border)] group-hover:border-[var(--color-brand-blue)] transition-colors duration-300">
                    <Image
                      src={diag.illustrationPath}
                      alt={diag.illustrationAlt ?? diag.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      priority
                    />
                    {(['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'] as const).map((pos) => (
                      <span
                        key={pos}
                        aria-hidden
                        className={`absolute ${pos} flex items-center justify-center w-5 h-5 font-[family-name:var(--font-plex-mono)] text-white text-sm font-extralight leading-none select-none opacity-30 group-hover:opacity-100 transition-opacity duration-200`}
                      >+</span>
                    ))}
                    <span
                      aria-hidden
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[var(--color-brand-red)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"
                    />
                  </div>
                </div>
              ) : (
                <BuildingIllustration className="w-full h-auto" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Corps ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-14">
            {/* Content */}
            <div className="lg:col-span-8 space-y-16">
              <div>
                <SectionLabel number="01">Présentation</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  À quoi sert ce diagnostic ?
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-[var(--color-ink)]">
                  {diag.fullDescription}
                </p>
              </div>

              <div>
                <SectionLabel number="02">Situations</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  Dans quels cas est-il nécessaire ?
                </h2>
                <ul className="mt-8 border-t border-[var(--color-border)]">
                  {diag.useCases.map((uc, i) => (
                    <li key={uc} className="grid grid-cols-12 gap-4 py-5 border-b border-[var(--color-border)]">
                      <span className="col-span-2 sm:col-span-1 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums pt-1">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="col-span-10 sm:col-span-11 text-[15px] leading-relaxed text-[var(--color-ink)]">{uc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <SectionLabel number="03">Déroulement</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  Comment se passe l&apos;intervention ?
                </h2>
                <ol className="mt-8 grid sm:grid-cols-2 gap-6">
                  {deroulement.map((step) => (
                    <li key={step.num} className="border-l-2 border-[var(--color-brand-blue)] pl-5 py-1">
                      <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                        Étape {step.num}
                      </span>
                      <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border border-[var(--color-sdi-purple)]/40 bg-[var(--color-sdi-purple-soft)] rounded-md p-8">
                <SectionLabel number="04">Note réglementaire</SectionLabel>
                <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-ink)] max-w-2xl">
                  Les obligations liées au {diag.name.toLowerCase()} évoluent régulièrement.
                  Les informations publiées sur cette page sont vérifiées par un diagnostiqueur certifié
                  et révisées périodiquement. En cas de doute sur votre situation, nous vous
                  recommandons de nous contacter pour une analyse personnalisée.
                </p>
              </div>

              {diag.faqs.length > 0 && (
                <div>
                  <SectionLabel number="05">Questions fréquentes</SectionLabel>
                  <h2 className="mt-5 mb-8 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                    Les réponses aux questions courantes.
                  </h2>
                  <DiagnosticFaq faqs={diag.faqs} />
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28 self-start">
              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                <SectionLabel number="A">Repères</SectionLabel>
                <dl className="mt-5 space-y-5">
                  <div>
                    <dt className="qd-tech-label">Durée</dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink)]">{diag.duration ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="qd-tech-label">Validité</dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink)]">{diag.validity ?? 'Variable — voir avec le cabinet'}</dd>
                  </div>
                  <div>
                    <dt className="qd-tech-label">Catégorie</dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink)]">{categoryLabels[diag.category] ?? diag.category}</dd>
                  </div>
                </dl>
              </div>

              <UnitPriceSimulator diagnosticSlug={diag.slug} diagnosticName={diag.name} />

              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                <SectionLabel number="B">Documents utiles</SectionLabel>
                <ul className="mt-5 space-y-3">
                  {diag.requiredDocuments.map((doc, i) => (
                    <li key={doc} className="flex items-start gap-3 text-sm">
                      <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums pt-0.5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[var(--color-ink)]">{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md bg-[var(--color-brand-blue)] text-[var(--color-paper)] p-6">
                <SectionLabel number="C" variant="paper">Devis</SectionLabel>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-white">
                  Un {diag.name} à prévoir ?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[rgba(243,241,236,0.78)]">
                  Décrivez votre bien — nous vous recontactons rapidement avec une proposition adaptée.
                </p>
                <Link
                  href={`/devis?diag=${diag.slug}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-md bg-[var(--color-brand-red)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Demander un devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:0160434829"
                  className="mt-3 inline-flex items-center justify-center gap-2 w-full rounded-md border border-[rgba(243,241,236,0.3)] px-4 py-3 text-sm font-medium text-[var(--color-paper)] hover:border-[var(--color-paper)]"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ─── Diagnostics associés ─── */}
      {related.length > 0 && (
        <section className="qd-bg-paper border-t border-[var(--color-border)]">
          <div className="qd-container py-20">
            <SectionLabel number="06">Diagnostics associés</SectionLabel>
            <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
              D&apos;autres expertises susceptibles de concerner votre bien.
            </h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/diagnostics/${r.slug}`}
                    className="group block rounded-md border border-[var(--color-border)] p-5 h-full hover:border-[var(--color-brand-blue)] transition-colors"
                  >
                    <span className="qd-tech-label text-[var(--color-brand-red)]">
                      {categoryLabels[r.category] ?? r.category}
                    </span>
                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                      {r.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)] line-clamp-2">
                      {r.shortDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-2 transition-all">
                      Voir le diagnostic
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
