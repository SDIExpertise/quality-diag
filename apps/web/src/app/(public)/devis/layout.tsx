import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Devis en ligne — Simulateur de diagnostic immobilier',
  description:
    "Obtenez un devis pour vos diagnostics immobiliers en 4 étapes : type de bien, diagnostics souhaités, coordonnées. Quality'Diag vous répond sous 24 h en Seine-et-Marne.",
  alternates: {
    canonical: '/devis',
  },
  openGraph: {
    title: 'Devis diagnostic immobilier — Quality\'Diag',
    description:
      "Simulateur de devis en ligne pour vos diagnostics immobiliers obligatoires. Réponse personnalisée sous 24 h en Seine-et-Marne.",
    url: '/devis',
    type: 'website',
  },
}

export default function DevisLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
