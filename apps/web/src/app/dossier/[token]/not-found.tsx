import Link from 'next/link'
import { QualityDiagLogo } from '@/components/brand/QualityDiagLogo'

export default function DossierNotFound() {
  return (
    <div className="qd-cursor-default min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-paper)' }}>
      <header
        className="border-b"
        style={{ backgroundColor: 'var(--color-white)', borderColor: 'var(--color-border)' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center">
          <Link href="/">
            <QualityDiagLogo className="text-[22px]" />
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md space-y-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ backgroundColor: 'var(--color-brand-blue-soft)' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                stroke="var(--color-brand-blue)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M14 2v6h6M12 11v4M12 17v.5" stroke="var(--color-brand-blue)" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <div>
            <h1 className="text-2xl font-display font-semibold mb-2" style={{ color: 'var(--color-brand-blue)' }}>
              Dossier introuvable
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              Ce lien est invalide ou a expiré. Les liens de dossier sont valables 90 jours après leur envoi.
            </p>
          </div>

          <div
            className="rounded-lg p-4 text-left space-y-2"
            style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              Contactez-nous pour accéder à votre dossier
            </p>
            <p className="text-sm">
              <a href="tel:+33160000000" className="font-mono font-medium" style={{ color: 'var(--color-brand-blue)' }}>
                01 60 XX XX XX
              </a>
            </p>
            <p className="text-sm">
              <a href="mailto:contact@qualitydiag.fr" style={{ color: 'var(--color-brand-blue)' }}>
                contact@qualitydiag.fr
              </a>
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium"
            style={{ color: 'var(--color-ink-muted)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Retour au site
          </Link>
        </div>
      </main>
    </div>
  )
}
