import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowRight, ChevronRight, MapPin, Phone, Mail, Clock } from 'lucide-react'
import { agences, findAgence } from '@/data/agences'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { BuildingIllustration } from '@/components/architectural/BuildingIllustration'
import { DiagnosticFaq } from '@/components/DiagnosticFaq'
import { JsonLd, breadcrumb, localBusiness, faqPage } from '@/lib/jsonld'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return agences.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = findAgence(slug)
  if (!a) return { title: 'Agence' }
  return {
    title: `${a.nom} — Diagnostic immobilier à ${a.ville}`,
    description: `Cabinet Quality'Diag à ${a.ville}. ${a.zone}. ${a.horaires}.`,
  }
}

export default async function AgencePage({ params }: Props) {
  const { slug } = await params
  const agence = findAgence(slug)
  if (!agence) notFound()

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={localBusiness(agence)} />
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Nos agences', url: '/agences' },
          { name: agence.nom, url: `/agences/${agence.slug}` },
        ])}
      />
      <JsonLd data={faqPage(agence.faq.map((f) => ({ question: f.q, answer: f.a })))} />
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/le-cabinet" className="hover:text-[var(--color-brand-blue)]">
              Le cabinet
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">{agence.nom}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 lg:mt-14 items-center">
            <div className="lg:col-span-7">
              <SectionLabel number={agence.num}>Agence locale</SectionLabel>
              <h1 className="qd-editorial-title mt-8">{agence.nom}.</h1>
              <p className="qd-editorial-lead mt-8">{agence.presentation}</p>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  href="/devis"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Demander un devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`tel:${agence.tel.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  {agence.tel}
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <BuildingIllustration className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Coordonnées */}
      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-5">
              <SectionLabel number="01">Coordonnées</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Nous trouver,
                <br />
                <span className="italic font-light">nous joindre.</span>
              </h2>
            </div>
            <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
              <Info Icon={MapPin} label="Adresse">
                {agence.adresse}
                <br />
                {agence.codePostal} {agence.ville}
              </Info>
              <Info Icon={Phone} label="Téléphone">
                <a href={`tel:${agence.tel.replace(/\s/g, '')}`} className="hover:text-[var(--color-brand-blue)]">
                  {agence.tel}
                </a>
              </Info>
              <Info Icon={Mail} label="E-mail">
                <a href={`mailto:${agence.email}`} className="hover:text-[var(--color-brand-blue)]">
                  {agence.email}
                </a>
              </Info>
              <Info Icon={Clock} label="Horaires">
                {agence.horaires}
              </Info>
            </ul>
          </div>
        </div>
      </section>

      {/* Communes desservies */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-4">
              <SectionLabel number="02">Zone desservie</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                {agence.zone}.
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[var(--color-ink-muted)] max-w-xs">
                Pour une commune non listée, nous étudions chaque demande au cas par cas.
              </p>
            </div>
            <ul className="lg:col-span-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
              {agence.communes.map((c, i) => (
                <li
                  key={c}
                  className="flex items-center gap-3 border-b border-[var(--color-border)] py-3"
                >
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[15px] text-[var(--color-ink)]">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Prestations disponibles */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <SectionLabel number="03">Prestations disponibles</SectionLabel>
          <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight max-w-2xl">
            Un périmètre d’intervention complet.
          </h2>
          <ul className="border-t border-[var(--color-border)]">
            {agence.prestations.map((p, i) => (
              <li
                key={p}
                className="grid grid-cols-12 items-center gap-4 py-5 border-b border-[var(--color-border)]"
              >
                <span className="col-span-2 sm:col-span-1 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="col-span-10 sm:col-span-11 text-[15px] text-[var(--color-ink)]">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ locale */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-5">
              <SectionLabel number="04">Questions fréquentes</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Ce qu’on nous demande
                <br />
                <span className="italic font-light">le plus souvent.</span>
              </h2>
            </div>
            <div className="lg:col-span-7">
              <DiagnosticFaq faqs={agence.faq.map((f) => ({ question: f.q, answer: f.a }))} />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[var(--color-brand-blue)] text-[var(--color-paper)] relative overflow-hidden">
        <div className="qd-blueprint-grid absolute inset-0 opacity-10 pointer-events-none" aria-hidden />
        <div className="qd-container relative py-16 lg:py-20 text-center">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-5xl font-semibold text-[var(--color-paper)] leading-tight max-w-3xl mx-auto">
            Un projet à {agence.ville} ou dans les environs ?
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/devis"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
            >
              Demander un devis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${agence.tel.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 rounded-md border border-[rgba(243,241,236,0.3)] px-6 py-3.5 text-sm font-medium text-[var(--color-paper)] hover:border-[var(--color-paper)]"
            >
              <Phone className="h-4 w-4" />
              {agence.tel}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

function Info({
  Icon,
  label,
  children,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex items-start gap-4 border-l-2 border-[var(--color-brand-red)] pl-5 py-1">
      <Icon className="h-5 w-5 text-[var(--color-brand-red)] mt-0.5 shrink-0" strokeWidth={1.5} />
      <div>
        <p className="qd-tech-label">{label}</p>
        <p className="mt-1 text-[15px] text-[var(--color-ink)]">{children}</p>
      </div>
    </li>
  )
}
