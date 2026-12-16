"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";

interface InkRevealProps {
  /** Image fond — croquis / wireframe (toujours visible) */
  srcSketch: string;
  /** Image dessus — version encrée / colorisée (révélée au survol ou au scroll) */
  srcInked: string;
  altSketch?: string;
  altInked?: string;
  /** Classe Tailwind d'aspect-ratio, ex. "aspect-[16/9]" */
  aspect?: string;
  className?: string;
  priority?: boolean;
  /**
   * "hover"      — blob organique qui suit la souris (comportement original)
   * "scroll-wipe" — masque pixelisé descendant piloté par le scroll
   */
  mode?: "hover" | "scroll-wipe";
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Taille d'un bloc pixel pour le wipe (en px CSS) */
const WIPE_BLOCK = 20;

export function InkReveal({
  srcSketch,
  srcInked,
  altSketch = "Croquis architectural",
  altInked = "Illustration architecturale encrée",
  aspect = "aspect-[16/9]",
  className = "",
  priority = false,
  mode = "hover",
}: InkRevealProps) {
  const fillMode = aspect === "";
  const rawId = useId();
  const maskId = `ink-mask-${rawId.replace(/:/g, "")}`;

  /* ── Refs communs ─────────────────────────────────────────── */
  const containerRef = useRef<HTMLDivElement>(null);

  /* ── Refs hover ───────────────────────────────────────────── */
  const blobRef = useRef<SVGGElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const rafRef = useRef<number | null>(null);
  const posRef = useRef({ tx: -600, ty: 0, cx: -600, cy: 0, inside: false, hinted: false });

  /* ── Refs scroll-wipe ─────────────────────────────────────── */
  const inkLayerRef = useRef<HTMLDivElement>(null);
  const wipeRafRef = useRef<number | null>(null);
  const wipeJitterRef = useRef<number[]>([]);
  const wipeSizeRef = useRef({ w: 0, h: 0, cols: 0, rows: 0 });
  const wipePendingRef = useRef(0);

  /* ── Effect hover ─────────────────────────────────────────── */
  useEffect(() => {
    if (mode !== "hover") return;
    if (!containerRef.current || !blobRef.current) return;

    const container = containerRef.current;
    const blob = blobRef.current;
    const pos = posRef.current;

    function tick() {
      const t = pos.inside ? 0.09 : 0.055;
      pos.cx = lerp(pos.cx, pos.tx, t);
      pos.cy = lerp(pos.cy, pos.ty, t);
      blob.setAttribute("transform", `translate(${pos.cx} ${pos.cy})`);
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);

    function onMouseMove(e: MouseEvent) {
      const r = container.getBoundingClientRect();
      pos.tx = e.clientX - r.left;
      pos.ty = e.clientY - r.top;
      pos.inside = true;
      if (!pos.hinted && hintRef.current) {
        hintRef.current.style.opacity = "0";
        pos.hinted = true;
      }
    }
    function onMouseLeave() { pos.tx = -600; pos.inside = false; }
    function onTouchMove(e: TouchEvent) {
      const r = container.getBoundingClientRect();
      const t0 = e.touches[0];
      pos.tx = t0.clientX - r.left;
      pos.ty = t0.clientY - r.top;
      pos.inside = true;
      if (!pos.hinted && hintRef.current) {
        hintRef.current.style.opacity = "0";
        pos.hinted = true;
      }
    }
    function onTouchEnd() { pos.tx = -600; pos.inside = false; }

    container.addEventListener("mousemove", onMouseMove, { passive: true });
    container.addEventListener("mouseleave", onMouseLeave);
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    container.addEventListener("touchend", onTouchEnd);

    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("touchend", onTouchEnd);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mode]);

  /* ── Effect scroll-wipe ───────────────────────────────────── */
  useEffect(() => {
    if (mode !== "scroll-wipe") return;
    const container = containerRef.current;
    const inkLayer = inkLayerRef.current;
    if (!container || !inkLayer) return;

    function setup() {
      const rect = container!.getBoundingClientRect();
      const w = rect.width || container!.offsetWidth;
      const h = rect.height || container!.offsetHeight;
      const cols = Math.max(1, Math.ceil(w / WIPE_BLOCK));
      const rows = Math.max(1, Math.ceil(h / WIPE_BLOCK));

      wipeSizeRef.current = { w, h, cols, rows };

      /* Jitter pré-calculé une fois par colonne — stable entre les frames */
      wipeJitterRef.current = Array.from(
        { length: cols },
        () => (Math.random() - 0.5) * 3.2,
      );

      redraw(wipePendingRef.current);
    }

    function redraw(progress: number) {
      const { w, h, cols, rows } = wipeSizeRef.current;
      const jitter = wipeJitterRef.current;
      if (!cols || !rows || !jitter.length) return;

      /* Ligne de révélation en unités de blocs, avec débordement pour le jitter */
      const revealRows = progress * (rows + 4) - 2;

      let rects = "";
      for (let c = 0; c < cols; c++) {
        const filled = Math.max(
          0,
          Math.min(rows, Math.round(revealRows + jitter[c])),
        );
        if (filled > 0) {
          rects += `<rect x="${c * WIPE_BLOCK}" y="0" width="${WIPE_BLOCK}" height="${filled * WIPE_BLOCK}"/>`;
        }
      }

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="white">${rects}</g></svg>`;
      const url = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;

      inkLayer!.style.maskImage = url;
      (inkLayer!.style as CSSStyleDeclaration & { webkitMaskImage: string }).webkitMaskImage = url;
      inkLayer!.style.maskSize = "100% 100%";
      (inkLayer!.style as CSSStyleDeclaration & { webkitMaskSize: string }).webkitMaskSize = "100% 100%";
      inkLayer!.style.maskRepeat = "no-repeat";
    }

    function computeProgress() {
      const rect = container!.getBoundingClientRect();
      const viewH = window.innerHeight;
      /* Commence quand ~15 % du panneau est visible, termine quand 85 % a défilé */
      const entered = viewH - rect.top;
      const triggerStart = viewH * 0.1;
      const triggerEnd = viewH * 0.85;
      return Math.max(0, Math.min(1, (entered - triggerStart) / (triggerEnd - triggerStart)));
    }

    function onScroll() {
      wipePendingRef.current = computeProgress();
      if (wipeRafRef.current !== null) return;
      wipeRafRef.current = requestAnimationFrame(() => {
        wipeRafRef.current = null;
        redraw(wipePendingRef.current);
      });
    }

    /* Setup initial + écoutes */
    setup();
    onScroll(); // état initial sans attendre un scroll
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", setup, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", setup);
      if (wipeRafRef.current !== null) cancelAnimationFrame(wipeRafRef.current);
    };
  }, [mode]);

  /* ── Render commun ────────────────────────────────────────── */
  const wrapClass = fillMode
    ? `absolute inset-0 overflow-hidden select-none isolate ${mode === "hover" ? "cursor-crosshair" : ""} ${className}`
    : `relative ${aspect} w-full overflow-hidden select-none isolate ${mode === "hover" ? "cursor-crosshair" : ""} ${className}`;

  return (
    <div ref={containerRef} className={wrapClass}>

      {/* ── Masque SVG hover (inchangé) ── */}
      {mode === "hover" && (
        <svg
          className="absolute overflow-hidden"
          style={{ width: 0, height: 0 }}
          aria-hidden
          focusable="false"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="5000">
              <rect x="-2000" y="-2000" width="6000" height="5000" fill="black" />
              <g ref={blobRef}>
                <path fill="white" d="M 0,-290 C  70,-320  180,-275  200,-185 C  220,-95  140,-55   165, 30 C  190,115  290,140   265,235 C  240,330  120,345   110,440 C  100,535  180,580   150,665 C  120,750   15,760   -30,680 C  -75,600   -5,545   -30,455 C  -55,365 -170,345  -185,250 C -200,155 -100,125  -115, 30 C -130,-65 -225,-95  -205,-190 C -185,-285  -70,-260    0,-290 Z" />
                <ellipse fill="white" cx="230"  cy="-270" rx="44" ry="27" transform="rotate(-28 230 -270)" />
                <ellipse fill="white" cx="-215" cy="-255" rx="34" ry="21" transform="rotate( 22 -215 -255)" />
                <ellipse fill="white" cx=" 275" cy=" 440" rx="30" ry="18" transform="rotate( 12  275  440)" />
                <ellipse fill="white" cx="-250" cy=" 520" rx="26" ry="16" transform="rotate(-15 -250  520)" />
                <ellipse fill="white" cx=" 310" cy="  65" rx="23" ry="14" transform="rotate(  5  310   65)" />
                <ellipse fill="white" cx="-300" cy=" 170" rx="20" ry="12" transform="rotate( -8 -300  170)" />
                <circle fill="white" cx=" 165" cy="-378" r="13" />
                <circle fill="white" cx="-155" cy="-365" r="10" />
                <circle fill="white" cx=" 400" cy=" -75" r="10" />
                <circle fill="white" cx="-385" cy=" 300" r="11" />
                <circle fill="white" cx=" 350" cy=" 680" r=" 9" />
                <circle fill="white" cx="-130" cy=" 760" r=" 8" />
                <circle fill="white" cx=" 240" cy="-190" r=" 7" />
                <circle fill="white" cx="-240" cy=" 420" r=" 7" />
              </g>
            </mask>
          </defs>
        </svg>
      )}

      {/* ── Couche 1 : croquis (toujours visible) ── */}
      <Image
        src={srcSketch}
        alt={altSketch}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 80vw"
        className="object-cover mix-blend-multiply"
        draggable={false}
      />

      {/* ── Couche 2 : version encrée ── */}
      {mode === "hover" ? (
        <div
          className="absolute inset-0"
          style={{ mask: `url(#${maskId})`, WebkitMask: `url(#${maskId})` }}
        >
          <Image
            src={srcInked}
            alt={altInked}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="object-cover mix-blend-multiply"
            draggable={false}
          />
        </div>
      ) : (
        <div
          ref={inkLayerRef}
          className="absolute inset-0"
          /* Le masque SVG est injecté dynamiquement via JS */
        >
          <Image
            src={srcInked}
            alt={altInked}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="object-cover mix-blend-multiply"
            draggable={false}
          />
        </div>
      )}

      {/* ── Hint hover uniquement ── */}
      {mode === "hover" && (
        <p
          ref={hintRef}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 qd-nav-item opacity-50 pointer-events-none"
          style={{ transition: "opacity 600ms ease" }}
          aria-hidden
        >
          Survolez pour révéler
        </p>
      )}
    </div>
  );
}
