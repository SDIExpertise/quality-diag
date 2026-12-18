import type { Metadata } from 'next'
import { JsonLd, organization, breadcrumb } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: 'Contact — Joindre Quality\'Diag',
  description:
    "Contactez Quality'Diag pour vos diagnostics immobiliers en Seine-et-Marne. Réponse sous 24 h ouvrées. Agence Serris — 01 60 43 48 29 — contact@qualitydiag.fr",
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact — Quality\'Diag',
    description:
      "Contactez notre cabinet de diagnostic immobilier en Seine-et-Marne. Réponse garantie sous 24 h ouvrées.",
    url: '/contact',
    type: 'website',
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={organization()} />
      <JsonLd data={breadcrumb([{ name: 'Accueil', url: '/' }, { name: 'Contact', url: '/contact' }])} />
      {children}
    </>
  )
}
