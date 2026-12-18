import Link from 'next/link'
import { ChevronRight, MapPin, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { fetchDepartments } from '@/lib/api/content'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { JsonLd, serviceOffering, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: "Zone d'intervention — Diagnostics immobiliers en Île-de-France — Quality'Diag",
  description:
    "Quality'Diag intervient dans toute l'Île-de-France : Seine-et-Marne (77), Val-de-Marne (94), Seine-Saint-Denis (93) et les départements limitrophes. Vérifiez la couverture de votre commune.",
}

const IDF_DEPT_INFO: Record<string, { label: string; desc: string }> = {
  '77': { label: 'Seine-et-Marne', desc: 'Département principal — délais prioritaires, intervention sous 24-48h.' },
  '75': { label: 'Paris', desc: 'Arrondissements couverts sur demande.' },
  '78': { label: 'Yvelines', desc: 'Couverture est du département.' },
  '91': { label: 'Essonne', desc: 'Nord-Essonne et axe A6.' },
  '92': { label: 'Hauts-de-Seine', desc: 'Sur demande.' },
  '93': { label: 'Seine-Saint-Denis', desc: 'Secteur est et limitrophe 77.' },
  '94': { label: 'Val-de-Marne', desc: 'Couverture complète.' },
  '95': { label: "Val-d'Oise", desc: 'Sud Val-d\'Oise.' },
}

export default async function ZoneInterventionPage() {
  const departments = await fetchDepartments()

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={serviceOffering({ name: "Zone d'intervention — Diagnostics immobiliers en Île-de-France", description: "Quality'Diag intervient dans toute l'Île-de-France : Seine-et-Marne (77), Val-de-Marne (94), Seine-Saint-Denis (93) et les départements limitrophes.", url: '/zone-intervention', areaServed: 'Île-de-France' })} />
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: "Zone d'intervention", url: '/zone-intervention' }])} />
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16 lg:pb-20">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Zone d&apos;intervention</span>
          </nav>

          <div className="mt-10 lg:mt-12 max-w-2xl">
            <SectionLabel number="ZI">Zone d&apos;intervention</SectionLabel>
            <h1 className="qd-editorial-title mt-8">
              Île-de-France,
              <br />
              <span className="text-[var(--color-brand-red)]">diagnostics sur mesure.</span>
            </h1>
            <p className="qd-editorial-lead mt-6 max-w-xl">
              Quality&apos;Diag intervient principalement en Seine-et-Marne et dans les départements
              franciliens limitrophes. Délais prioritaires en 77 — couverture étendue sur demande.
            </p>
          </div>
        </div>
      </section>

      {/* Departments grid */}
      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <SectionLabel number="01">Couverture</SectionLabel>
          <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Départements couverts.
          </h2>

          {departments.length === 0 ? (
            <p className="text-[var(--color-ink-muted)] text-sm">
              Aucune donnée disponible. Contactez-nous pour vérifier la couverture de votre commune.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px border border-[var(--color-border)] bg-[var(--color-border)]">
              {departments.map((dept) => {
                const info = IDF_DEPT_INFO[dept.code]
                return (
                  <div
                    key={dept.code}
                    className="bg-[var(--color-paper)] p-6 flex flex-col gap-3"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[var(--color-brand-red)] flex-shrink-0" />
                      <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)]">
                        {dept.code}
                      </span>
                    </div>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)]">
                      {info?.label ?? dept.name}
                    </h3>
                    <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed flex-1">
                      {info?.desc ?? `${dept.communeCount} communes couvertes.`}
                    </p>
                    <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                      {dept.communeCount} commune{dept.communeCount > 1 ? 's' : ''}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA + Coverage check */}
      <section className="border-t border-[var(--color-border)] qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10">
            <div>
              <SectionLabel number="02">Vérifier ma commune</SectionLabel>
              <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl lg:text-3xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                Votre commune est-elle couverte ?
              </h2>
              <p className="mt-4 text-[var(--color-ink-muted)] text-sm leading-relaxed max-w-md">
                Utilisez le simulateur de devis pour vérifier la couverture de votre commune en Île-de-France
                et obtenir une estimation en quelques secondes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/devis"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Vérifier et obtenir un devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
                >
                  Nous contacter
                </Link>
              </div>
            </div>

            <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-7">
              <SectionLabel number="03">Délais</SectionLabel>
              <ul className="mt-5 space-y-4">
                {[
                  { zone: 'Seine-et-Marne (77)', delay: '24 – 48 h', note: 'Département principal' },
                  { zone: 'Val-de-Marne (94)', delay: '48 – 72 h', note: 'Couverture complète' },
                  { zone: 'Seine-Saint-Denis (93)', delay: '48 – 72 h', note: 'Secteur est' },
                  { zone: 'Autres départements IDF', delay: 'Sur devis', note: 'Selon distance' },
                ].map((row) => (
                  <li key={row.zone} className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="text-sm font-medium text-[var(--color-ink)]">{row.zone}</p>
                      <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">{row.note}</p>
                    </div>
                    <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-brand-blue)] whitespace-nowrap">
                      {row.delay}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
