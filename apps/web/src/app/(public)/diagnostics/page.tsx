import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import { fetchDiagnostics } from '@/lib/api/content'
import { DiagnosticsPageClient } from './DiagnosticsPageClient'
import { JsonLd, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: "Expertises — Diagnostics immobiliers — Quality'Diag",
  description:
    "Tous les diagnostics immobiliers réalisés par Quality'Diag : DPE, amiante, plomb, termites, gaz, électricité, audit énergétique et plus. Certifiés, réactifs, en Île-de-France.",
}

export default async function DiagnosticsPage() {
  const diagnostics = await fetchDiagnostics()

  return (
    <div className="bg-[var(--color-paper)] min-h-screen">
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: 'Expertises', url: '/diagnostics' }])} />
      {/* Header */}
      <section className="border-b border-[var(--color-border)] qd-bg-paper">
        <div className="qd-container pt-10 pb-0">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Expertises</span>
          </nav>
        </div>

        <div className="pt-10 pb-10 text-center px-6">
          <h1
            className="font-[family-name:var(--font-space-grotesk)] font-black uppercase leading-none tracking-tight text-[var(--color-ink)]"
            style={{ fontSize: 'clamp(56px, 10vw, 140px)' }}
          >
            EXPERTISES
          </h1>
          <p className="mt-4 text-[var(--color-ink-muted)] text-sm max-w-sm mx-auto leading-relaxed">
            {diagnostics.length} diagnostics immobiliers réalisés par Quality&apos;Diag — pour la vente, la location, la rénovation et le suivi technique de votre bien.
          </p>
        </div>
      </section>

      <DiagnosticsPageClient diagnostics={diagnostics} />
    </div>
  )
}
