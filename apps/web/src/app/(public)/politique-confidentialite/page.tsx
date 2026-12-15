import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description:
    "Politique de confidentialité et gestion des cookies de Quality'Diag, cabinet de diagnostic immobilier.",
}

const sections = [
  {
    num: '01',
    id: 'collecte',
    titre: 'Données collectées',
    body: [
      "Quality’Diag collecte les données strictement nécessaires au traitement de vos demandes : nom, prénom, adresse e-mail, téléphone, adresse du bien et informations complémentaires volontairement communiquées via nos formulaires.",
      "Aucune donnée sensible au sens du RGPD n’est collectée. Aucune donnée personnelle n’est transmise à un tiers à des fins commerciales.",
    ],
  },
  {
    num: '02',
    id: 'finalites',
    titre: 'Finalités & bases légales',
    body: [
      "Les données collectées sont utilisées pour qualifier votre demande, vous adresser un devis, organiser une intervention et répondre à vos questions.",
      "Bases légales : exécution de mesures précontractuelles ou du contrat, consentement pour les communications commerciales, obligations légales et comptables lorsqu’une relation commerciale est engagée.",
    ],
  },
  {
    num: '03',
    id: 'duree',
    titre: 'Durée de conservation',
    body: [
      "Demandes non converties en commande : 12 mois à compter du dernier contact.",
      "Dossiers clients convertis : durée légale applicable à la relation commerciale et aux obligations comptables.",
      "Journaux techniques du site : 6 mois maximum.",
    ],
  },
  {
    num: '04',
    id: 'droits',
    titre: 'Vos droits',
    body: [
      "Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, d’effacement, de portabilité, de limitation et d’opposition sur vos données.",
      "Pour exercer ces droits, écrivez à contact@qualitydiag.fr en précisant votre demande. Vous pouvez également saisir la CNIL (www.cnil.fr) en cas de réponse insatisfaisante.",
    ],
  },
  {
    num: '05',
    id: 'securite',
    titre: 'Sécurité',
    body: [
      "Le site est servi en HTTPS avec les en-têtes de sécurité recommandés. Les accès aux systèmes d’information de Quality’Diag sont protégés et tracés.",
      "Un dispositif anti-bot protège nos formulaires. Les données personnelles sont chiffrées en transit et au repos.",
    ],
  },
  {
    num: '06',
    id: 'cookies',
    titre: 'Cookies',
    body: [
      "Le site utilise un nombre limité de cookies pour assurer son bon fonctionnement et mesurer son audience de manière anonymisée.",
      "Lors de votre première visite, un bandeau vous permet d’accepter ou de refuser les cookies non essentiels. Vos choix sont conservés et peuvent être modifiés à tout moment via le lien dédié au pied du site.",
      "Aucun cookie de mesure tiers n’est déposé avant votre consentement.",
    ],
  },
  {
    num: '07',
    id: 'contact',
    titre: 'Contact',
    body: [
      "Pour toute question relative à cette politique de confidentialité, à l’exercice de vos droits ou à la gestion de vos données, écrivez à contact@qualitydiag.fr ou appelez le 01 60 43 48 29.",
    ],
  },
]

export default function PolitiqueConfidentialitePage() {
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
            <span className="text-[var(--color-brand-blue)]">Politique de confidentialité</span>
          </nav>

          <SectionLabel number="RGPD" className="mt-10">Document légal</SectionLabel>
          <h1 className="qd-editorial-title mt-8">
            Politique de
            <br />
            <span className="italic font-light">confidentialité.</span>
          </h1>
          <p className="qd-editorial-lead mt-6">
            Comment Quality’Diag collecte, utilise et protège vos données personnelles.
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
                      href={`#${s.id}`}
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
                <article key={s.num} id={s.id} className="scroll-mt-28">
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
