'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Home,
  Key,
  Wrench,
  ChevronRight,
  Zap,
  Shield,
  FileText,
  Clock,
  MapPin,
  Star,
  ChevronDown,
  Check,
  BarChart2,
  AlertTriangle,
  Droplets,
  Bug,
  Flame,
  Ruler,
  Activity,
  FileSearch,
} from 'lucide-react'

// ─── Diagnostics grid data ───────────────────────────────────────
const diagGrid = [
  {
    slug: 'dpe',
    name: 'DPE',
    description: 'Évaluation énergétique — classe A à G',
    color: '#21B8A8',
    Icon: BarChart2,
  },
  {
    slug: 'amiante',
    name: 'Amiante',
    description: 'Détection dans les constructions avant 1997',
    color: '#1769AA',
    Icon: AlertTriangle,
  },
  {
    slug: 'plomb',
    name: 'Plomb (CREP)',
    description: "Risque d'exposition au plomb (avant 1949)",
    color: '#10243A',
    Icon: Droplets,
  },
  {
    slug: 'termites',
    name: 'Termites',
    description: 'Insectes xylophages — zones à risque',
    color: '#21B8A8',
    Icon: Bug,
  },
  {
    slug: 'gaz',
    name: 'Gaz',
    description: 'Sécurité des installations de gaz',
    color: '#1769AA',
    Icon: Flame,
  },
  {
    slug: 'electricite',
    name: 'Électricité',
    description: 'Conformité des installations électriques',
    color: '#10243A',
    Icon: Zap,
  },
  {
    slug: 'loi-carrez',
    name: 'Loi Carrez',
    description: 'Mesurage des lots en copropriété',
    color: '#21B8A8',
    Icon: Ruler,
  },
  {
    slug: 'audit-energetique',
    name: 'Audit énergétique',
    description: 'Scénarios de rénovation pour passoires thermiques',
    color: '#1769AA',
    Icon: Activity,
  },
  {
    slug: 'erp',
    name: 'ERP',
    description: 'Risques naturels, miniers et technologiques',
    color: '#10243A',
    Icon: FileSearch,
  },
]

// ─── FAQ data ────────────────────────────────────────────────────
const faqs = [
  {
    question: 'Quels diagnostics sont obligatoires pour vendre ?',
    answer:
      "Pour la vente d'un bien, les diagnostics obligatoires dépendent de l'ancienneté, de la localisation et des équipements du bien. En règle générale, sont requis : le DPE, le diagnostic amiante (avant 1997), le CREP (avant 1949), l'état de l'installation gaz et électricité (si > 15 ans), le diagnostic termites (selon la commune) et l'ERP. Notre équipe constitue avec vous votre dossier complet.",
  },
  {
    question: "Quelle est la durée de validité d'un DPE ?",
    answer:
      "Le DPE est valable 10 ans. Toutefois, si des travaux importants modifiant la performance énergétique ont été réalisés entre-temps, il est conseillé d'en faire réaliser un nouveau pour refléter les améliorations apportées.",
  },
  {
    question: 'Intervenez-vous en urgence ?',
    answer:
      'Oui, nous proposons des interventions en urgence selon nos disponibilités. Contactez-nous par téléphone au 01 60 43 48 29 pour connaître les créneaux disponibles. Nous faisons notre maximum pour répondre aux délais liés à une signature imminente.',
  },
  {
    question: 'Comment obtenir un devis ?',
    answer:
      "Vous pouvez obtenir un devis en quelques minutes via notre simulateur en ligne. Décrivez votre bien, indiquez votre projet et vos coordonnées — notre équipe vous recontacte rapidement avec une proposition adaptée. Vous pouvez aussi nous appeler directement au 01 60 43 48 29.",
  },
  {
    question: 'Quels secteurs géographiques couvrez-vous ?',
    answer:
      "Quality'Diag intervient principalement en Seine-et-Marne (77) et dans les départements limitrophes. Nous couvrons notamment Serris, Bussy-Saint-Georges, Chessy, Meaux, Chelles, Lagny-sur-Marne, Torcy, Montévrain et toute la zone Marne-la-Vallée. N'hésitez pas à nous contacter pour toute autre localisation.",
  },
]

