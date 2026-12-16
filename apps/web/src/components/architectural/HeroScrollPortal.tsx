'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { UppercaseDisplay } from '@/components/architectural/UppercaseDisplay'
import { HeroDevisForm } from '@/components/sections/HeroDevisForm'

const reviews = [
  {
    text: 'Intervention sous 24h en Seine-et-Marne, dossier DPE complet reçu le soir même.',
    name: 'Marc D.',
    context: 'Vente maison (77)',
  },
  {
    text: 'Diagnostic état locatif réalisé en 48h à Paris. Rapport clair, remis dans les délais.',
    name: 'Sophie L.',
    context: 'Location appartement (75)',
  },
  {
    text: 'Très professionnel, rapport complet pour notre rénovation. Je recommande sans hésiter.',
    name: 'Jean-Pierre M.',
    context: 'Rénovation maison (93)',
  },
]

const clients = [
  { name: 'ORPI',                logo: '/images/partners/orpi.jpg',                   h: 30 },
  { name: 'Foncia',              logo: '/images/partners/foncia.jpg',                  h: 28 },
  { name: 'Laforêt',             logo: '/images/partners/la-foret.jpg',                h: 30 },
  { name: 'IAD',                 logo: '/images/partners/iad.jpg',                     h: 40 },
  { name: 'Keller Williams',     logo: '/images/partners/keller-williams.jpg',         h: 32 },
  { name: 'Efficity',            logo: '/images/partners/efficity.jpg',                h: 32 },
  { name: 'eXp France',          logo: '/images/partners/exp-france.jpg',              h: 34 },
  { name: 'Esset',               logo: '/images/partners/esset.jpg',                   h: 40 },
  { name: '3F',                  logo: '/images/partners/3f.jpg',                      h: 34 },
  { name: 'Sergic',              logo: '/images/partners/sergic.jpg',                  h: 28 },
  { name: 'Inli',                logo: '/images/partners/inli.jpg',                    h: 30 },
  { name: 'AFR Immo',            logo: '/images/partners/afr-immo.jpg',                h: 30 },
  { name: 'De Vallière',         logo: '/images/partners/de-valliere.jpg',             h: 28 },
  { name: 'Figa',                logo: '/images/partners/figa.jpg',                    h: 30 },
  { name: 'Gennevilliers Habitat', logo: '/images/partners/gennevilliers-habitat.jpg', h: 36 },
  { name: 'La Résidence',        logo: '/images/partners/la-residence.jpg',            h: 28 },
  { name: 'Louer & Gérer',       logo: '/images/partners/louer-et-gerer.jpg',          h: 30 },
  { name: 'Plaza',               logo: '/images/partners/plaza.jpg',                   h: 28 },
  { name: 'Toit & Joie',         logo: '/images/partners/toit-et-joie.jpg',            h: 30 },
  { name: 'Upside Capital',      logo: '/images/partners/upside-capital.jpg',          h: 28 },
  { name: 'Valdevy',             logo: '/images/partners/valdevy.jpg',                 h: 28 },
]

const BANDEAU_H = 88

