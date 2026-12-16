"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { SectionLabel } from "@/components/architectural/SectionLabel";
import { AnimatedButton } from "@/components/architectural/AnimatedButton";

/* ── Static data ──────────────────────────────────────────────────── */

const segments = [
  { text: "Du",            lineBreakAfter: false, italic: false },
  { text: "studio",        lineBreakAfter: false, italic: false },
  { text: "au",            lineBreakAfter: false, italic: false },
  { text: "château",       lineBreakAfter: true,  italic: false },
  { text: "dans",          lineBreakAfter: false, italic: false },
  { text: "le",            lineBreakAfter: false, italic: false },
  { text: "77,",           lineBreakAfter: true,  italic: false },
  { text: "nous",          lineBreakAfter: false, italic: false },
  { text: "gérons",        lineBreakAfter: false, italic: false },
  { text: "vos",           lineBreakAfter: true,  italic: false },
  { text: "diagnostics",   lineBreakAfter: false, italic: false },
  { text: "immobiliers",   lineBreakAfter: true,  italic: false },
  { text: "pour",          lineBreakAfter: false, italic: false },
  { text: "que",           lineBreakAfter: false, italic: false },
  { text: "vous",          lineBreakAfter: false, italic: false },
  { text: "signiez",       lineBreakAfter: true,  italic: false },
  { text: "l'esprit",      lineBreakAfter: false, italic: true  },
  { text: "libre.",        lineBreakAfter: false, italic: true  },
];

const clients = [
  { name: "COFRAC",         sub: "Accréditation" },
  { name: "BUREAU VERITAS", sub: "Certification" },
  { name: "GALIAN",         sub: "Assurance RCP" },
  { name: "SDI EXPERTISE",  sub: "Groupe"        },
  { name: "CDI-FNAIM",      sub: "Chambre"       },
];

const BASE_COLOR   = "#B8B7B2";
const REVEAL_COLOR = "#1A1A1A";

/* ── Helpers ──────────────────────────────────────────────────────── */

