import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, Clock, FileText, CheckCircle2 } from 'lucide-react'
import { diagnostics } from '@/data/diagnostics'
import { DiagnosticFaq } from '@/components/DiagnosticFaq'
import type { Metadata } from 'next'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return diagnostics.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const diag = diagnostics.find((d) => d.slug === slug)
  return {
    title: diag ? `${diag.name} — Diagnostic immobilier` : 'Diagnostic immobilier',
    description: diag?.shortDescription,
  }
}

const categoryLabels: Record<string, string> = {
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Énergie',
  technique: 'Technique',
}

const categoryColors: Record<string, string> = {
  vente: '#1769AA',
  location: '#21B8A8',
  travaux: '#263445',
  energie: '#E07B00',
  technique: '#6B7280',
}

export default async function DiagnosticPage({ params }: Props) {
  const { slug } = await params
  const diag = diagnostics.find((d) => d.slug === slug)
  if (!diag) notFound()

  const color = categoryColors[diag.category] ?? '#1769AA'

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-14 lg:py-20" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-7xl px-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-blue-300 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/diagnostics" className="hover:text-white transition-colors">Nos diagnostics</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">{diag.name}</span>
          </nav>

          <div className="flex items-start gap-4 mb-5">
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: color + '30', color: '#fff' }}
            >
              {categoryLabels[diag.category]}
            </span>
          </div>

          <h1
            className="text-4xl font-bold text-white lg:text-5xl"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            {diag.name}
          </h1>
          <p className="mt-5 text-lg text-blue-200 max-w-2xl">
            {diag.shortDescription}
          </p>

          {/* Quick info pills */}
          <div className="mt-8 flex flex-wrap gap-4">
            <div
              className="flex items-center gap-2 rounded-lg px-4 py-2.5"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
            >
              <Clock className="h-4 w-4" style={{ color: '#21B8A8' }} />
              <span className="text-sm text-blue-200">Durée : {diag.duration}</span>
            </div>
            {diag.validity && (
              <div
                className="flex items-center gap-2 rounded-lg px-4 py-2.5"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
              >
                <FileText className="h-4 w-4" style={{ color: '#21B8A8' }} />
                <span className="text-sm text-blue-200">Validité : {diag.validity}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-3">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Full description */}
              <div>
                <h2
                  className="text-2xl font-bold text-[#10243A] mb-5"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  À quoi sert ce diagnostic ?
                </h2>
                <p className="text-gray-700 leading-relaxed">{diag.fullDescription}</p>
              </div>

              {/* Use cases */}
              <div>
                <h2
                  className="text-2xl font-bold text-[#10243A] mb-5"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Dans quels cas est-il nécessaire ?
                </h2>
                <ul className="space-y-3">
                  {diag.useCases.map((uc) => (
                    <li key={uc} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#21B8A8' }} />
                      <span className="text-gray-700 text-sm leading-relaxed">{uc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Duration & validity */}
              <div>
                <h2
                  className="text-2xl font-bold text-[#10243A] mb-5"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Durée et validité
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div
                    className="rounded-xl p-5"
                    style={{ backgroundColor: '#F4F6F8' }}
                  >
                    <Clock className="h-5 w-5 mb-2" style={{ color: '#1769AA' }} />
                    <p className="text-sm font-semibold text-[#10243A] mb-1">Durée de l&apos;intervention</p>
                    <p className="text-sm text-gray-600">{diag.duration}</p>
                  </div>
                  <div
                    className="rounded-xl p-5"
                    style={{ backgroundColor: '#F4F6F8' }}
                  >
                    <FileText className="h-5 w-5 mb-2" style={{ color: '#1769AA' }} />
                    <p className="text-sm font-semibold text-[#10243A] mb-1">Durée de validité</p>
                    <p className="text-sm text-gray-600">
                      {diag.validity ?? 'Non applicable — se renseigner lors du devis'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Déroulement */}
              <div>
                <h2
                  className="text-2xl font-bold text-[#10243A] mb-5"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Déroulement de l&apos;intervention
                </h2>
                <div className="space-y-4">
                  {[
                    { step: '1', text: "Notre diagnostiqueur prend contact avec vous pour convenir d'un rendez-vous à votre convenance." },
                    { step: '2', text: "Le jour J, il se présente à votre domicile et réalise l'ensemble des mesures et contrôles nécessaires." },
                    { step: '3', text: "Un rapport complet et détaillé vous est remis dans les délais convenus, généralement sous 48h." },
                    { step: '4', text: "Notre équipe reste disponible pour répondre à vos questions sur le contenu du rapport." },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-4">
                      <span
                        className="h-7 w-7 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 mt-0.5"
                        style={{ backgroundColor: '#1769AA' }}
                      >
                        {item.step}
                      </span>
                      <p className="text-sm leading-relaxed text-gray-700 pt-0.5">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ — client component */}
              <DiagnosticFaq faqs={diag.faqs} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Documents card */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3
                  className="font-bold text-[#10243A] mb-4"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Documents à préparer
                </h3>
                <ul className="space-y-2.5">
                  {diag.requiredDocuments.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: '#21B8A8' }} />
                      <span className="text-sm text-gray-600">{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA card */}
              <div
                className="rounded-2xl p-6 text-white"
                style={{ backgroundColor: '#10243A' }}
              >
                <h3
                  className="font-bold text-white mb-3"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Besoin d&apos;un {diag.name} ?
                </h3>
                <p className="text-sm text-blue-200 mb-5 leading-relaxed">
                  Obtenez votre devis personnalisé en quelques minutes. Notre équipe vous recontacte rapidement.
                </p>
                <Link
                  href={`/devis?diag=${diag.slug}`}
                  className="block w-full text-center rounded-lg py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#21B8A8', color: '#10243A' }}
                >
                  Demander un devis
                </Link>
                <a
                  href="tel:0160434829"
                  className="mt-3 block w-full text-center rounded-lg border border-white/20 py-3 text-sm font-medium text-blue-200 hover:border-white/40 hover:text-white transition-colors"
                >
                  01 60 43 48 29
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
