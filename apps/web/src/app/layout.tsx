import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { CookieBanner } from '@/components/CookieBanner'
import { Analytics } from '@/components/Analytics'

const spaceGrotesk = localFont({
  src: [
    { path: '../fonts/space-grotesk-normal-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/space-grotesk-normal-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/space-grotesk-normal-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/space-grotesk-normal-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const inter = localFont({
  src: [
    { path: '../fonts/inter-normal-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/inter-normal-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/inter-normal-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
})

const plexMono = localFont({
  src: [
    { path: '../fonts/ibm-plex-mono-normal-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/ibm-plex-mono-normal-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
})

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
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
    url: BASE_URL,
    images: [
      {
        url: '/architectural/hero-immeuble-inked.webp',
        alt: "Quality'Diag — Cabinet de diagnostic immobilier en Seine-et-Marne",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Quality'Diag — Diagnostic immobilier",
    description: "Cabinet de diagnostic immobilier en Seine-et-Marne. DPE, amiante, plomb, termites, gaz, électricité, audit énergétique.",
    images: ['/architectural/hero-immeuble-inked.webp'],
  },
  alternates: {
    canonical: BASE_URL,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body>
        {children}
        <CookieBanner />
        <Analytics />
      </body>
    </html>
  )
}
