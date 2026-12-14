import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

export default function NotFound() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32 text-center">
        <SectionLabel number="404" className="!justify-center">
          Page introuvable
        </SectionLabel>
        <h1 className="qd-editorial-title mt-8">
          Hors plan.
        </h1>
        <p className="qd-editorial-lead mt-6 mx-auto">
          La page recherchée n’existe pas ou a été déplacée. Revenez à l’accueil pour trouver vos repères,
          ou consultez l’ensemble de nos expertises.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
          >
            Retour à l’accueil
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/diagnostics"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
          >
            Nos expertises
          </Link>
          <a
            href="tel:0160434829"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--color-border)] px-6 py-3.5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]"
          >
            <Phone className="h-4 w-4" />
            01 60 43 48 29
          </a>
        </div>
      </div>
    </section>
  )
}
