import type { Metadata } from 'next'
import { Space_Grotesk, Inter, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: "Quality'Diag — Diagnostic immobilier · by SDI Expertise",
    template: "%s | Quality'Diag",
  },
  description:
    "Cabinet de diagnostic immobilier en Seine-et-Marne. DPE, amiante, plomb, termites, gaz, électricité, audit énergétique — pour vendre, louer, rénover. Une expertise du groupe SDI Expertise.",
  keywords: [
    'diagnostic immobilier',
    'DPE',
    'amiante',
    'audit énergétique',
    'Seine-et-Marne',
    'SDI Expertise',
    "Quality'Diag",
  ],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: "Quality'Diag",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
