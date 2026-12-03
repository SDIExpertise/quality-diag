import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: {
    default: "Quality'Diag — Diagnostic immobilier professionnel",
    template: "%s | Quality'Diag",
  },
  description: "Diagnostic immobilier professionnel en Seine-et-Marne. DPE, amiante, plomb, termites, gaz, électricité — vente, location, travaux.",
  keywords: ['diagnostic immobilier', 'DPE', 'amiante', 'Serris', 'Seine-et-Marne', '77'],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: "Quality'Diag",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