// ─── Testimonials ────────────────────────────────────────────────
const testimonials = [
  {
    name: 'Sophie M.',
    initials: 'SM',
    role: "Vente d'appartement à Bussy-Saint-Georges",
    text: 'Intervention rapide, rapport très clair et bien expliqué. Les délais ont été parfaitement respectés avant notre signature chez le notaire.',
    stars: 5,
  },
  {
    name: 'Laurent D.',
    initials: 'LD',
    role: 'Propriétaire bailleur à Chessy',
    text: "Très professionnel et réactif. J'ai obtenu tous mes diagnostics en 48h. Je recommande sans hésiter pour une mise en location.",
    stars: 5,
  },
  {
    name: 'Isabelle V.',
    initials: 'IV',
    role: 'Projet travaux à Meaux',
    text: 'Repérage amiante avant travaux réalisé dans les délais, avec un rapport détaillé et des explications claires sur les préconisations.',
    stars: 5,
  },
]

// ─── Cities ──────────────────────────────────────────────────────
const cities = [
  'Serris',
  'Bussy-Saint-Georges',
  'Chessy',
  'Meaux',
  'Chelles',
  'Lagny-sur-Marne',
  'Torcy',
  'Montévrain',
  'Marne-la-Vallée',
]

function citySlug(city: string) {
  return city
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// ─── FAQ Accordion item ──────────────────────────────────────────
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        className="w-full flex items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] focus-visible:ring-offset-2 rounded-sm"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span
          className="font-medium text-[#10243A]"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          {question}
        </span>
        <ChevronDown
          className={`h-5 w-5 text-[#1769AA] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-in-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden min-h-0">
          <div className="pb-5 text-sm leading-relaxed text-gray-600">{answer}</div>
        </div>
      </div>
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="min-h-screen">

      {/* ═══════════════════════════════ HERO ═══════════════════════════════ */}
      <section
        className="relative overflow-hidden py-20 lg:py-32"
        style={{ backgroundColor: '#10243A' }}
      >
        <div
          className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: '#21B8A8' }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/4 h-64 w-64 rounded-full opacity-10 blur-3xl"
          style={{ backgroundColor: '#1769AA' }}
        />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white lg:text-5xl xl:text-6xl">
                Votre diagnostic immobilier,{' '}
                <span style={{ color: '#21B8A8' }}>en toute confiance.</span>
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-blue-200">
                Vente, location, travaux : Quality&apos;Diag vous accompagne avec des diagnostics
                fiables, une équipe réactive et un suivi simplifié.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/devis"
                  className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21B8A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10243A]"
                  style={{ backgroundColor: '#21B8A8', color: '#10243A' }}
                >
                  Obtenir mon devis
                </Link>
                <Link
                  href="/diagnostics"
                  className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10243A]"
                >
                  Découvrir nos diagnostics
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap gap-8">
                {[
                  { Icon: Shield, label: 'Expertise certifiée', sub: 'Certifié & assuré' },
                  { Icon: Clock, label: 'Prise de RDV rapide', sub: 'Sous 48h' },
                  { Icon: FileText, label: 'Rapports détaillés', sub: 'Remis rapidement' },
                ].map(({ Icon, label, sub }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'rgba(33,184,168,0.15)' }}
                    >
                      <Icon className="h-5 w-5" style={{ color: '#21B8A8' }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{label}</p>
                      <p className="text-xs" style={{ color: 'rgba(147,197,253,0.85)' }}>{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side — first testimonial + credentials */}
            <div className="hidden lg:block">
              <div
                className="rounded-2xl p-7"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div className="flex gap-0.5 mb-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-blue-100 text-sm leading-relaxed mb-6">
                  &ldquo;Intervention rapide, rapport très clair et bien expliqué. Les délais ont
                  été parfaitement respectés avant notre signature chez le notaire.&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white"
                    style={{ backgroundColor: '#1769AA' }}
                  >
                    SM
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">Sophie M.</p>
                    <p className="text-xs" style={{ color: 'rgba(147,197,253,0.85)' }}>
                      Vente d&apos;appartement à Bussy-Saint-Georges
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-6 space-y-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  {[
                    'Diagnostiqueur certifié',
                    'Assuré en responsabilité civile professionnelle',
                    'Basé en Seine-et-Marne',
                  ].map((cred) => (
                    <div key={cred} className="flex items-center gap-3">
                      <div
                        className="h-5 w-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'rgba(33,184,168,0.2)' }}
                      >
                        <Check className="h-3 w-3" style={{ color: '#21B8A8' }} />
                      </div>
                      <span className="text-sm text-blue-100">{cred}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ VOTRE PROJET ═══════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
              Quel est votre projet ?
            </h2>
            <p className="mt-4 text-base text-gray-600 max-w-xl mx-auto">
              Chaque situation immobilière a ses spécificités. Choisissez votre projet pour
              connaître les diagnostics adaptés.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Link
              href="/devis?projet=vente"
              className="group relative rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-lg hover:border-[#1769AA]/30 transition-all duration-200"
            >
              <div
                className="mb-5 h-14 w-14 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#EBF3FB' }}
              >
                <Home className="h-7 w-7" style={{ color: '#1769AA' }} />
              </div>
              <h3 className="text-xl font-bold text-[#10243A] mb-3">Je vends un bien</h3>
              <p className="text-sm leading-relaxed text-gray-600 mb-5">
                Constituez votre Dossier de Diagnostics Techniques (DDT) complet avant la signature
                du compromis de vente.
              </p>
              <span
                className="inline-flex items-center gap-1 text-sm font-semibold transition-colors group-hover:text-[#10243A]"
                style={{ color: '#1769AA' }}
              >
                Simuler mon devis
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/devis?projet=location"
              className="group relative rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-lg hover:border-[#21B8A8]/30 transition-all duration-200"
            >
              <div
                className="mb-5 h-14 w-14 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#E6F7F6' }}
              >
                <Key className="h-7 w-7" style={{ color: '#21B8A8' }} />
              </div>
              <h3 className="text-xl font-bold text-[#10243A] mb-3">Je mets en location</h3>
              <p className="text-sm leading-relaxed text-gray-600 mb-5">
                Mettez votre bien en location en conformité avec la réglementation. DPE, classe
                énergie dans les annonces.
              </p>
              <span
                className="inline-flex items-center gap-1 text-sm font-semibold transition-colors group-hover:text-[#10243A]"
                style={{ color: '#21B8A8' }}
              >
                Simuler mon devis
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/devis?projet=travaux"
              className="group relative rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-lg hover:border-[#263445]/30 transition-all duration-200"
            >
              <div
                className="mb-5 h-14 w-14 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#F0F2F4' }}
              >
                <Wrench className="h-7 w-7" style={{ color: '#263445' }} />
              </div>
              <h3 className="text-xl font-bold text-[#10243A] mb-3">
                J&apos;ai un projet de travaux
              </h3>
              <p className="text-sm leading-relaxed text-gray-600 mb-5">
                Identifiez la présence d&apos;amiante ou de plomb avant d&apos;engager des travaux
                pour protéger les occupants et les artisans.
              </p>
              <span
                className="inline-flex items-center gap-1 text-sm font-semibold transition-colors group-hover:text-[#10243A]"
                style={{ color: '#263445' }}
              >
                Simuler mon devis
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ NOS DIAGNOSTICS ════════════════════════════ */}
      <section className="py-20" style={{ backgroundColor: '#F4F6F8' }}>
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">Nos diagnostics</h2>
            <p className="mt-4 text-base text-gray-600 max-w-2xl mx-auto">
              De la performance énergétique à la détection de substances dangereuses, nous couvrons
              l&apos;ensemble des diagnostics réglementaires.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {diagGrid.map((diag) => (
              <Link
                key={diag.slug}
                href={`/diagnostics/${diag.slug}`}
                className="group flex items-start gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 hover:shadow-md hover:ring-[#1769AA]/20 transition-all duration-200"
              >
                <div
                  className="h-10 w-10 rounded-lg shrink-0 flex items-center justify-center mt-0.5"
                  style={{ backgroundColor: diag.color + '1A' }}
                >
                  <diag.Icon className="h-5 w-5" style={{ color: diag.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[#10243A] mb-1">{diag.name}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{diag.description}</p>
                  <span
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium transition-all group-hover:gap-1.5"
                    style={{ color: '#1769AA' }}
                  >
                    En savoir plus
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/diagnostics"
              className="inline-flex items-center gap-2 rounded-lg border border-[#1769AA] px-6 py-3 text-sm font-semibold text-[#1769AA] hover:bg-[#1769AA] hover:text-white transition-colors"
            >
              Voir tous nos diagnostics
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════ COMMENT ÇA MARCHE ══════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
              Comment ça marche ?
            </h2>
            <p className="mt-4 text-base text-gray-600">
              Un process simple et transparent, de votre demande à la remise du rapport.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Décrivez votre bien',
                desc: 'Renseignez les caractéristiques de votre bien : type, surface, année de construction.',
              },
              {
                step: '02',
                title: 'Indiquez votre projet',
                desc: 'Vente, location ou travaux — nous identifions les diagnostics adaptés à votre situation.',
              },
              {
                step: '03',
                title: 'Recevez votre devis',
                desc: 'Notre équipe vous contacte rapidement avec une proposition personnalisée.',
              },
              {
                step: '04',
                title: 'On intervient chez vous',
                desc: 'Nous intervenons à la date convenue et vous remettons votre rapport sous 48h.',
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white mb-5"
                  style={{
                    backgroundColor: '#1769AA',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-[#10243A] mb-3">{item.title}</h3>
                <p className="text-sm leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ POURQUOI QUALITY'DIAG ═══════════════════════ */}
      <section className="py-20" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-16 lg:grid-cols-[2fr,3fr] items-start">

            {/* Left: statement + CTA */}
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-white lg:text-4xl">
                Pourquoi Quality&apos;Diag ?
              </h2>
              <p className="mt-5 text-blue-200 text-base leading-relaxed">
                Expertise certifiée, ancrage local et réactivité — le triptyque d&apos;un
                diagnostic immobilier réalisé dans les règles de l&apos;art.
              </p>
              <Link
                href="/devis"
                className="mt-8 inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#21B8A8', color: '#10243A' }}
              >
                Obtenir mon devis
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right: feature list with dividers */}
            <div className="divide-y divide-white/10">
              {[
                {
                  Icon: MapPin,
                  title: 'Proximité locale',
                  desc: 'Basé à Serris, au cœur de la Seine-et-Marne. Nous connaissons votre territoire et ses spécificités.',
                },
                {
                  Icon: Shield,
                  title: 'Experts certifiés',
                  desc: 'Diagnostiqueurs certifiés et assurés en responsabilité civile professionnelle. Gage de fiabilité et de conformité.',
                },
                {
                  Icon: FileText,
                  title: 'Rapports détaillés',
                  desc: 'Des rapports clairs, pédagogiques et remis rapidement. Vous comprenez vos obligations et les enjeux.',
                },
                {
                  Icon: Zap,
                  title: 'Réactivité garantie',
                  desc: "Prise de rendez-vous sous 48h, rapport remis rapidement. Idéal pour respecter vos délais de signature.",
                },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex gap-5 py-7">
                  <div
                    className="mt-0.5 h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'rgba(33,184,168,0.12)',
                      border: '1px solid rgba(33,184,168,0.2)',
                    }}
                  >
                    <Icon className="h-4.5 w-4.5" style={{ color: '#21B8A8' }} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white mb-1.5">{title}</h3>
                    <p className="text-sm leading-relaxed text-blue-200">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════ ZONE D'INTERVENTION ═════════════════════════ */}
      <section id="zones" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
              Notre zone d&apos;intervention
            </h2>
            <p className="mt-4 text-base text-gray-600 max-w-xl mx-auto">
              Quality&apos;Diag intervient en Seine-et-Marne et dans les communes environnantes.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {cities.map((city) => (
              <Link
                key={city}
                href={`/diagnostics/${citySlug(city)}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#1769AA]/20 bg-[#F4F6F8] px-5 py-2 text-sm font-medium text-[#263445] hover:bg-[#1769AA] hover:text-white hover:border-[#1769AA] transition-colors"
              >
                <MapPin className="h-3.5 w-3.5" />
                {city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════ TÉMOIGNAGES ═══════════════════════════ */}
      <section id="temoignages" className="py-20" style={{ backgroundColor: '#F4F6F8' }}>
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
              Ce que disent nos clients
            </h2>
            <p className="mt-4 text-base text-gray-600">
              Ils nous ont fait confiance pour leurs diagnostics immobiliers.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-gray-100"
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-gray-700 mb-6">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white"
                    style={{ backgroundColor: '#1769AA' }}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-[#10243A] text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════ FAQ ═══════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
              Questions fréquentes
            </h2>
            <p className="mt-4 text-base text-gray-600">
              Toutes vos questions sur les diagnostics immobiliers.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white px-6 shadow-sm">
            {faqs.map((faq) => (
              <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════ CTA FINAL ════════════════════════════ */}
      <section className="py-20" style={{ backgroundColor: '#1769AA' }}>
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white lg:text-4xl">
            Vous avez un projet immobilier ?<br />
            Parlons-en.
          </h2>
          <p className="mt-5 text-lg text-blue-100">
            Obtenez votre devis personnalisé en quelques minutes. Notre équipe vous recontacte
            rapidement.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/devis"
              className="inline-flex items-center rounded-lg px-8 py-3.5 text-sm font-semibold text-[#10243A] transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#21B8A8' }}
            >
              Demander un devis
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-lg border border-white/40 px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 hover:border-white/60"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
