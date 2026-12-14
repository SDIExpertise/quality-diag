import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: "Mentions légales de Quality'Diag, cabinet de diagnostic immobilier en Seine-et-Marne.",
}

const sections = [
  {
    num: '01',
    titre: 'Éditeur du site',
    body: [
      "Quality’Diag — SAS au capital de 10 000 €.",
      "Siège social : 21 bd Robert Thiboust, 77700 Serris.",
      "RCS Meaux — SIRET XXX XXX XXX 00000.",
      "N° TVA intracommunautaire : FRXX XXXXXXXXX.",
      "Directeur de la publication : représentant légal du cabinet.",
      "Contact : contact@qualitydiag.fr — 01 60 43 48 29.",
      "Quality’Diag est un cabinet du groupe SDI Expertise.",
    ],
  },
  {
    num: '02',
    titre: 'Hébergeur',
    body: [
      "Le site qualitydiag.fr est hébergé par un prestataire conforme aux standards du secteur. Les informations complètes de l’hébergeur peuvent être obtenues sur simple demande à contact@qualitydiag.fr.",
    ],
  },
  {
    num: '03',
    titre: 'Propriété intellectuelle',
    body: [
      "L’ensemble du site (textes, illustrations, photographies, marques, logos, charte graphique, code) est protégé par le droit d’auteur et les dispositions relatives à la propriété intellectuelle.",
      "Toute reproduction, représentation ou diffusion, intégrale ou partielle, est interdite sans l’autorisation écrite préalable de Quality’Diag.",
    ],
  },
  {
    num: '04',
    titre: 'Responsabilité',
    body: [
      "Les informations publiées sur ce site sont à vocation d’information générale. Elles ne se substituent pas à l’analyse réglementaire d’un diagnostiqueur certifié appliquée à un cas particulier.",
      "Quality’Diag s’efforce de maintenir ses contenus à jour mais ne peut garantir l’exactitude de l’ensemble des informations à tout moment. En cas de doute, le cabinet reste à disposition pour toute question.",
    ],
  },
  {
    num: '05',
    titre: 'Certifications & assurance',
    body: [
      "Les diagnostiqueurs intervenant pour Quality’Diag sont certifiés par un organisme accrédité conformément à la réglementation en vigueur. Les attestations peuvent être transmises sur simple demande.",
      "Le cabinet est assuré en responsabilité civile professionnelle.",
    ],
  },
  {
    num: '06',
    titre: 'Loi applicable & juridiction',
    body: [
      "Les présentes mentions légales sont soumises au droit français. Tout litige relatif à l’utilisation du site relève des tribunaux compétents du ressort du siège social de l’éditeur.",
    ],
  },
]

export default function MentionsLegalesPage() {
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
            <span className="text-[var(--color-brand-blue)]">Mentions légales</span>
          </nav>

          <SectionLabel number="LEG" className="mt-10">Document légal</SectionLabel>
          <h1 className="qd-editorial-title mt-8">Mentions légales.</h1>
          <p className="qd-editorial-lead mt-6">
            Informations légales relatives à l’éditeur du site qualitydiag.fr.
          </p>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-14">
            <nav aria-label="Sommaire" className="lg:col-span-4 lg:sticky lg:top-28 self-start">
              <SectionLabel number="SOM">Sommaire</SectionLabel>
              <ul className="mt-6 space-y-2">
                {sections.map((s) => (
                  <li key={s.num}>
                    <a
                      href={`#s-${s.num}`}
                      className="group flex items-start gap-3 text-sm text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
                    >
                      <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums mt-1 shrink-0">
                        {s.num}
                      </span>
                      <span>{s.titre}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="lg:col-span-8 space-y-14">
              {sections.map((s) => (
                <article key={s.num} id={`s-${s.num}`} className="scroll-mt-28">
                  <SectionLabel number={s.num}>{s.titre}</SectionLabel>
                  <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-medium text-[var(--color-brand-blue)]">
                    {s.titre}
                  </h2>
                  <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[var(--color-ink)]">
                    {s.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
