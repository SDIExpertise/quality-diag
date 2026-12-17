import Link from 'next/link'
import { ChevronRight, MapPin, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { apiGet } from '@/lib/api-client'

interface CityDto {
  id: string
  slug: string
  name: string
  postalCode?: string
  department?: string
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
  return body.success ? body.data.filter((c) => c.isActive) : []
}

export const metadata: Metadata = {
  title: "Diagnostic immobilier par ville — Quality'Diag Seine-et-Marne",
  description:
    "Quality'Diag intervient dans toute la Seine-et-Marne pour vos diagnostics immobiliers : DPE, amiante, plomb, électricité et gaz. Trouvez votre ville.",
}

export default async function DiagnosticVillesPage() {
  const cities = await getCities()

  return (
    <div className="bg-[var(--color-paper)]">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-50 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16 lg:pb-20">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Diagnostic par ville</span>
          </nav>

          <div className="mt-10 lg:mt-12 max-w-2xl">
            <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-4">
              Zone d'intervention
            </p>
            <h1 className="qd-editorial-title">
              Diagnostic immobilier<br />
              <span className="text-[var(--color-brand-red)]">par ville.</span>
            </h1>
            <p className="qd-editorial-lead mt-6 max-w-xl">
              Quality'Diag intervient en Seine-et-Marne et dans tout l'est francilien.
              Sélectionnez votre commune pour connaître nos délais et tarifs.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Cities grid ─── */}
      <section className="qd-container py-16 lg:py-20">
        {cities.length === 0 ? (
          <p className="text-[var(--color-ink-muted)] text-sm">
            Aucune ville disponible pour le moment. Contactez-nous directement.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px border border-[var(--color-border)] bg-[var(--color-border)]">
            {cities.map((city) => (
              <Link
                key={city.slug}
                href={`/diagnostic-immobilier/${city.slug}`}
                className="group bg-[var(--color-paper)] p-6 hover:bg-[var(--color-brand-blue)] transition-colors duration-200"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 text-[var(--color-brand-red)] group-hover:text-white flex-shrink-0 transition-colors" />
                  <div>
                    <p className="font-[family-name:var(--font-space-grotesk)] font-bold uppercase text-sm tracking-tight text-[var(--color-ink)] group-hover:text-white transition-colors">
                      {city.name}
                    </p>
                    {city.postalCode && (
                      <p className="mt-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] text-[var(--color-ink-muted)] group-hover:text-[rgba(255,255,255,0.5)] transition-colors">
                        {city.postalCode}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-red)] group-hover:text-white transition-colors">
                  Voir les diagnostics
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-[var(--color-border)] pt-10 text-center">
          <p className="text-sm text-[var(--color-ink-muted)] mb-4">
            Votre commune n'est pas dans la liste ? Nous intervenons également sur devis dans toute la région.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
          >
            Nous contacter
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
