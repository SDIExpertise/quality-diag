import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowUpRight, Phone,
  Thermometer, AlertTriangle, Droplets, Zap, Flame, Bug, MapPin, Ruler, Home, HardHat,
  Award, Users, CheckCircle, Clock, Shield, HeartHandshake,
} from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { HomeFaq } from '@/components/sections/HomeFaq'
import { HeroDevisForm } from '@/components/sections/HeroDevisForm'
import { BuildingExplorer } from '@/components/architectural/BuildingExplorer'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { InkReveal } from '@/components/architectural/InkReveal'
import { PartnersStrip } from '@/components/architectural/PartnersStrip'
import { AnimatedButton } from '@/components/architectural/AnimatedButton'
import { MonoMarquee } from '@/components/architectural/MonoMarquee'
import { ScrollTextReveal, type TextSegment } from '@/components/architectural/ScrollTextReveal'
import { JsonLd, organization, webSite } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: "Quality'Diag — Cabinet de diagnostic immobilier en Seine-et-Marne",
  description:
    "Quality'Diag réalise vos diagnostics immobiliers obligatoires en Seine-et-Marne : DPE, amiante, plomb, termites, gaz, électricité, audit énergétique. Certifiés, réactifs, disponibles sous 24–48 h.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Quality'Diag — Diagnostic immobilier en Seine-et-Marne",
    description: "DPE, amiante, plomb, termites, gaz, électricité, audit énergétique. Diagnostiqueurs certifiés, intervention sous 24–48 h en Seine-et-Marne.",
    url: '/',
    type: 'website',
  },
}

/* ─────────────────────────────── Data ─────────────────────────────── */

const expertises = [
  {
    num: '01', slug: 'dpe', name: 'DPE', icon: Thermometer,
    desc: 'Évaluation de la performance énergétique, classe A à G.',
    utilite: 'Vente, location, annonce',
  },
  {
    num: '02', slug: 'amiante', name: 'Amiante', icon: AlertTriangle,
    desc: 'Recherche dans les constructions antérieures au 1er juillet 1997.',
    utilite: 'Vente, avant travaux',
  },
  {
    num: '03', slug: 'plomb', name: 'Plomb (CREP)', icon: Droplets,
    desc: "Constat de risque d'exposition dans les logements antérieurs à 1949.",
    utilite: 'Vente, location',
  },
  {
    num: '04', slug: 'electricite', name: 'Électricité', icon: Zap,
    desc: 'Conformité et sécurité des installations intérieures de plus de 15 ans.',
    utilite: 'Vente, location',
  },
  {
    num: '05', slug: 'gaz', name: 'Gaz', icon: Flame,
    desc: 'État des installations intérieures de gaz de plus de 15 ans.',
    utilite: 'Vente, location',
  },
  {
    num: '06', slug: 'termites', name: 'Termites', icon: Bug,
    desc: 'Présence de termites et insectes xylophages dans les zones réglementées.',
    utilite: 'Vente en zone à risque',
  },
  {
    num: '07', slug: 'erp', name: 'ERP', icon: MapPin,
    desc: "État des risques naturels, miniers, technologiques et pollutions des sols.",
    utilite: 'Vente, location',
  },
  {
    num: '08', slug: 'loi-carrez', name: 'Mesurage Carrez', icon: Ruler,
    desc: 'Surface privative des lots de copropriété à vendre.',
    utilite: 'Vente en copropriété',
  },
  {
    num: '09', slug: 'loi-boutin', name: 'Mesurage Boutin', icon: Home,
    desc: "Surface habitable d'un logement mis en location.",
    utilite: 'Location',
  },
  {
    num: '10', slug: 'amiante-avant-travaux', name: 'Avant travaux', icon: HardHat,
    desc: 'Repérages amiante et plomb avant démolition ou chantier de rénovation.',
    utilite: 'Rénovation, chantier',
  },
]

const interventions = [
  {
    num: '01',
    title: 'Vendre un bien',
    href: '/interventions/vente',
    desc: 'Constitution du Dossier de Diagnostics Techniques (DDT) à remettre au notaire.',
  },
  {
    num: '02',
    title: 'Mettre en location',
    href: '/interventions/location',
    desc: 'DDT locatif adapté à la nature et à la date du bail.',
  },
  {
    num: '03',
    title: 'Préparer un chantier',
    href: '/interventions/travaux',
    desc: 'Repérages amiante et plomb avant travaux pour sécuriser le chantier.',
  },
]

