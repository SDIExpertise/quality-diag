import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CookieBanner } from '@/components/CookieBanner'
import { ScrollReveal } from '@/components/ScrollReveal'
import { CustomCursor } from '@/components/architectural/CustomCursor'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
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
    </>
  )
}
