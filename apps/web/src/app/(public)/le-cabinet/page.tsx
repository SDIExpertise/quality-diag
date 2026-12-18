import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, ChevronRight, Phone, Shield, Compass, FileCheck, Users } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { SDISignature } from '@/components/brand/SDISignature'
import { agences } from '@/data/agences'
import { JsonLd, organization, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: 'Le cabinet — Quality’Diag by SDI Expertise',
  description:
    "Cabinet de diagnostic immobilier en Seine-et-Marne, Quality'Diag est le cabinet du groupe SDI Expertise. Histoire, approche, engagements, équipe.",
}

const engagements = [
  {
    Icon: Shield,
    num: '01',
    titre: 'Certification & assurance',
    desc: "Nos diagnostiqueurs sont certifiés par un organisme accrédité et couverts en responsabilité civile professionnelle.",
  },
  {
    Icon: Compass,
    num: '02',
    titre: 'Ancrage local',
    desc: "Basés en Seine-et-Marne, nous connaissons les spécificités du bâti francilien et les règles locales applicables.",
  },
  {
    Icon: FileCheck,
    num: '03',
    titre: 'Rapports lisibles',
    desc: "Des documents clairs et structurés, pensés pour être transmis sans retouche à vos interlocuteurs.",
  },
  {
    Icon: Users,
    num: '04',
    titre: 'Disponibilité',
    desc: "Un interlocuteur unique dédié, joignable par téléphone, pour toute question avant, pendant ou après l’intervention.",
  },
]

const competences = [
  'Diagnostic de Performance Énergétique (DPE)',
  'Audit énergétique réglementaire',
  'Repérage amiante avant vente et avant travaux',
  'Constat de Risque d’Exposition au Plomb (CREP)',
  'État des installations gaz et électricité',
  'Diagnostic termites et état parasitaire',
  'Mesurage Loi Carrez et Loi Boutin',
  'État des Risques et Pollutions (ERP)',
]

