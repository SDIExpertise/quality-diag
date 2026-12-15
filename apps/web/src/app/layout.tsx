import type { Metadata } from 'next'
import { Space_Grotesk, Inter, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CookieBanner } from '@/components/CookieBanner'
import { ScrollReveal } from '@/components/ScrollReveal'
import { CustomCursor } from '@/components/architectural/CustomCursor'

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
      <body>
        {/* Filtre SVG ink-wash (érosion organique des bords type Heron/Bearplus) */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
          <filter id="qd-ink-wash">
            <feTurbulence type="fractalNoise" baseFrequency="0.045 0.055" numOctaves={4} seed={7} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={5} xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation={0.3} />
          </filter>
        </svg>

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-[var(--color-brand-blue)] focus:px-4 focus:py-2 focus:text-white focus:text-sm"
        >
          Aller au contenu
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CookieBanner />
        <ScrollReveal />
        <CustomCursor />
      </body>
    </html>
  )
}
