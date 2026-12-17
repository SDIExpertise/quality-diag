import type { Metadata } from 'next'
import Link from 'next/link'
import { FileSearch, ArrowRight, Phone, Mail } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Espace client — Accéder à mon dossier | Quality\'Diag',
  description: 'Accédez à votre dossier de diagnostic immobilier grâce au lien reçu par email.',
  robots: { index: false, follow: false },
}

export default function EspaceClientPage() {
  return (
    <main className="min-h-screen bg-[var(--color-paper)]">
      <div className="qd-container py-20 max-w-2xl mx-auto">

        <div className="flex items-center gap-3 mb-8">
          <FileSearch className="h-8 w-8 text-[var(--color-brand-blue)]" aria-hidden />
          <span className="font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
            Espace client
          </span>
        </div>

        <h1 className="qd-display-l mb-4" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          Accéder à<br /><em>mon dossier</em>
        </h1>

        <p className="text-[var(--color-ink-muted)] leading-relaxed mb-10 max-w-lg">
          Votre dossier de diagnostic est accessible via le lien personnalisé reçu par email
          après votre intervention. Ce lien reste actif pendant toute la durée de validité
          de vos diagnostics.
        </p>

        <div className="border border-[var(--color-border)] p-8 mb-8">
          <h2 className="font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] text-[var(--color-brand-red)] mb-4">
            Vous n&apos;avez pas reçu votre lien ?
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] mb-6">
            Vérifiez vos spams ou contactez-nous directement — nous vous renverrons l&apos;accès
            à votre dossier dans les plus brefs délais.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:0160434829"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--color-brand-blue)] text-[var(--color-brand-blue)] font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.12em] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              01 60 43 48 29
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--color-brand-blue)] text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.12em] hover:bg-[var(--color-brand-blue-hover)] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden />
              Nous contacter
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <p className="text-xs text-[var(--color-ink-muted)]">
          Votre dossier contient l&apos;ensemble des rapports de diagnostic réalisés lors de notre intervention,
          téléchargeables au format PDF.
        </p>
      </div>
    </main>
  )
}
