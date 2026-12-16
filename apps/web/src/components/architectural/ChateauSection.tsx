"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const PIXEL_DELAYS: number[] = [0,15,30,45,60,75,90,20,35,50,10,25,40,55,70,5,20,35,50,65,15,30,45,60,8,22,38,54,68,12,28,44,58,72,3,18,33,48,63,78];

function ChateauCta() {
  return (
    <Link
      href="/devis"
      className="qd-chateau-cta"
      style={{ padding: '14px 24px', marginTop: '28px', gap: 0 }}
    >
      <div className="qd-nav-pixel-grid" aria-hidden>
        {PIXEL_DELAYS.map((d, i) => (
          <div key={i} className="qd-chateau-pixel" style={{ '--nav-pixel-delay': `${d}ms` } as CSSProperties} />
        ))}
      </div>
      <span className="relative z-[1] flex items-center">
        <span className="qd-nav-text-wrap">
          <span className="qd-nav-text-top">Demander un devis</span>
          <span className="qd-nav-text-bot" aria-hidden>Demander un devis</span>
        </span>
        <span
          style={{ display: 'inline-block', width: '1px', height: '14px', backgroundColor: '#1A1A1A', margin: '0 10px', flexShrink: 0 }}
          aria-hidden
        />
        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
      </span>
    </Link>
  );
}

/* ── Static data ──────────────────────────────────────────────────── */

const segments = [
  { text: "Du",              lineBreakAfter: false, italic: false },
  { text: "studio",          lineBreakAfter: false, italic: false },
  { text: "au",              lineBreakAfter: false, italic: false },
  { text: "château",         lineBreakAfter: true,  italic: false },
  { text: "dans",            lineBreakAfter: false, italic: false },
  { text: "le",              lineBreakAfter: false, italic: false },
  { text: "77,",             lineBreakAfter: true,  italic: false },
  { text: "nous",            lineBreakAfter: false, italic: false },
  { text: "gérons",          lineBreakAfter: false, italic: false },
  { text: "l'intégralité",   lineBreakAfter: false, italic: false },
  { text: "de",              lineBreakAfter: false, italic: false },
  { text: "vos",             lineBreakAfter: true,  italic: false },
  { text: "diagnostics",     lineBreakAfter: false, italic: false },
  { text: "immobiliers",     lineBreakAfter: true,  italic: false },
  { text: "sous",            lineBreakAfter: false, italic: false },
  { text: "48 h,",           lineBreakAfter: true,  italic: false },
  { text: "prêts",           lineBreakAfter: false, italic: false },
  { text: "pour",            lineBreakAfter: false, italic: false },
  { text: "le",              lineBreakAfter: false, italic: false },
  { text: "notaire,",        lineBreakAfter: true,  italic: false },
  { text: "pour",            lineBreakAfter: false, italic: false },
  { text: "que",             lineBreakAfter: false, italic: false },
  { text: "vous",            lineBreakAfter: false, italic: false },
  { text: "signiez",         lineBreakAfter: true,  italic: false },
  { text: "l'esprit",        lineBreakAfter: false, italic: true  },
  { text: "libre.",          lineBreakAfter: false, italic: true  },
];

const agencyClients = [
  { name: 'ORPI',                    logo: '/images/partners/orpi.jpg',                   h: 30 },
  { name: 'Foncia',                  logo: '/images/partners/foncia.jpg',                  h: 28 },
  { name: 'Laforêt',                 logo: '/images/partners/la-foret.jpg',                h: 30 },
  { name: 'IAD',                     logo: '/images/partners/iad.jpg',                     h: 40 },
  { name: 'Keller Williams',         logo: '/images/partners/keller-williams.jpg',         h: 32 },
  { name: 'Efficity',                logo: '/images/partners/efficity.jpg',                h: 32 },
  { name: 'eXp France',              logo: '/images/partners/exp-france.jpg',              h: 34 },
  { name: 'Esset',                   logo: '/images/partners/esset.jpg',                   h: 40 },
  { name: '3F',                      logo: '/images/partners/3f.jpg',                      h: 34 },
  { name: 'Sergic',                  logo: '/images/partners/sergic.jpg',                  h: 28 },
  { name: 'Inli',                    logo: '/images/partners/inli.jpg',                    h: 30 },
  { name: 'AFR Immo',                logo: '/images/partners/afr-immo.jpg',                h: 30 },
  { name: 'De Vallière',             logo: '/images/partners/de-valliere.jpg',             h: 28 },
  { name: 'Figa',                    logo: '/images/partners/figa.jpg',                    h: 30 },
  { name: 'Gennevilliers Habitat',   logo: '/images/partners/gennevilliers-habitat.jpg',   h: 36 },
  { name: 'La Résidence',            logo: '/images/partners/la-residence.jpg',            h: 28 },
  { name: 'Louer & Gérer',           logo: '/images/partners/louer-et-gerer.jpg',          h: 30 },
  { name: 'Plaza',                   logo: '/images/partners/plaza.jpg',                   h: 28 },
  { name: 'Toit & Joie',             logo: '/images/partners/toit-et-joie.jpg',            h: 30 },
  { name: 'Upside Capital',          logo: '/images/partners/upside-capital.jpg',          h: 28 },
  { name: 'Valdevy',                 logo: '/images/partners/valdevy.jpg',                 h: 28 },
];

