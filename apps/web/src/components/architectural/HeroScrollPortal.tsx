'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { Star } from 'lucide-react'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { HeroDevisForm } from '@/components/sections/HeroDevisForm'

export function HeroScrollPortal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.innerWidth < 1024) return

    if (containerRef.current) {
      containerRef.current.style.height = '280vh'
    }

    let killed = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gsapCtx: any

    async function init() {
      const { gsap } = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      if (killed || !containerRef.current) return

      gsap.registerPlugin(ScrollTrigger)

      gsapCtx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current!,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2,
          },
        })

        // Contenu (texte + formulaire) : disparaît 0% → 35%
        tl.to(contentRef.current!, { opacity: 0, y: -24, ease: 'none', duration: 0.35 }, 0)

        // Overlay blanc (texture) : disparaît 0% → 60%
        tl.to(overlayRef.current!, { opacity: 0, ease: 'none', duration: 0.6 }, 0)
      })
    }

    init()

    return () => {
      killed = true
      gsapCtx?.revert()
      if (containerRef.current) containerRef.current.style.height = '100svh'
    }
  }, [])

  return (
    <div ref={containerRef} className="relative" style={{ height: '100svh' }}>
      {/* Sticky viewport */}
      <div className="sticky top-0 h-screen border-b border-[var(--color-border)]">

        {/* Illustration architecturale */}
        <div className="absolute inset-0 bg-[var(--color-paper)]">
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

        {/* Overlay blanc (gradient + texture) — s'efface au scroll */}
        <div
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(243,241,236,0.97) 0%, rgba(243,241,236,0.88) 38%, rgba(243,241,236,0.20) 65%, rgba(243,241,236,0) 78%)',
          }}
        />

        {/* Contenu — s'efface au scroll */}
        <div ref={contentRef} className="absolute inset-0 flex items-center">
          <div className="qd-container w-full">
            <div className="max-w-[620px] flex flex-col pt-[60px] pb-10 pointer-events-none">
              <UppercaseDisplay as="h1" scale="xxl" className="!text-[clamp(2.4rem,3.5vw,4rem)]">
                Votre diagnostic<br />immobilier,<br /><em>simplement.</em>
              </UppercaseDisplay>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
                Obtenez un devis en 2&nbsp;minutes et réservez votre intervention en ligne, au meilleur prix.
              </p>

              {/* Formulaire */}
              <div className="mt-5 max-w-[380px] pointer-events-auto">
                <HeroDevisForm />
              </div>

              {/* Réassurance Google */}
              <div className="mt-5 flex items-center gap-3 pointer-events-auto">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#FBBC04] text-[#FBBC04]"
                      aria-hidden
                    />
                  ))}
                </div>
                <span className="text-[12px] text-[var(--color-ink)] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.14em]">
                  4,9
                </span>
                <span className="text-[var(--color-border)] text-sm select-none">|</span>
                <span className="text-[11px] text-[var(--color-ink-muted)] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.12em]">
                  +200 avis sur Google
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
