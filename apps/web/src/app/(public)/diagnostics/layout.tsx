import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Diagnostics immobiliers — DPE, amiante, plomb, termites et plus',
  description:
    "Quality'Diag réalise tous vos diagnostics immobiliers obligatoires en Seine-et-Marne : DPE, amiante, plomb, termites, gaz, électricité, loi Carrez, audit énergétique. Certifiés, disponibles sous 24–48 h.",
  alternates: {
    canonical: '/diagnostics',
  },
  openGraph: {
    title: 'Diagnostics immobiliers — Quality\'Diag Seine-et-Marne',
    description:
      "DPE, amiante, plomb, termites, gaz, électricité — tous vos diagnostics obligatoires réalisés par des experts certifiés en Seine-et-Marne.",
    url: '/diagnostics',
    type: 'website',
  },
}

export default function DiagnosticsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
