'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { BuildingScannerHero } from '@/components/architectural/BuildingScannerHero'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { HeroDevisForm } from '@/components/sections/HeroDevisForm'

const heroBadges = [
  { num: '01', label: 'Devis en 2 minutes' },
  { num: '02', label: 'RDV en ligne 24h/24' },
  { num: '03', label: 'Experts certifiés' },
]

export function HeroScrollPortal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const exteriorRef = useRef<HTMLDivElement>(null)
  const interiorRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.innerWidth < 1024) return

    if (containerRef.current) {
      containerRef.current.style.height = '300vh'
    }

    let killed = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gsapCtx: any

    async function init() {
      const { gsap } = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      if (killed || !containerRef.current) return

      gsap.registerPlugin(ScrollTrigger)
      gsap.set(exteriorRef.current, { transformOrigin: '48% 58%' })

      gsapCtx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current!,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.5,
          },
        })

        // Content fades out 0% → 25%
        tl.to(contentRef.current!, { opacity: 0, y: -30, ease: 'none', duration: 0.25 }, 0)

        // Exterior zooms 10% → 85%
        tl.to(exteriorRef.current!, { scale: 4.5, ease: 'none', duration: 0.75 }, 0.1)

        // Exterior fades 70% → 90%
        tl.to(exteriorRef.current!, { opacity: 0, ease: 'none', duration: 0.2 }, 0.7)

        // Interior reveals 10% → 85%
        tl.fromTo(
          interiorRef.current!,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, ease: 'none', duration: 0.75 },
          0.1,
        )
      })
    }

    init()

    return () => {
      killed = true
      gsapCtx?.revert()
    }
  }, [])

  return (
    <div ref={containerRef} className="relative" style={{ height: '100svh' }}>
      <div className="sticky top-0 h-screen overflow-hidden border-b border-[var(--color-border)]">

        {/* Layer 1: Interior blueprint */}
        <div ref={interiorRef} className="absolute inset-0" style={{ opacity: 0 }}>
          <BuildingScannerHero containerClassName="absolute inset-0 w-full h-full" />
        </div>

        {/* Layer 2: Exterior illustration */}
        <div ref={exteriorRef} className="absolute inset-0 bg-[var(--color-paper)]">
          <Image
            src="/architectural/hero-maison-architecturale.png"
            alt="Illustration architecturale — maison moderne"
            fill
            priority
            sizes="100vw"
            className="object-contain object-center"
            draggable={false}
          />
        </div>

        {/* Layer 3: Gradient + content (fade together) */}
        <div ref={contentRef} className="absolute inset-0 pointer-events-none">
          {/* Left-to-right gradient for text legibility */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to right, rgba(243,241,236,0.97) 0%, rgba(243,241,236,0.88) 38%, rgba(243,241,236,0.20) 65%, rgba(243,241,236,0) 78%)',
            }}
          />

          {/* Content */}
          <div className="absolute inset-0 flex items-center">
            <div className="qd-container w-full">
              <div className="max-w-[620px] flex flex-col py-16">
                <UppercaseDisplay as="h1" scale="xxl" className="!text-[clamp(2.4rem,3.5vw,4rem)]">
                  Votre diagnostic<br />immobilier,<br /><em>simplement.</em>
                </UppercaseDisplay>
                <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-sm pointer-events-auto">
                  Obtenez un devis en 2&nbsp;minutes et réservez votre intervention en ligne, au meilleur prix.
                </p>

                {/* Form + badges bottom-aligned */}
                <div className="mt-5 flex items-end gap-5 pointer-events-auto">
                  <div className="flex-1 min-w-0 max-w-[340px]">
                    <HeroDevisForm />
                  </div>
                  {/* Trust badges — bottom aligns with form bottom */}
                  <div className="hidden lg:flex flex-col items-start gap-1.5 shrink-0 pb-0.5">
                    {heroBadges.map(b => (
                      <div
                        key={b.num}
                        className="flex items-center gap-3 px-3 py-2 border border-[var(--color-border)] bg-[var(--color-paper)]/90"
                        style={{ fontFamily: 'var(--font-plex-mono)' }}
                      >
                        <span
                          className="text-[9px] uppercase tracking-[0.2em] tabular-nums"
                          style={{ color: '#E63900' }}
                        >
                          {b.num}
                        </span>
                        <span className="text-[var(--color-ink-muted)] text-[10px]">/</span>
                        <span className="text-[10px] uppercase tracking-[0.17em] text-[var(--color-ink)]">
                          {b.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
