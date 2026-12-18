import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { fetchArticles } from '@/lib/api/content'
import ConseilsGrid from './ConseilsGrid'

export const revalidate = 3600

export default async function ConseilsPage() {
  const articles = await fetchArticles()

  return (
    <div className="bg-[var(--color-paper)] min-h-screen">

      {/* ── HEADER ── */}
      <section className="border-b border-[var(--color-border)] qd-bg-paper">
        <div className="qd-container pt-10 pb-0">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">Conseils & actualités</span>
          </nav>
        </div>

        <div className="pt-10 pb-10 text-center px-6">
          <h1
            className="font-[family-name:var(--font-space-grotesk)] font-black uppercase leading-none tracking-tight text-[var(--color-ink)]"
            style={{ fontSize: 'clamp(36px, 5vw, 72px)' }}
          >
            CONSEILS
          </h1>
          <p className="mt-4 text-[var(--color-ink-muted)] text-sm max-w-sm mx-auto leading-relaxed">
            Articles pédagogiques sur les diagnostics immobiliers, la réglementation et les bonnes pratiques avant vente, location ou travaux.
          </p>
        </div>

        <ConseilsGrid articles={articles} />
      </section>
    </div>
  )
}