function buildMaskSvg(progress: number, w: number, h: number): string {
  /* Rect extends 300px above & beyond to avoid any top/side clipping.
     Only the bottom edge is organic — that's where feTurbulence shows. */
  const revealH = Math.max(0, progress * (h + 300) - 10);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs>` +
    `<filter id="f" x="-30%" y="-30%" width="160%" height="160%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.014 0.007" numOctaves="4" seed="5" result="noise"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="noise" scale="38" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter></defs>` +
    `<rect x="-300" y="-300" width="${w + 600}" height="${revealH + 300}" fill="white" filter="url(#f)"/>` +
    `</svg>`
  );
}

/* ── Component ───────────────────────────────────────────────────── */

export function ChateauSection() {
  const sectionRef  = useRef<HTMLElement>(null);
  const leftColRef  = useRef<HTMLDivElement>(null);
  const inkLayerRef = useRef<HTMLDivElement>(null);
  const wordRefs    = useRef<(HTMLSpanElement | null)[]>([]);

  /* Set initial word colors synchronously on mount */
  useEffect(() => {
    wordRefs.current.forEach((w) => { if (w) w.style.color = BASE_COLOR; });
  }, []);

  useEffect(() => {
    const section  = sectionRef.current;
    const inkLayer = inkLayerRef.current;
    const leftCol  = leftColRef.current;
    if (!section || !inkLayer || !leftCol) return;

    const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!words.length) return;

    let killed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gsapCtx: any;

    const maskProgress = { value: 0 };

    function updateMask(val: number) {
      const h = leftCol!.offsetHeight;
      const w = leftCol!.offsetWidth;
      if (!w || !h) return;

      const svg = buildMaskSvg(val, w, h);
      const url = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const s = inkLayer!.style as any;
      s.maskImage        = url;
      s.webkitMaskImage  = url;
      s.maskSize         = "100% 100%";
      s.webkitMaskSize   = "100% 100%";
      s.maskRepeat       = "no-repeat";
    }

    function onResize() { updateMask(maskProgress.value); }

    /* Hide inked layer immediately (progress = 0) */
    updateMask(0);

    async function init() {
      const { gsap }         = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (killed) return;

      gsap.registerPlugin(ScrollTrigger);

      gsapCtx = gsap.context(() => {
        /*
         * One shared timeline — scroll drives both phases.
         * Total duration: 1 unit → 100 % scroll progress.
         *
         * Phase 1 — text   : 0 → 0.75
         *   stagger.amount=0.5 + per-word duration=0.25 → ends at t=0.75
         *
         * Phase 2 — illustration : 0.60 → 1.0
         *   starts at t=0.60, lasts 0.40 units → ends at t=1.0
         *
         * Overlap 0.60–0.75: last two words reveal as illustration starts.
         */
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end:   "bottom 25%",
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
            duration: 0.4,
            ease:     "power2.in",
            onUpdate() { updateMask(maskProgress.value); },
          },
          0.6, // start at 60 % of timeline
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
    <section
      ref={sectionRef}
      className="border-b border-[var(--color-border)] overflow-hidden"
    >
      <div
        className="grid md:grid-cols-2 relative"
        style={{ minHeight: "88vh" }}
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
          className="relative min-h-[80vw] md:min-h-0 border-b md:border-b-0 md:border-r border-[var(--color-border)]"
        >
          {/* Layer 1 — sketch (always visible) */}
          <Image
            src="/architectural/chateau-sketch.jpg"
            alt="Château — croquis architectural au trait"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover mix-blend-multiply"
            draggable={false}
          />

          {/* Layer 2 — inked (revealed by organic descending mask) */}
          <div ref={inkLayerRef} className="absolute inset-0">
            <Image
              src="/architectural/chateau-inked.jpg"
              alt="Château — illustration encrée avec ombres et disque rouge"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover mix-blend-multiply"
              draggable={false}
            />
          </div>
        </div>

        {/* ── RIGHT — editorial text + partner strip ── */}
        <div className="flex flex-col">

          {/* TOP — section label + GSAP word reveal + CTA */}
          <div className="flex flex-col justify-between flex-1 px-8 pt-10 pb-8 lg:px-12 lg:pt-14 lg:pb-10 gap-8">
            <SectionLabel number="002">Expertise · Immobilier</SectionLabel>

            <div className="flex flex-col gap-6">
              <h2 className="qd-display-xl !text-[clamp(1.5rem,2.4vw,2.8rem)]">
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

              <p className="text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-[38ch]">
                Diagnostics obligatoires réalisés par des professionnels certifiés,
                avec des rapports remis sous 24–48&nbsp;h, prêts pour le notaire.
              </p>
            </div>

            <AnimatedButton
              href="/devis"
              label="Demander un devis"
              hoverLabel="→ Simulateur"
              variant="fill"
              pixelReveal
            />
          </div>

          {/* Separator with + markers at both ends */}
          <div
            className="relative shrink-0"
            style={{ borderTop: "1px solid #1A1A1A" }}
          >
            <span className="qd-tick-plus" style={{ position: "absolute", top: -7, left:  -7 }} aria-hidden />
            <span className="qd-tick-plus" style={{ position: "absolute", top: -7, right: -7 }} aria-hidden />
          </div>

          {/* BOTTOM — 5 partner columns (1px dashed between) */}
          <div
            className="shrink-0"
            style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)" }}
            aria-label="Partenaires et certifications"
          >
            {clients.map((c, i) => (
              <div
                key={c.name}
                className="group flex flex-col justify-center gap-1 px-3 py-5 cursor-default
                           transition-colors duration-200 hover:bg-[var(--color-stone)]"
                style={i < clients.length - 1 ? { borderRight: "1px dashed #1A1A1A" } : {}}
              >
                <span
                  className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-semibold
                             uppercase tracking-[0.1em] leading-tight
                             transition-colors duration-200
                             text-[#B0AEA9] group-hover:text-[var(--color-brand-blue)]"
                >
                  {c.name}
                </span>
                <span
                  className="font-[family-name:var(--font-plex-mono)] text-[8px] uppercase
                             tracking-[0.12em] transition-colors duration-200
                             text-[#D4D2CC] group-hover:text-[var(--color-ink-muted)]"
                >
                  {c.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