export default function CabinetPage() {
  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={organization()} />
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: 'Le cabinet', url: '/le-cabinet' }])} />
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
            <span className="text-[var(--color-brand-blue)]">Le cabinet</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 lg:mt-14">
            <div className="lg:col-span-7">
              <SectionLabel number="CAB">Le cabinet</SectionLabel>
              <h1 className="qd-editorial-title mt-8">
                Quality’Diag,
                <br />
                <span className="italic font-light">cabinet de diagnostic</span>
                <br />
                immobilier.
              </h1>
            </div>
            <div className="lg:col-span-5 flex items-end">
              <p className="text-base leading-relaxed text-[var(--color-ink)] max-w-md">
                Depuis l’agence de Serris, Quality’Diag intervient en Seine-et-Marne et en Île-de-France Est, pour
                les particuliers comme pour les professionnels de l’immobilier et du bâtiment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Approche */}
      <section className="qd-bg-paper">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-4">
              <SectionLabel number="01">Approche</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Une expertise
                <br />
                <span className="italic font-light">documentée.</span>
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-5 text-[17px] leading-relaxed text-[var(--color-ink)] max-w-2xl">
              <p>
                Notre approche repose sur trois constats. D’abord, un diagnostic immobilier n’a de valeur que s’il
                est juste, lisible et transmissible : nous écrivons chaque rapport comme un document contractuel
                que votre notaire, votre locataire ou votre artisan pourra exploiter sans friction.
              </p>
              <p>
                Ensuite, le bâti francilien a ses particularités. Copropriétés anciennes, logements rénovés plusieurs
                fois, installations successives : nous prenons le temps de qualifier chaque bien avant toute intervention
                pour éviter les angles morts.
              </p>
              <p>
                Enfin, la réglementation évolue. Nos équipes suivent les textes applicables en continu, et nos
                procédures internes sont revues avec l’ensemble du groupe SDI Expertise pour garantir la conformité
                de nos prestations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Engagements */}
      <section id="engagements" className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 mb-14">
            <div className="lg:col-span-7">
              <SectionLabel number="02">Engagements</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Quatre engagements
                <br />
                <span className="italic font-light">qui tiennent nos interventions.</span>
              </h2>
            </div>
          </div>
          <ul className="grid sm:grid-cols-2 gap-6">
            {engagements.map((e) => (
              <li key={e.num} className="border-l-2 border-[var(--color-brand-red)] pl-6 py-2">
                <div className="flex items-center gap-4">
                  <e.Icon className="h-5 w-5 text-[var(--color-brand-red)]" strokeWidth={1.5} />
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)] tabular-nums">
                    {e.num}
                  </span>
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)]">
                  {e.titre}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-md">{e.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Compétences */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-4">
              <SectionLabel number="03">Compétences</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Un périmètre
                <br />
                <span className="italic font-light">complet.</span>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[var(--color-ink-muted)] max-w-xs">
                L’ensemble des diagnostics réglementaires courants réalisés par le cabinet.
              </p>
            </div>
            <ul className="lg:col-span-8 border-t border-[var(--color-border)]">
              {competences.map((c, i) => (
                <li
                  key={c}
                  className="grid grid-cols-12 items-center gap-4 py-4 border-b border-[var(--color-border)]"
                >
                  <span className="col-span-2 sm:col-span-1 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="col-span-10 sm:col-span-11 text-[15px] text-[var(--color-ink)]">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Implantations */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 mb-10">
            <div className="lg:col-span-7">
              <SectionLabel number="04">Implantations</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Un ancrage
                <br />
                <span className="italic font-light">local.</span>
              </h2>
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            {agences.map((a) => (
              <Link
                key={a.slug}
                href={`/agences/${a.slug}`}
                className="group block border border-[var(--color-border)] rounded-md bg-[var(--color-paper)] p-8 hover:border-[var(--color-brand-blue)] transition-colors"
              >
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <span className="qd-tech-label text-[var(--color-brand-red)]">Agence · {a.num}</span>
                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                      {a.nom}
                    </h3>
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

      {/* SDI Expertise */}
      <section id="sdi" className="bg-[var(--color-brand-blue)] text-[var(--color-paper)] relative overflow-hidden">
        <div className="qd-blueprint-grid absolute inset-0 opacity-10 pointer-events-none" aria-hidden />
        <div className="qd-container relative py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <SectionLabel number="05" variant="paper">
                Groupe SDI Expertise
              </SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-5xl font-semibold text-[var(--color-paper)] leading-[1.05] tracking-tight">
                Une expertise
                <br />
                <span className="italic font-light text-[var(--color-sdi-purple)]">qui s’inscrit</span>
                <br />
                dans un groupe.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5 text-[16px] leading-relaxed text-[rgba(243,241,236,0.82)] max-w-2xl">
              <p>
                Quality’Diag est le cabinet de diagnostic immobilier du groupe SDI Expertise. Cette filiation apporte
                une structure, des méthodes partagées et un maillage de compétences techniques — sans jamais altérer
                notre proximité locale.
              </p>
              <p>
                Concrètement, les procédures de qualité, la veille réglementaire et les référentiels internes sont
                mutualisés au niveau du groupe. Les interventions et la relation commerciale restent portées par
                Quality’Diag.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <SDISignature variant="paper" />
                <span className="h-[1px] flex-1 bg-white/10" />
                <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[rgba(243,241,236,0.6)]">
                  Diagnostic immobilier
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20 text-center">
          <SectionLabel number="06" className="!justify-center">
            Prendre contact
          </SectionLabel>
          <h2 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-5xl font-semibold text-[var(--color-brand-blue)] leading-tight max-w-3xl mx-auto">
            Un projet ? Discutons-en.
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
              href="tel:0160434829"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
            >
              <Phone className="h-4 w-4" />
              01 60 43 48 29
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
