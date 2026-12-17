import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, ArrowRight, Phone, MapPin, CheckCircle2 } from 'lucide-react'
import type { Metadata } from 'next'
import { apiGet } from '@/lib/api-client'
import { JsonLd, breadcrumb } from '@/lib/jsonld'

interface CityDto {
  id: string
  slug: string
  name: string
  postalCode?: string
  department?: string
  lat?: number
  lng?: number
  isActive: boolean
  sortOrder: number
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

async function getCities(): Promise<CityDto[]> {
  const res = await apiGet<ApiResponse<CityDto[]>>('/api/cms/cities')
  if (!res.ok || !res.data) return []
  const body = res.data as ApiResponse<CityDto[]>
  return body.success ? body.data : []
}

type Props = { params: Promise<{ ville: string }> }

export async function generateStaticParams() {
  const cities = await getCities()
  return cities.filter((c) => c.isActive).map((c) => ({ ville: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ville } = await params
  const cities = await getCities()
  const city = cities.find((c) => c.slug === ville)
  if (!city) return { title: 'Diagnostic immobilier' }
  return {
    title: `Diagnostic immobilier ${city.name} (${city.postalCode ?? city.department}) — Quality'Diag`,
    description: `Besoin d'un diagnostic immobilier à ${city.name} ? Quality'Diag intervient rapidement : DPE, amiante, plomb, électricité, gaz. Devis gratuit en ligne.`,
    openGraph: {
      title: `Diagnostic immobilier à ${city.name} — Quality'Diag`,
      description: `Diagnostics certifiés à ${city.name}. DPE, amiante, plomb, électricité, gaz et bien plus. Résultats sous 48h.`,
    },
  }
}

const prestations = [
  { name: 'DPE', desc: 'Diagnostic de performance énergétique obligatoire pour vente et location', slug: 'dpe' },
  { name: 'Amiante', desc: 'Repérage des matériaux amiantés dans les bâtiments antérieurs à 1997', slug: 'amiante' },
  { name: 'Plomb', desc: "Constat de risque d'exposition au plomb (CREP) pour les logements avant 1949", slug: 'plomb' },
  { name: 'Électricité', desc: "État de l'installation électrique intérieure pour les installations de plus de 15 ans", slug: 'electricite' },
  { name: 'Gaz', desc: "État de l'installation intérieure de gaz pour les installations de plus de 15 ans", slug: 'gaz' },
  { name: 'Termites', desc: 'Repérage des termites et autres insectes xylophages selon les zones à risque', slug: 'termites' },
]

export default async function VillePage({ params }: Props) {
  const { ville } = await params
  const cities = await getCities()
  const city = cities.find((c) => c.slug === ville)
  if (!city || !city.isActive) notFound()

  const mapsUrl = city.lat && city.lng
    ? `https://www.google.com/maps/search/diagnostic+immobilier+${encodeURIComponent(city.name)}/@${city.lat},${city.lng},13z`
    : `https://www.google.com/maps/search/diagnostic+immobilier+${encodeURIComponent(city.name)}`

  const faqs = [
    {
      q: `Quel est le délai d'intervention pour un diagnostic immobilier à ${city.name} ?`,
      a: `Quality'Diag intervient généralement sous 24 à 72h à ${city.name}. Pour les urgences avant signature, contactez-nous directement au 01 60 43 48 29.`,
    },
    {
      q: `Quels diagnostics sont obligatoires pour vendre un bien à ${city.name} ?`,
      a: `Pour une vente à ${city.name}, le DDT (Dossier de Diagnostic Technique) comprend obligatoirement : DPE, amiante (si avant 1997), plomb (si avant 1949), électricité et gaz (si plus de 15 ans), et ERP. Quality'Diag vous accompagne pour l'ensemble de ces diagnostics.`,
    },
    {
      q: `Quality'Diag intervient-il dans toute la région de ${city.name} ?`,
      a: `Oui, nos diagnostiqueurs certifiés interviennent à ${city.name} et dans les communes environnantes de Seine-et-Marne. Contactez-nous pour vérifier la disponibilité dans votre secteur.`,
    },
    {
      q: `Comment obtenir un devis pour un diagnostic immobilier à ${city.name} ?`,
      a: `Remplissez notre formulaire en ligne en 3 minutes : indiquez le type de bien, sa surface et l'adresse. Vous recevez votre devis sous 1h en jours ouvrés.`,
    },
  ]

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Diagnostic immobilier par ville', url: '/diagnostic-immobilier' },
          { name: city.name, url: `/diagnostic-immobilier/${city.slug}` },
        ])}
      />

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden qd-bg-paper">
        <div className="qd-blueprint-grid absolute inset-0 opacity-50 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20 lg:pb-24">

          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-[var(--color-brand-blue)] transition-colors">Villes</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">{city.name}</span>
          </nav>