const methode = [
  {
    num: '01',
    title: 'Décrivez votre projet',
    desc: "Vente, location ou travaux : renseignez votre bien et votre situation. Nous qualifions les diagnostics réellement applicables.",
  },
  {
    num: '02',
    title: 'Obtenez votre estimation',
    desc: 'Recevez un devis détaillé, poste par poste, sans frais cachés. Adapté à votre bien et à vos échéances.',
  },
  {
    num: '03',
    title: 'Réservez votre créneau',
    desc: "Choisissez le créneau d'intervention qui vous convient. Un diagnostiqueur certifié se déplace à l'adresse du bien.",
  },
  {
    num: '04',
    title: 'Recevez votre confirmation',
    desc: "Vos rapports sont remis prêts à transmettre au notaire, au locataire ou à l'entreprise de travaux.",
  },
]

const agences = [
  {
    nom: 'Agence Serris',
    adresse: '21 bd Robert Thiboust, 77700 Serris',
    tel: '01 60 43 48 29',
    horaires: 'Lun – Ven, 9h – 18h',
    zone: "Marne-la-Vallée, Chessy, Bussy-Saint-Georges, Val d'Europe",
    slug: 'serris',
  },
]

const proTypes = [
  { num: '01', label: 'Agences immobilières' },
  { num: '02', label: 'Notaires' },
  { num: '03', label: 'Administrateurs de biens' },
  { num: '04', label: 'Syndics de copropriété' },
  { num: '05', label: 'Bailleurs institutionnels' },
  { num: '06', label: 'Promoteurs & constructeurs' },
  { num: '07', label: 'Entreprises du bâtiment' },
]

const proAvantages = [
  'Interlocuteur commercial dédié',
  'Gestion multi-dossiers centralisée',
  'Tarification adaptée aux volumes',
  'Délais de livraison maîtrisés',
  'Rapports conformes aux attentes notariales',
]

const avisClients = [
  {
    note: 5,
    commentaire: "Intervention rapide et sérieuse pour notre vente. Le rapport DPE était clair et prêt pour le notaire en moins de 48 h. Je recommande.",
    prenom: "Marie-Christine",
    ville: "Bussy-Saint-Georges",
    date: "oct. 2026",
    source: "Google",
  },
  {
    note: 5,
    commentaire: "Professionnel, ponctuel et pédagogue. Il a pris le temps d'expliquer les résultats du diagnostic amiante. Dossier complet et bien présenté.",
    prenom: "Laurent",
    ville: "Chessy",
    date: "sep. 2026",
    source: "Google",
  },
  {
    note: 5,
    commentaire: "Cabinet très réactif. J'avais un délai serré pour la signature chez le notaire, ils ont réussi à intervenir sous 24 h. Merci pour le professionnalisme.",
    prenom: "Sophie",
    ville: "Serris",
    date: "août 2026",
    source: "Google",
  },
]

const actualites = [
  {
    categorie: 'DPE',
    date: '14 nov. 2026',
    titre: "Logements classés G : ce qui change pour la location en 2025",
    extrait:
      "Les logements classés G au DPE ne peuvent plus être loués à de nouveaux locataires. Rappel des règles et points de vigilance.",
    slug: 'dpe-classe-g-location-2025',
  },
  {
    categorie: 'Audit énergétique',
    date: '02 oct. 2026',
    titre: "Audit énergétique : différences avec le DPE et cas d'obligation",
    extrait:
      "L'audit énergétique propose des scénarios de rénovation chiffrés. Dans quels cas est-il obligatoire ?",
    slug: 'audit-energetique-differences-dpe',
  },
  {
    categorie: 'Amiante',
    date: '18 sep. 2026',
    titre: 'Amiante avant travaux : préparer sereinement son chantier',
    extrait:
      "Avant une rénovation lourde, le repérage amiante protège les artisans et les occupants. Nos recommandations.",
    slug: 'amiante-avant-travaux-chantier',
  },
]

/* ─────────────────────────────── Page ─────────────────────────────── */

