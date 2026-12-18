import Link from 'next/link'
import { ChevronRight, Phone, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { ProfessionnelsLeadForm } from './ProfessionnelsLeadForm'
import { JsonLd, serviceOffering, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: "Professionnels de l'immobilier — Partenariat diagnostics — Quality'Diag",
  description:
    "Quality'Diag accompagne les agences, syndics, notaires et gestionnaires de Seine-et-Marne avec des tarifs dédiés, un interlocuteur unique et des délais prioritaires.",
}

const PRO_AVANTAGES = [
  {
    num: '01',
    titre: 'Interlocuteur unique',
    desc: "Un référent dédié pour l'ensemble de vos dossiers — planification, suivi, facturation.",
  },
  {
    num: '02',
    titre: 'Tarifs partenaires',
    desc: 'Grille tarifaire négociée selon le volume mensuel. Aucun frais caché.',
  },
  {
    num: '03',
    titre: 'Délais prioritaires',
    desc: "Intervention sous 24-48h en Seine-et-Marne pour les dossiers urgents.",
  },
  {
    num: '04',
    titre: 'Remise directe',
    desc: "Rapports transmis directement à votre équipe ou à votre client, au format DDT consolidé.",
  },
]

const PRO_PROFILS = [
  { label: 'Agences & mandataires', href: '/interventions/vente' },
  { label: 'Syndics & copropriétés', href: '/interventions/travaux' },
  { label: 'Notaires & marchands de biens', href: '/interventions/vente' },
  { label: 'Bailleurs & gestionnaires de parcs', href: '/interventions/location' },
]

export default function ProfessionnelsPage() {
  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={serviceOffering({ name: "Diagnostics immobiliers pour professionnels", description: "Quality'Diag accompagne agences, syndics, notaires et gestionnaires de Seine-et-Marne avec des tarifs dédiés, un interlocuteur unique et des délais prioritaires.", url: '/professionnels' })} />
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: 'Professionnels', url: '/professionnels' }])} />
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20 lg:pb-24">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Professionnels</span>
          </nav>

          <div className="mt-10 lg:mt-14 max-w-3xl">
            <SectionLabel number="PRO">Partenariats professionnels</SectionLabel>
            <h1 className="qd-editorial-title mt-8">
              Vous êtes un professionnel
              <br />
              <span className="text-[var(--color-brand-red)]">de l&apos;immobilier&nbsp;?</span>
            </h1>
            <p className="qd-editorial-lead mt-6 max-w-xl">
              Quality&apos;Diag accompagne les acteurs du 77 et d&apos;Île-de-France avec des tarifs dédiés,
              un interlocuteur unique et des délais prioritaires sur l&apos;ensemble de vos dossiers.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href="#contact-pro"
                className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
              >
                Devenir partenaire
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="tel:0160434829"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
              >
                <Phone className="h-4 w-4" />
                01 60 43 48 29
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <SectionLabel number="01">Ce que nous offrons</SectionLabel>
          <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Un cadre partagé, pensé pour les pros.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px border border-[var(--color-border)] bg-[var(--color-border)]">
            {PRO_AVANTAGES.map((a) => (
              <div key={a.num} className="bg-[var(--color-paper)] p-6 flex flex-col gap-3">
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)]">
                  {a.num}
                </span>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)]">
                  {a.titre}
                </h3>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profils + Form */}
      <section id="contact-pro" className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Left — profils */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <SectionLabel number="A">Profils concernés</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  Quel que soit votre métier.
                </h2>
                <ul className="mt-6 space-y-3">
                  {PRO_PROFILS.map((p) => (
                    <li key={p.label}>
                      <Link
                        href={p.href}
                        className="group flex items-center gap-3 text-sm text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-red)] flex-shrink-0" />
                        {p.label}
                        <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-[var(--color-brand-red)]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md bg-[var(--color-brand-blue)] text-[var(--color-paper)] p-6">
                <SectionLabel number="→" variant="paper">Contact direct</SectionLabel>
                <p className="mt-4 text-sm leading-relaxed text-[rgba(243,241,236,0.78)]">
                  Vous préférez nous appeler ? Notre équipe vous répond du lundi au vendredi, 8h – 18h.
                </p>
                <a
                  href="tel:0160434829"
                  className="mt-5 inline-flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] text-white hover:text-[var(--color-brand-red)] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  01 60 43 48 29
                </a>
              </div>
            </div>

            {/* Right — form */}
            <div className="lg:col-span-7">
              <ProfessionnelsLeadForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
