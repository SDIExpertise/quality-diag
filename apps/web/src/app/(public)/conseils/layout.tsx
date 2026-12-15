import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Conseils & actualités — Diagnostic immobilier, réglementation, énergie',
  description:
    "Articles pédagogiques sur les diagnostics immobiliers : DPE, amiante, audit énergétique, réglementation avant vente ou location. Guides pratiques par les experts Quality'Diag.",
  alternates: {
    canonical: '/conseils',
  },
  openGraph: {
    title: 'Conseils & actualités — Quality\'Diag',
    description:
      "Guides pratiques et actualités réglementaires sur les diagnostics immobiliers : DPE, amiante, audit énergétique, vente, location.",
    url: '/conseils',
    type: 'website',
  },
}

export default function ConseilsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