const BASE_COLOR   = "#B8B7B2";
const REVEAL_COLOR = "#1A1A1A";

/* ── Helpers ──────────────────────────────────────────────────────── */

/* Wavy clip-path using a DOM <clipPath> SVG element (works in Chrome/Safari/Firefox).
   mask-image with SVG data URL + feTurbulence filter is ignored by Chrome — this avoids that. */
function buildWavyPath(progress: number, w: number, h: number): string {
  if (progress <= 0 || !w || !h) return "M 0 0";
  const revealY = progress * (h + 60) - 10;
  if (revealY <= 0) return "M 0 0";

  const pad = 100;
  const amp = 22 * Math.min(1, progress * 3.5);
  const seg = 55;
  const cols = Math.ceil((w + pad * 2) / seg) + 1;

  let d = `M ${-pad} ${-pad} L ${w + pad} ${-pad} L ${w + pad} ${revealY}`;
  for (let i = cols; i >= 0; i--) {
    const x = w + pad - i * seg;
    const wave = (i % 2 === 0 ? 1 : -1) * amp;
    d += ` Q ${x + seg / 2} ${revealY + wave} ${x} ${revealY}`;
  }
  d += ` L ${-pad} ${revealY} Z`;
  return d;
}

/* ── Component ───────────────────────────────────────────────────── */

