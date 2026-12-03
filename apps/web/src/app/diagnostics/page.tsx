'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Filter } from 'lucide-react'
import { diagnostics, type Diagnostic } from '@/data/diagnostics'

type Category = 'all' | Diagnostic['category']

const categoryLabels: Record<Category, string> = {
  all: 'Tous',
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Énergie',
  technique: 'Technique',
}

const categoryColors: Record<Diagnostic['category'], string> = {
  vente: '#1769AA',
  location: '#21B8A8',
  travaux: '#263445',
  energie: '#E07B00',
  technique: '#6B7280',
}

export default function DiagnosticsPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('all')

  const filtered =
    activeCategory === 'all'
      ? diagnostics
      : diagnostics.filter((d) => d.category === activeCategory)

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-16 lg:py-24" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-7xl px-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-blue-300 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">Nos diagnostics</span>
          </nav>

          <h1
            className="text-4xl font-bold text-white lg:text-5xl"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Nos diagnostics immobiliers
          </h1>
          <p className="mt-5 text-lg text-blue-200 max-w-2xl">
            Toutes nos prestations pour la vente, la location, les travaux et l&apos;amélioration énergétique de votre bien.
          </p>
        </div>
      </section>

      {/* Filters + Grid */}
      <section className="py-16" style={{ backgroundColor: '#F4F6F8' }}>
        <div className="mx-auto max-w-7xl px-6">
          {/* Filter bar */}
          <div className="flex items-center gap-3 flex-wrap mb-10">
            <Filter className="h-4 w-4 text-gray-400 shrink-0" />
            {(Object.entries(categoryLabels) as [Category, string][]).map(([cat, label]) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#1769AA] text-white'
                    : 'bg-white text-[#263445] border border-gray-200 hover:border-[#1769AA] hover:text-[#1769AA]'
                }`}
              >
                {label}
                <span className="ml-1.5 text-xs opacity-70">
                  ({cat === 'all' ? diagnostics.length : diagnostics.filter((d) => d.category === cat).length})
                </span>
              </button>
            ))}
          </div>

          {/* Groups by category when "all" */}
          {activeCategory === 'all' ? (
            <div className="space-y-14">
              {(['vente', 'location', 'travaux', 'energie', 'technique'] as Diagnostic['category'][]).map(
                (cat) => {
                  const items = diagnostics.filter((d) => d.category === cat)
                  if (!items.length) return null
                  return (
                    <div key={cat}>
                      <h2
                        className="text-xl font-bold text-[#10243A] mb-6 flex items-center gap-3"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        <span
                          className="h-1.5 w-8 rounded-full inline-block"
                          style={{ backgroundColor: categoryColors[cat] }}
                        />
                        {categoryLabels[cat]}
                      </h2>
                      <DiagGrid items={items} />
                    </div>
                  )
                }
              )}
            </div>
          ) : (
            <DiagGrid items={filtered} />
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2
            className="text-2xl font-bold text-[#10243A]"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Besoin d&apos;aide pour choisir vos diagnostics ?
          </h2>
          <p className="mt-4 text-gray-600">
            Utilisez notre simulateur pour obtenir une recommandation personnalisée selon votre projet.
          </p>
          <Link
            href="/devis"
            className="mt-8 inline-flex items-center rounded-lg px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#1769AA' }}
          >
            Simuler mon devis
          </Link>
        </div>
      </section>
    </div>
  )
}

function DiagGrid({ items }: { items: Diagnostic[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((diag) => (
        <Link
          key={diag.slug}
          href={`/diagnostics/${diag.slug}`}
          className="group flex flex-col rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 hover:shadow-md hover:ring-[#1769AA]/20 transition-all duration-200"
        >
          <div className="flex items-start gap-3 mb-3">
            <div
              className="h-9 w-9 rounded-lg shrink-0 flex items-center justify-center mt-0.5"
              style={{ backgroundColor: categoryColors[diag.category] + '1A' }}
            >
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: categoryColors[diag.category] }}
              />
            </div>
            <div>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: categoryColors[diag.category] + '1A',
                  color: categoryColors[diag.category],
                }}
              >
                {categoryLabels[diag.category]}
              </span>
            </div>
          </div>
          <h3
            className="font-bold text-[#10243A] mb-2"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            {diag.name}
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed flex-1">
            {diag.shortDescription}
          </p>
          <span
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#1769AA] group-hover:gap-2 transition-all"
          >
            En savoir plus
            <ChevronRight className="h-4 w-4" />
          </span>
        </Link>
      ))}
    </div>
  )
}