export function HeroScrollPortal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [reviewIdx, setReviewIdx] = useState(0)

  // Rotation automatique des avis
  useEffect(() => {
    const id = setInterval(() => setReviewIdx(i => (i + 1) % reviews.length), 5500)
    return () => clearInterval(id)
  }, [])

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

        // Contenu (texte + formulaire + cartouche) : disparaît 0% → 35%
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

  const review = reviews[reviewIdx]

  return (
    <div ref={containerRef} className="relative" style={{ height: '100svh' }}>
      {/* Sticky viewport — flex column : zone image + bandeau clients */}
      <div className="sticky top-0 h-screen border-b border-[var(--color-border)] flex flex-col">

        {/* Zone principale au-dessus du bandeau */}
        <div className="relative flex-1 min-h-0 bg-[var(--color-paper)]">

          {/* Illustration — object-bottom : le bas du dessin repose sur la bordure du bandeau */}
          <Image
            src="/architectural/hero-maison-architecturale.png"
            alt="Illustration architecturale — maison moderne"
            fill
            priority
            sizes="100vw"
            className="object-contain object-bottom"
            draggable={false}
          />

          {/* Dégradé gauche resserré — s'arrête au bord droit du formulaire (~43 %) */}
          <div
            ref={overlayRef}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to right, rgba(243,241,236,0.98) 0%, rgba(243,241,236,0.97) 22%, rgba(243,241,236,0.82) 34%, rgba(243,241,236,0.20) 42%, rgba(243,241,236,0) 48%)',
            }}
          />

          {/* Contenu — s'efface au scroll */}
          <div ref={contentRef} className="absolute inset-0">

            {/* Texte + formulaire — colonne gauche */}
            <div className="h-full flex items-center">
              <div className="qd-container w-full">
                <div className="max-w-[400px] flex flex-col pt-[60px] pb-6 pointer-events-none">
                  <UppercaseDisplay as="h1" scale="xxl" className="!text-[clamp(2.4rem,3.5vw,4rem)]">
                    Votre diagnostic<br />immobilier,<br /><em>simplement.</em>
                  </UppercaseDisplay>
                  <p
                    className="mt-4 text-[15px] leading-relaxed max-w-sm"
                    style={{ color: '#333333' }}
                  >
                    Obtenez un devis en 2&nbsp;minutes et réservez votre intervention en ligne, au meilleur prix.
                  </p>

                  {/* Formulaire */}
                  <div className="mt-5 pointer-events-auto">
                    <HeroDevisForm />
                  </div>

                  {/* Réassurance Google */}
                  <div className="mt-4 flex items-center gap-3 pointer-events-auto">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#FBBC04] text-[#FBBC04]" aria-hidden />
                      ))}
                    </div>
                    <span
                      className="text-[12px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.14em]"
                      style={{ color: '#1A1A1A' }}
                    >
                      4,9
                    </span>
                    <span className="text-[var(--color-border)] text-sm select-none">|</span>
                    <span
                      className="text-[11px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.12em]"
                      style={{ color: '#2B2B2B' }}
                    >
                      +200 avis sur Google
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cartouche avis éditorial — bas droite */}
            <div
              className="absolute bottom-5 right-[6%] w-[264px] pointer-events-auto"
              style={{
                background: '#F4F3EF',
                border: '1px solid #1A1A1A',
                borderRadius: 0,
              }}
            >
              {/* Carré rouge coin supérieur gauche */}
              <div
                className="absolute top-0 left-0 w-3 h-3"
                style={{ backgroundColor: 'var(--color-brand-red)' }}
              />

              <div className="p-4 pl-5">
                {/* En-tête */}
                <div
                  className="font-[family-name:var(--font-plex-mono)] text-[8px] uppercase tracking-[0.18em] mb-1.5"
                  style={{ color: '#686C72' }}
                >
                  Avis Google vérifié
                </div>
                <div className="flex items-center gap-1 mb-2.5">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star key={i} className="h-3 w-3 fill-[#FBBC04] text-[#FBBC04]" aria-hidden />
                  ))}
                  <span
                    className="font-[family-name:var(--font-plex-mono)] text-[9px] ml-1 tracking-[0.1em]"
                    style={{ color: '#1A1A1A' }}
                  >
                    4,9/5
                  </span>
                </div>

                {/* Citation */}
                <p
                  className="text-[12.5px] leading-relaxed italic mb-3 font-[family-name:var(--font-space-grotesk)]"
                  style={{ color: '#1A1A1A' }}
                >
                  «&nbsp;{review.text}&nbsp;»
                </p>

                {/* Signature + navigation */}
                <div className="flex items-end justify-between">
                  <div>
                    <div
                      className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.14em]"
                      style={{ color: '#1A1A1A' }}
                    >
                      {review.name}
                    </div>
                    <div
                      className="font-[family-name:var(--font-plex-mono)] text-[8px] uppercase tracking-[0.12em] mt-0.5"
                      style={{ color: '#686C72' }}
                    >
                      {review.context}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setReviewIdx(i => (i - 1 + reviews.length) % reviews.length)}
                      className="p-1 border transition-colors"
                      style={{ border: '1px solid #D9D7D1' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#1A1A1A' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#D9D7D1' }}
                      aria-label="Avis précédent"
                    >
                      <ChevronLeft className="h-3 w-3" style={{ color: '#686C72' }} />
                    </button>
                    <button
                      onClick={() => setReviewIdx(i => (i + 1) % reviews.length)}
                      className="p-1 border transition-colors"
                      style={{ border: '1px solid #D9D7D1' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#1A1A1A' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#D9D7D1' }}
                      aria-label="Avis suivant"
                    >
                      <ChevronRight className="h-3 w-3" style={{ color: '#686C72' }} />
                    </button>
                  </div>
                </div>

                {/* Dots de progression */}
                <div className="flex gap-1.5 mt-2.5">
                  {reviews.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setReviewIdx(i)}
                      className="h-px transition-all duration-300"
                      style={{
                        width: i === reviewIdx ? '20px' : '12px',
                        backgroundColor: i === reviewIdx ? '#1A1A1A' : '#D9D7D1',
                      }}
                      aria-label={`Avis ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── Bandeau CLIENTS carousel ── */}
        <div
          className="shrink-0 overflow-hidden bg-[var(--color-paper)]"
          style={{ height: `${BANDEAU_H}px`, borderTop: '1px solid #1A1A1A', borderBottom: '1px solid #1A1A1A' }}
        >
          <style>{`
            @keyframes qd-marquee {
              from { transform: translateX(0); }
              to   { transform: translateX(-50%); }
            }
            .qd-marquee-track {
              display: flex;
              width: max-content;
              animation: qd-marquee 32s linear infinite;
            }
            .qd-marquee-track:hover { animation-play-state: paused; }
            .qd-partner-cell .qd-partner-logo {
              filter: grayscale(100%) contrast(1.2);
              opacity: 0.72;
              mix-blend-mode: multiply;
              transition: filter 280ms ease, opacity 280ms ease;
            }
            .qd-partner-cell:hover .qd-partner-logo {
              filter: grayscale(0%);
              opacity: 1;
            }
          `}</style>
          <div className="qd-marquee-track h-full">
            {[...clients, ...clients].map((client, i) => (
              <div
                key={i}
                className="qd-partner-cell flex items-center justify-center px-6 h-full"
                style={{ width: '148px', borderRight: '1px dashed #1A1A1A' }}
              >
                <div
                  className="qd-partner-logo relative"
                  style={{ width: '108px', height: `${client.h}px` }}
                >
                  <Image
                    src={client.logo}
                    alt={client.name}
                    fill
                    sizes="108px"
                    className="object-contain"
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