export function ChateauSection() {
  const sectionRef    = useRef<HTMLElement>(null);
  const leftColRef    = useRef<HTMLDivElement>(null);
  const inkLayerRef   = useRef<HTMLDivElement>(null);
  const clipPathRef   = useRef<SVGPathElement>(null);
  const wordRefs      = useRef<(HTMLSpanElement | null)[]>([]);

  /* Set initial word colors synchronously on mount */
  useEffect(() => {
    wordRefs.current.forEach((w) => { if (w) w.style.color = BASE_COLOR; });
  }, []);

  useEffect(() => {
    const section  = sectionRef.current;
    const inkLayer = inkLayerRef.current;
    const leftCol  = leftColRef.current;
    const clipEl   = clipPathRef.current;
    if (!section || !inkLayer || !leftCol || !clipEl) return;

    const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!words.length) return;

    let killed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gsapCtx: any;

    const maskProgress = { value: 0 };

    function updateMask(val: number) {
      const h = leftCol!.offsetHeight;
      const w = leftCol!.offsetWidth;
      clipEl!.setAttribute("d", buildWavyPath(val, w, h));
    }

    function onResize() { updateMask(maskProgress.value); }

    /* Init clip-path to hidden (progress = 0) */
    updateMask(0);

    async function init() {
      const { gsap }         = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (killed) return;

      gsap.registerPlugin(ScrollTrigger);

      gsapCtx = gsap.context(() => {
        /*
         * One shared timeline — scroll drives both phases.
         * Section is 220 vh tall; inner grid is sticky top:0 / 100 vh.
         * ScrollTrigger spans the full 220 vh (start "top top" → end "bottom bottom")
         * giving 120 vh of effective scroll travel mapped to timeline progress 0→1.
         *
         * Phase 1 — text   : 0 → 0.75
         *   stagger.amount=0.5 + per-word duration=0.25 → ends at t=0.75
         *
         * Phase 2 — illustration : 0.45 → 1.0
         *   starts at t=0.45, lasts 0.55 units → ends at t=1.0
         *
         * Overlap 0.45–0.75: illustration reveal starts mid-cascade.
         */
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end:   "bottom bottom",
            scrub: 0.4,
          },
        });

        /* Phase 1 — word-by-word colour cascade */
        tl.fromTo(
          words,
          { color: BASE_COLOR },
          {
            color:   REVEAL_COLOR,
            stagger: { amount: 0.5, from: "start" },
            duration: 0.25,
            ease:    "power1.inOut",
          },
          0, // start at beginning of timeline
        );

        /* Phase 2 — organic mask reveal (illustration) */
        tl.to(
          maskProgress,
          {
            value:    1,
            duration: 0.55,
            ease:     "power2.in",
            onUpdate() { updateMask(maskProgress.value); },
          },
          0.45, // start at 45 % of timeline
        );
      });

      window.addEventListener("resize", onResize, { passive: true });
    }

    init();

    return () => {
      killed = true;
      gsapCtx?.revert();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    /* Outer wrapper — 220 vh so the inner sticky panel has 120 vh of scroll travel */
    <section
      ref={sectionRef}
      className="border-b border-[var(--color-border)]"
      style={{ height: '220vh' }}
    >
      {/* Inner sticky panel — flex column: grid (flex-1) + carousel (88px) */}
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div
        className="grid md:grid-cols-2 relative"
        style={{ flex: 1, minHeight: 0 }}
      >
        {/* + markers at column intersection (top & bottom of vertical divider) */}
        <span
          className="qd-tick-plus--lg hidden md:block"
          style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", zIndex: 10 }}
          aria-hidden
        />
        <span
          className="qd-tick-plus--lg hidden md:block"
          style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", zIndex: 10 }}
          aria-hidden
        />

        {/* ── LEFT — 2-layer château, organic scroll-wipe ── */}
        <div
          ref={leftColRef}
          className="relative min-h-[80vw] md:min-h-0 border-b md:border-b-0 md:border-r border-[#1A1A1A]"
        >
          {/* Hidden SVG with clipPath — updated via JS as scroll progresses */}
          <svg aria-hidden style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
            <defs>
              <clipPath id="chateau-reveal-clip">
                <path ref={clipPathRef} d="M 0 0" />
              </clipPath>
            </defs>
          </svg>

          {/* Layer 1 — sketch (always visible), calée en bas à gauche, 84 % de hauteur */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '84%' }}>
            <Image
              src="/architectural/chateau-sketch.jpg"
              alt="Château — croquis architectural au trait"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain mix-blend-multiply"
              style={{ objectPosition: 'bottom left' }}
              draggable={false}
            />
          </div>

          {/* Layer 2 — inked (revealed by organic wavy clip-path) */}
          <div ref={inkLayerRef} className="absolute inset-0" style={{ clipPath: 'url(#chateau-reveal-clip)' }}>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '84%' }}>
              <Image
                src="/architectural/chateau-inked.jpg"
                alt="Château — illustration encrée avec ombres et disque rouge"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain mix-blend-multiply"
                style={{ objectPosition: 'bottom left' }}
                draggable={false}
              />
            </div>
          </div>
        </div>

        {/* ── RIGHT — editorial text + partner strip ── */}
        <div className="flex flex-col">

          {/* TOP — section label + GSAP word reveal + CTA */}
          <div className="flex flex-col justify-between flex-1 px-8 pt-10 pb-8 lg:px-12 lg:pt-14 lg:pb-10 gap-8">
            <h2 className="qd-display-xl !text-[clamp(1.5rem,2.4vw,2.8rem)] uppercase" style={{ lineHeight: '1.08' }}>
              {segments.map((seg, i) => {
                const inner = (
                  <span
                    key={i}
                    ref={(el) => { wordRefs.current[i] = el; }}
                    style={{ color: BASE_COLOR, display: "inline" }}
                  >
                    {seg.text}
                  </span>
                );
                return (
                  <span key={i}>
                    {seg.italic ? <em>{inner}</em> : inner}
                    {!seg.lineBreakAfter && i < segments.length - 1 && " "}
                    {seg.lineBreakAfter && <br />}
                  </span>
                );
              })}
            </h2>

            <ChateauCta />
          </div>

        </div>
      </div>

        {/* ── Full-width agency carousel ── */}
        <div
          className="shrink-0 overflow-hidden bg-[var(--color-paper)]"
          style={{ height: '88px', borderTop: '1px solid #1A1A1A' }}
          aria-label="Agences partenaires"
        >
          <style>{`
            @keyframes qd-chateau-marquee {
              from { transform: translateX(0); }
              to   { transform: translateX(-50%); }
            }
            .qd-chateau-marquee-track {
              display: flex;
              width: max-content;
              animation: qd-chateau-marquee 32s linear infinite;
            }
            .qd-chateau-marquee-track:hover { animation-play-state: paused; }
            .qd-chateau-partner-cell .qd-chateau-partner-logo {
              filter: grayscale(100%) contrast(1.2);
              opacity: 0.72;
              mix-blend-mode: multiply;
              transition: filter 280ms ease, opacity 280ms ease;
            }
            .qd-chateau-partner-cell:hover .qd-chateau-partner-logo {
              filter: grayscale(0%);
              opacity: 1;
            }
          `}</style>
          <div className="qd-chateau-marquee-track h-full">
            {[...agencyClients, ...agencyClients].map((client, i) => (
              <div
                key={i}
                className="qd-chateau-partner-cell flex items-center justify-center px-6 h-full"
                style={{ width: '148px', borderRight: '1px dashed #1A1A1A' }}
              >
                <div
                  className="qd-chateau-partner-logo relative"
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
    </section>
  );
}