          <div className="mt-10 lg:mt-14 max-w-3xl">
            <div className="inline-flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-6 border border-[var(--color-border)] px-3 py-1.5">
              <MapPin className="h-3 w-3" />
              {city.postalCode ? `${city.postalCode} ` : ''}{city.department ?? 'Seine-et-Marne'}
            </div>

            <h1 className="qd-editorial-title">
              Diagnostic immobilier<br />
              <span className="text-[var(--color-brand-red)]">{city.name}.</span>
            </h1>

            <p className="qd-editorial-lead mt-8 max-w-2xl">
              Diagnostiqueurs certifiés intervenant à {city.name} et ses environs.
              DPE, amiante, plomb, électricité, gaz — résultats remis sous 48h, devis gratuit en ligne.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href={`/devis?ville=${encodeURIComponent(city.name)}`}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] transition-colors"
              >
                Devis gratuit à {city.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="tel:0160434829"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4" />
                01 60 43 48 29
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Prestations ─── */}
      <section className="border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <div className="flex items-start justify-between gap-8 mb-12 flex-wrap">
            <div>
              <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-3">
                Prestations — {city.name}
              </p>
              <h2 className="font-[family-name:var(--font-space-grotesk)] font-black uppercase text-2xl lg:text-3xl tracking-tight text-[var(--color-ink)]">
                Diagnostics disponibles
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px border border-[var(--color-border)] bg-[var(--color-border)]">
            {prestations.map((p) => (
              <Link
                key={p.slug}
                href={`/diagnostics/${p.slug}`}
                className="group bg-[var(--color-paper)] p-6 hover:bg-[var(--color-brand-blue)] transition-colors duration-200"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 text-[var(--color-brand-red)] group-hover:text-white flex-shrink-0 transition-colors" />
                  <div>
                    <p className="font-[family-name:var(--font-space-grotesk)] font-bold uppercase text-sm tracking-tight text-[var(--color-ink)] group-hover:text-white transition-colors">
                      {p.name}
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)] group-hover:text-[rgba(255,255,255,0.7)] transition-colors leading-snug">
                      {p.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-red)] group-hover:text-white transition-colors">
                  Voir le diagnostic
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA devis ─── */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-brand-blue)]">
        <div className="qd-container py-14 lg:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[rgba(255,255,255,0.5)] mb-4">
              Intervention rapide
            </p>
            <h2 className="font-[family-name:var(--font-space-grotesk)] font-black uppercase text-2xl lg:text-3xl tracking-tight text-white mb-6">
              Votre diagnostic à {city.name}<br />sous 48h.
            </h2>
            <p className="text-[rgba(255,255,255,0.7)] text-sm leading-relaxed mb-8 max-w-md mx-auto">
              Obtenez votre devis en ligne en 3 minutes. Un diagnostiqueur certifié intervient directement à votre adresse à {city.name}.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                href={`/devis?ville=${encodeURIComponent(city.name)}`}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] transition-colors"
              >
                Obtenir mon devis gratuit
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(255,255,255,0.3)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors"
              >
                <MapPin className="h-4 w-4" />
                Voir sur la carte
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ locale ─── */}
      <section className="border-t border-[var(--color-border)]">
        <div className="qd-container py-16 lg:py-20">
          <div className="max-w-2xl mx-auto">
            <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-3">
              FAQ — {city.name}
            </p>
            <h2 className="font-[family-name:var(--font-space-grotesk)] font-black uppercase text-2xl tracking-tight text-[var(--color-ink)] mb-10">
              Questions fréquentes
            </h2>

            <div className="divide-y divide-[var(--color-border)]">
              {faqs.map((faq, i) => (
                <details key={i} className="group py-5">
                  <summary className="flex items-start justify-between gap-4 cursor-pointer list-none">
                    <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-sm text-[var(--color-ink)] leading-snug">
                      {faq.q}
                    </span>
                    <span className="mt-0.5 flex-shrink-0 font-[family-name:var(--font-plex-mono)] text-[var(--color-ink-muted)] group-open:rotate-45 transition-transform duration-200 text-lg leading-none">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