export default function HomePage() {
  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={organization()} />
      <JsonLd data={webSite()} />
      <Hero />
      <ChateauSection />
      <PartnersStrip />
      <Reassurance />
      <Expertises />
      <Interventions />
      <Professionnels />
      <Methode />
      <PourquoiQD />
      <BuildingExplorer />
      <Implantations />
      <AvisClients />
      <Actualites />
      <HomeFaq />
      <FinalCTA />
    </div>
  )
}

/* ────────────────────── 01 — Hero ────────────────────── */

const heroBadges = [
  { num: '01', label: 'Devis en 2 minutes' },
  { num: '02', label: 'RDV en ligne 24h/24' },
  { num: '03', label: 'Experts certifiés' },
]

function Hero() {
  return (
    <section className="relative border-b border-[var(--color-border)] overflow-hidden">
      <div className="grid lg:grid-cols-[5fr_7fr] min-h-[600px] lg:min-h-[680px]">

        {/* LEFT — headline + form */}
        <div className="qd-bg-paper flex flex-col justify-center px-8 py-14 lg:px-12 lg:py-16 border-b lg:border-b-0 lg:border-r border-[var(--color-border)] order-last lg:order-first">
          <UppercaseDisplay as="h1" scale="xxl" className="!text-[clamp(2.4rem,3.5vw,4rem)]">
            Votre diagnostic<br />immobilier,<br /><em>simplement.</em>
          </UppercaseDisplay>
          <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
            Obtenez un devis en 2&nbsp;minutes et réservez votre intervention en ligne, au meilleur prix.
          </p>
          <div className="mt-8">
            <HeroDevisForm />
          </div>
        </div>

        {/* RIGHT — illustration maison + couple */}
        <div className="relative min-h-[300px] lg:min-h-0 order-first lg:order-last overflow-hidden">
          <Image
            src="/architectural/hero-maison-couple.png"
            alt="Illustration architecturale — couple devant une maison"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-top"
            draggable={false}
          />

          {/* Trust badges — bas droite sur l'illustration */}
          <div className="absolute bottom-5 right-5 flex flex-col items-end gap-1.5 pointer-events-none" aria-hidden>
            {heroBadges.map(b => (
              <div
                key={b.num}
                className="flex items-center gap-3 px-4 py-2 border border-[var(--color-border)] bg-[var(--color-paper)]/90 backdrop-blur-sm"
                style={{ fontFamily: 'var(--font-plex-mono)' }}
              >
                <span className="text-[9px] uppercase tracking-[0.2em] tabular-nums text-[var(--color-brand-red)]">{b.num}</span>
                <span className="text-[var(--color-ink-muted)] text-[10px]">/</span>
                <span className="text-[10px] uppercase tracking-[0.17em] text-[var(--color-ink)]">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}

/* ────────────────────── 01b — Château section ────────────────────── */

const chateauMarqueeItems = [
  'Certifiés COFRAC',
  'Rapports 24–48 h',
  'Intervenants certifiés',
  "Zéro zone d'ombre",
  'Seine-et-Marne',
  'DDT complet',
  'Experts réglementaires',
]

const chateauSegments: TextSegment[] = [
  { text: "L'expertise", lineBreakAfter: false },
  { text: 'qui', lineBreakAfter: true },
  { text: 'sécurise', lineBreakAfter: false },
  { text: 'votre', lineBreakAfter: true },
  { text: 'transaction.', italic: true },
]

function ChateauSection() {
  return (
    <section className="border-b border-[var(--color-border)] overflow-hidden">
      <div className="grid md:grid-cols-[57fr_43fr]" style={{ minHeight: '85vh' }}>

        {/* LEFT — château pixel-wipe scroll */}
        <div className="relative h-full min-h-[72vw] md:min-h-0 border-b md:border-b-0 md:border-r border-[var(--color-border)]">
          <InkReveal
            srcSketch="/architectural/chateau-sketch.jpg"
            srcInked="/architectural/chateau-inked.jpg"
            altSketch="Château — croquis architectural au trait"
            altInked="Château — illustration architecturale encrée"
            aspect=""
            priority
            mode="scroll-wipe"
          />
        </div>

        {/* RIGHT — marquee + contenu scrubbed */}
        <div className="flex flex-col justify-between">

          {/* Bandeau défilant — full-width dans la colonne */}
          <MonoMarquee items={chateauMarqueeItems} speed={32} />

          {/* Contenu éditorial */}
          <div className="flex flex-col gap-6 px-8 pt-8 pb-6 lg:px-12 lg:pt-10 lg:pb-8 flex-1">
            <SectionLabel number="002">Expertise · Immobilier</SectionLabel>

            {/* Titre révélé lettre par lettre au scroll */}
            <ScrollTextReveal
              segments={chateauSegments}
              as="h2"
              displayClass="qd-display-xl"
              className="!text-[clamp(1.75rem,3vw,3.5rem)]"
            />

            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              Diagnostics obligatoires réalisés par des professionnels certifiés, avec des rapports remis
              sous 24–48 h, prêts pour le notaire.
            </p>
            <AnimatedButton href="/devis" label="Demander un devis" hoverLabel="→ Simulateur" variant="fill" />
          </div>

          {/* Partenaires */}
          <div className="px-8 pb-10 lg:px-12 lg:pb-14 border-t border-[var(--color-border)] pt-8">
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
              Partenaires &amp; Certifications
            </span>
            <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { name: 'COFRAC', sub: 'Accréditation' },
                { name: 'BUREAU VERITAS', sub: 'Certification' },
                { name: 'GALIAN', sub: 'Assurance RCP' },
                { name: 'SDI EXPERTISE', sub: 'Groupe' },
                { name: 'CDI-FNAIM', sub: 'Chambre' },
              ].map(p => (
                <li key={p.name} className="border border-[var(--color-border)] px-4 py-3">
                  <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[var(--color-brand-blue)] block">
                    {p.name}
                  </span>
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mt-1 block">
                    {p.sub}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom ticker */}
      <div className="border-t border-[var(--color-border)] py-3 px-6 overflow-hidden">
        <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] whitespace-nowrap">
          DPE · AMIANTE · PLOMB · ÉLECTRICITÉ · GAZ · TERMITES · AUDIT ÉNERGÉTIQUE · ASSAINISSEMENT · LOI CARREZ · LOI BOUTIN · ERP · AMIANTE AVANT TRAVAUX &nbsp;—&nbsp; QUALITYDIAG · SEINE-ET-MARNE · CERTIFIÉS · SOUS 24–48 H
        </p>
      </div>
    </section>
  )
}

/* ────────────────────── 02 — Réassurance ────────────────────── */

const engagements = [
  {
    icon: Award,
    title: 'Diagnostiqueurs certifiés',
    desc: 'Certifiés par des organismes accrédités COFRAC, tous nos diagnostiqueurs disposent des habilitations réglementaires à jour.',
  },
  {
    icon: Shield,
    title: 'Assurance professionnelle',
    desc: 'Couverts par une assurance responsabilité civile professionnelle, pour votre sécurité et la nôtre.',
  },
  {
    icon: MapPin,
    title: 'Expertise locale',
    desc: 'Cabinet ancré en Seine-et-Marne, intervenants qui connaissent votre secteur et ses spécificités réglementaires.',
  },
  {
    icon: HeartHandshake,
    title: 'Accompagnement personnalisé',
    desc: 'Un interlocuteur dédié, disponible du premier contact à la remise de vos rapports.',
  },
  {
    icon: CheckCircle,
    title: 'Zone couverte',
    desc: "Vérifiez en quelques secondes si votre commune est dans notre périmètre d'intervention.",
  },
]

function Reassurance() {
  return (
    <section className="qd-bg-paper border-y border-[var(--color-border)]">
      <div className="qd-container py-16 lg:py-20">
        <div className="mb-10">
          <SectionLabel number="003">Nos engagements</SectionLabel>
          <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-semibold text-[var(--color-brand-blue)] leading-tight max-w-xl">
            Ce qui distingue Quality&rsquo;Diag à chaque intervention.
          </h2>
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[var(--color-border)]">
          {engagements.map((e) => (
            <li key={e.title} className="bg-[var(--color-paper)] p-6 flex flex-col gap-4">
              <e.icon className="h-5 w-5 text-[var(--color-brand-red)] shrink-0" strokeWidth={1.5} />
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[var(--color-brand-blue)] leading-snug">
                {e.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{e.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ────────────────────── 03 — Nos diagnostics ────────────────────── */

function Expertises() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="004">Nos diagnostics</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Dix diagnostics<br />
              <em>réglementaires.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              De la performance énergétique au repérage des matériaux à risque, Quality&rsquo;Diag
              couvre l'ensemble des diagnostics applicables à votre bien.
            </p>
            <Link
              href="/diagnostics"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
            >
              Voir tout le catalogue
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[var(--color-border)]">
          {expertises.map((e) => (
            <li key={e.slug} className="bg-[var(--color-paper)] flex flex-col">
              <div className="flex flex-col flex-1 p-6 gap-4">
                <div className="flex items-start justify-between">
                  <e.icon className="h-5 w-5 text-[var(--color-brand-red)] shrink-0" strokeWidth={1.5} />
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] tabular-nums">
                    {e.num}
                  </span>
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[var(--color-brand-blue)] leading-snug">
                    {e.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{e.desc}</p>
                </div>
                <div className="pt-2 border-t border-[var(--color-border)]">
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-brand-red)] block mb-3">
                    {e.utilite}
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/diagnostics/${e.slug}`}
                      className="text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-brand-blue)] inline-flex items-center gap-1 transition-colors"
                    >
                      Détails
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href={`/devis?diag=${e.slug}`}
                      className="ml-auto text-xs font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)] transition-colors"
                    >
                      Devis →
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ────────────────────── 04 — Interventions ────────────────────── */

function Interventions() {
  return (
    <section className="bg-[var(--color-stone)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="max-w-2xl">
          <SectionLabel number="005">Nos interventions</SectionLabel>
          <UppercaseDisplay as="h2" scale="l" className="mt-5">
            À chaque projet,<br />
            son <em>diagnostic.</em>
          </UppercaseDisplay>
          <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-muted)]">
            Vente, location, travaux : nous constituons votre dossier technique sur mesure, en fonction de la nature,
            de l'âge et de l'usage du bien.
          </p>
        </div>

        <div className="mt-14 grid lg:grid-cols-3 gap-6">
          {interventions.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className="group relative flex flex-col justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 min-h-[280px] transition-all hover:border-[var(--color-brand-blue)] hover:shadow-[0_20px_40px_-20px_rgba(36,73,106,0.15)]"
            >
              <div>
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                  {it.num}
                </span>
                <h3 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                  {it.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-muted)]">{it.desc}</p>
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
  )
}

/* ────────────────────── 06 — Professionnels ────────────────────── */

function Professionnels() {
  return (
    <section className="bg-[var(--color-stone)] border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">

          {/* LEFT — pitch + avantages + CTA */}
          <div className="lg:col-span-5">
            <SectionLabel number="006">Espace professionnels</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Un partenaire<br />
              <em>pour vos dossiers.</em>
            </UppercaseDisplay>
            <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              Quality'Diag accompagne les professionnels de l'immobilier et du bâtiment avec une offre
              dédiée : interlocuteur unique, gestion de volumes et réactivité garantie.
            </p>
            <ul className="mt-8 flex flex-col gap-3">
              {proAvantages.map((a) => (
                <li key={a} className="flex items-start gap-3 text-sm text-[var(--color-ink-muted)]">
                  <span className="mt-[3px] shrink-0 h-3.5 w-3.5 rounded-full border-2 border-[var(--color-brand-red)]" aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <AnimatedButton href="/professionnels" label="Devenir partenaire" hoverLabel="→ Voir l'offre" variant="fill" />
              <AnimatedButton
                href="tel:0160434829"
                label="01 60 43 48 29"
                icon={<Phone className="h-3.5 w-3.5" aria-hidden />}
                variant="outline"
              />
            </div>
          </div>

          {/* RIGHT — types de partenaires */}
          <div className="lg:col-span-7 lg:pt-1">
            <ul className="border-t border-[var(--color-border)]">
              {proTypes.map((t) => (
                <li key={t.num} className="flex items-center gap-6 py-5 border-b border-[var(--color-border)]">
                  <span className="font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums w-6 shrink-0">
                    {t.num}
                  </span>
                  <span className="font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                    {t.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 07 — Méthode ────────────────────── */

function Methode() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <SectionLabel number="007">Notre méthode</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Quatre étapes,<br />
              zéro <em>zone d&rsquo;ombre.</em>
            </UppercaseDisplay>
            <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              Une méthode structurée, tracée et documentée — de la qualification initiale à la remise des rapports.
            </p>
          </div>

          <ol className="lg:col-span-8 border-t border-[var(--color-border)]">
            {methode.map((step, idx) => (
              <li key={step.num} className="grid grid-cols-12 gap-6 py-8 border-b border-[var(--color-border)]">
                <span className="col-span-12 sm:col-span-2 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums">
                  Étape {step.num}
                </span>
                <div className="col-span-12 sm:col-span-10 flex gap-6">
                  <div className="shrink-0 mt-1">
                    <span
                      className="block h-6 w-6 rounded-full border-2"
                      style={{
                        borderColor: idx === 0 ? 'var(--color-brand-red)' : 'var(--color-brand-blue)',
                        background: idx === 0 ? 'var(--color-brand-red)' : 'transparent',
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-xl">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 06 — Implantations ────────────────────── */

function Implantations() {
  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="008">Implantations</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Un ancrage<br />
              <em>local et accessible.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              Quality'Diag intervient en Seine-et-Marne et en Île-de-France Est, depuis son agence de Serris.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {agences.map((a) => (
            <div key={a.slug} className="border border-[var(--color-border)] rounded-md bg-[var(--color-paper)] p-8">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <span className="qd-tech-label text-[var(--color-brand-red)]">Agence · 01</span>
                  <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                    {a.nom}
                  </h3>
                </div>
                <Link
                  href={`/agences/${a.slug}`}
                  className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
                >
                  Page locale
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
              <dl className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="qd-tech-label">Adresse</dt>
                  <dd className="mt-1 text-[var(--color-ink)]">{a.adresse}</dd>
                </div>
                <div>
                  <dt className="qd-tech-label">Téléphone</dt>
                  <dd className="mt-1">
                    <a href={`tel:${a.tel.replace(/\s/g, '')}`} className="text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]">
                      {a.tel}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="qd-tech-label">Horaires</dt>
                  <dd className="mt-1 text-[var(--color-ink)]">{a.horaires}</dd>
                </div>
                <div>
                  <dt className="qd-tech-label">Zone desservie</dt>
                  <dd className="mt-1 text-[var(--color-ink)]">{a.zone}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 09 — Avis clients ────────────────────── */

function AvisClients() {
  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="009">Avis clients</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              La confiance de<br />
              <em>nos clients.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <div className="flex items-center gap-5">
              <div>
                <span className="font-[family-name:var(--font-space-grotesk)] text-5xl font-bold text-[var(--color-brand-blue)] leading-none">
                  5,0
                </span>
                <div className="flex gap-0.5 mt-2" aria-label="5 étoiles sur 5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className="text-[var(--color-brand-red)] text-base leading-none" aria-hidden>★</span>
                  ))}
                </div>
              </div>
              <div className="border-l border-[var(--color-border)] pl-5">
                <p className="text-sm text-[var(--color-ink-muted)] leading-snug">
                  <span className="font-medium text-[var(--color-ink)]">Google My Business</span><br />
                  Avis vérifiés
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {avisClients.map((avis, i) => (
            <div key={i} className="border border-[var(--color-border)] bg-white p-8 flex flex-col gap-5">
              <div className="flex gap-0.5" aria-label={`${avis.note} étoiles`}>
                {[1, 2, 3, 4, 5].map((j) => (
                  <span
                    key={j}
                    className={j <= avis.note ? 'text-[var(--color-brand-red)]' : 'text-[var(--color-border)]'}
                    aria-hidden
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-ink)] flex-1">
                «&nbsp;{avis.commentaire}&nbsp;»
              </p>
              <div className="border-t border-[var(--color-border)] pt-4 flex items-end justify-between">
                <div>
                  <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)] block">
                    {avis.prenom}
                  </span>
                  <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                    {avis.ville} · {avis.date}
                  </span>
                </div>
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                  {avis.source}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 08 — Pourquoi Quality'Diag ? ────────────────────── */

const pourquois = [
  {
    icon: Award,
    title: 'Expertise',
    desc: 'Diagnostiqueurs formés et certifiés, avec une maîtrise approfondie des réglementations en vigueur.',
  },
  {
    icon: Shield,
    title: 'Certifications',
    desc: "Certification COFRAC, assurance professionnelle, habilitations à jour — rien n'est laissé au hasard.",
  },
  {
    icon: CheckCircle,
    title: 'Qualité de service',
    desc: 'Rapports lisibles, structurés et pédagogiques, prêts à être transmis à vos interlocuteurs sans délai.',
  },
  {
    icon: MapPin,
    title: 'Proximité régionale',
    desc: 'Cabinet ancré en Seine-et-Marne, intervenants locaux réactifs qui connaissent votre territoire.',
  },
  {
    icon: Clock,
    title: 'Disponibilité',
    desc: 'Prise en charge rapide, planification selon vos délais notariaux ou locatifs, disponible 6 j/7.',
  },
  {
    icon: Users,
    title: 'Accompagnement',
    desc: 'Du devis initial à la remise des rapports, un suivi personnalisé et rigoureux à chaque étape.',
  },
]

function PourquoiQD() {
  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="008">Pourquoi Quality&rsquo;Diag ?</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              La valeur d&rsquo;un cabinet<br />
              <em>qui s&rsquo;engage.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base leading-relaxed text-[var(--color-ink-muted)] max-w-md">
              Choisir Quality&rsquo;Diag, c&rsquo;est choisir un prestataire certifié, local et disponible,
              qui met la rigueur technique au service de votre projet immobilier.
            </p>
          </div>
        </div>

        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border)]">
          {pourquois.map((p) => (
            <li key={p.title} className="bg-[var(--color-paper)] p-8 flex flex-col gap-4">
              <p.icon className="h-6 w-6 text-[var(--color-brand-red)] shrink-0" strokeWidth={1.5} />
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)]">
                {p.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">{p.desc}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <AnimatedButton href="/le-cabinet" label="Découvrir le cabinet" variant="outline" />
          <AnimatedButton href="/devis" label="Obtenir mon devis" hoverLabel="→ Lancer le simulateur" variant="fill" pixelReveal />
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 08 — Actualités ────────────────────── */

function Actualites() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <SectionLabel number="011">Conseils & actualités</SectionLabel>
            <UppercaseDisplay as="h2" scale="l" className="mt-5">
              Comprendre<br />
              <em>la réglementation.</em>
            </UppercaseDisplay>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <Link
              href="/conseils"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
            >
              Toutes les actualités
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {actualites.map((a) => (
            <Link
              key={a.slug}
              href={`/conseils/${a.slug}`}
              className="group flex flex-col gap-4 border-t border-[var(--color-brand-blue)] pt-6 transition-opacity hover:opacity-90"
            >
              <div className="flex items-center gap-3 text-[11px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.2em]">
                <span className="text-[var(--color-brand-red)]">{a.categorie}</span>
                <span className="h-[1px] w-4 bg-[var(--color-border)]" />
                <span className="text-[var(--color-ink-muted)]">{a.date}</span>
              </div>
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)] leading-snug">
                {a.titre}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">{a.extrait}</p>
              <span className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-3 transition-all">
                Lire l'article
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── 13 — CTA final ────────────────────── */

function FinalCTA() {
  return (
    <section className="bg-[var(--color-brand-blue)] text-[var(--color-paper)] relative overflow-hidden">
      <div className="qd-blueprint-grid absolute inset-0 opacity-10 pointer-events-none" aria-hidden />
      <div className="qd-container relative py-24 lg:py-28 text-center">
        <SectionLabel number="013" variant="paper" className="!justify-center">
          On commence
        </SectionLabel>
        <UppercaseDisplay as="h2" scale="xxl" className="mt-8 !text-[var(--color-paper)] max-w-5xl mx-auto">
          Votre projet immobilier<br />
          <em style={{ color: 'var(--color-brand-red)' }}>commence ici.</em>
        </UppercaseDisplay>
        <p className="mt-6 max-w-xl mx-auto text-[rgba(243,241,236,0.78)] leading-relaxed">
          Décrivez votre bien et votre projet — nous vous recontactons rapidement avec une proposition adaptée.
        </p>
        <div className="mt-12 flex flex-wrap justify-center items-stretch gap-3">
          <AnimatedButton
            href="/devis"
            label="Obtenir mon devis"
            hoverLabel="→ Lancer le simulateur"
            variant="fill"
            pixelReveal
          />
          <AnimatedButton
            href="tel:0160434829"
            label="01 60 43 48 29"
            hoverLabel="Appeler le cabinet"
            icon={<Phone className="h-3.5 w-3.5" aria-hidden />}
            variant="ghost"
          />
        </div>
      </div>
    </section>
  )
}
