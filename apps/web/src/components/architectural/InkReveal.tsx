"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";

interface InkRevealProps {
  /** Image fond — croquis / wireframe (toujours visible) */
  srcSketch: string;
  /** Image dessus — version encrée / colorisée (révélée au survol) */
  srcInked: string;
  altSketch?: string;
  altInked?: string;
  /** Classe Tailwind d'aspect-ratio, ex. "aspect-[16/9]" */
  aspect?: string;
  className?: string;
  priority?: boolean;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function InkReveal({
  srcSketch,
  srcInked,
  altSketch = "Croquis architectural",
  altInked = "Illustration architecturale encrée",
  aspect = "aspect-[16/9]",
  className = "",
  priority = false,
}: InkRevealProps) {
  /*
   * Fill mode: when `aspect` is "" or not provided at the call-site the component
   * fills its parent with `absolute inset-0` instead of using an aspect-ratio class.
   * The parent must be `relative` with an explicit height (e.g. `min-h-*`).
   */
  const fillMode = aspect === "";
  /*
   * useId() garantit un ID unique par instance, crucial quand le composant
   * est monté plusieurs fois sur la même page (les IDs SVG sont globaux au doc).
   */
  const rawId = useId();
  const maskId = `ink-mask-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<SVGGElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const rafRef = useRef<number | null>(null);

  /*
   * Toutes les valeurs d'animation vivent dans un ref mutable —
   * on écrit directement dans le DOM (setAttribute / classList) sans
   * passer par useState, ce qui évite toute re-render à chaque frame.
   */
  const posRef = useRef({
    tx: -600, ty: 0,  // position cible (hors-écran au départ)
    cx: -600, cy: 0,  // position courante lissée
    inside: false,
    hinted: false,
  });

  useEffect(() => {
    if (!containerRef.current || !blobRef.current) return;

    const container = containerRef.current;
    const blob = blobRef.current;
    const pos = posRef.current;

    // ── Boucle d'animation ──────────────────────────────────────────────
    function tick() {
      const t = pos.inside ? 0.09 : 0.055;
      pos.cx = lerp(pos.cx, pos.tx, t);
      pos.cy = lerp(pos.cy, pos.ty, t);
      blob.setAttribute("transform", `translate(${pos.cx} ${pos.cy})`);
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);

    // ── Suivi souris ────────────────────────────────────────────────────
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
    function onMouseLeave() {
      pos.tx = -600;
      pos.inside = false;
    }

    // ── Suivi tactile ────────────────────────────────────────────────────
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
    function onTouchEnd() {
      pos.tx = -600;
      pos.inside = false;
    }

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
  }, []);

  return (
    <div
      ref={containerRef}
      className={
        fillMode
          ? `absolute inset-0 overflow-hidden cursor-crosshair select-none ${className}`
          : `relative ${aspect} w-full overflow-hidden cursor-crosshair select-none ${className}`
      }
    >
      {/*
       * Définition du masque SVG — élément caché (0×0).
       * maskUnits="userSpaceOnUse" : les coordonnées du blob sont en px
       * CSS relatifs au coin supérieur-gauche de l'élément masqué,
       * ce qui correspond exactement à ce que retourne getBoundingClientRect().
       * Les bornes larges (-2000 / 6000) garantissent que le blob
       * reste visible même en bord d'écran sans clip.
       */}
      <svg
        className="absolute overflow-hidden"
        style={{ width: 0, height: 0 }}
        aria-hidden
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="-2000"
            y="-2000"
            width="6000"
            height="5000"
          >
            {/* Fond noir = tout caché par défaut */}
            <rect x="-2000" y="-2000" width="6000" height="5000" fill="black" />

            {/*
             * Blob organique centré à l'origine (0,0).
             * translate() mis à jour par requestAnimationFrame → suivi souris.
             * Corps ~380 px large × 650 px haut + éclaboussures satellites.
             */}
            <g ref={blobRef}>
              {/* Corps principal */}
              <path
                fill="white"
                d="M 0,-290
                   C  70,-320  180,-275  200,-185
                   C  220,-95  140,-55   165, 30
                   C  190,115  290,140   265,235
                   C  240,330  120,345   110,440
                   C  100,535  180,580   150,665
                   C  120,750   15,760   -30,680
                   C  -75,600   -5,545   -30,455
                   C  -55,365 -170,345  -185,250
                   C -200,155 -100,125  -115, 30
                   C -130,-65 -225,-95  -205,-190
                   C -185,-285  -70,-260    0,-290 Z"
              />

              {/* Gouttes satellites */}
              <ellipse fill="white" cx="230"  cy="-270" rx="44" ry="27" transform="rotate(-28 230 -270)" />
              <ellipse fill="white" cx="-215" cy="-255" rx="34" ry="21" transform="rotate( 22 -215 -255)" />
              <ellipse fill="white" cx=" 275" cy=" 440" rx="30" ry="18" transform="rotate( 12  275  440)" />
              <ellipse fill="white" cx="-250" cy=" 520" rx="26" ry="16" transform="rotate(-15 -250  520)" />
              <ellipse fill="white" cx=" 310" cy="  65" rx="23" ry="14" transform="rotate(  5  310   65)" />
              <ellipse fill="white" cx="-300" cy=" 170" rx="20" ry="12" transform="rotate( -8 -300  170)" />

              {/* Micro-éclaboussures */}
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

      {/* ── Couche 1 : croquis (toujours visible) ── */}
      <Image
        src={srcSketch}
        alt={altSketch}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 80vw"
        className="object-cover"
        draggable={false}
      />

      {/* ── Couche 2 : version encrée (masquée par le blob SVG) ── */}
      <div
        className="absolute inset-0"
        style={{
          mask: `url(#${maskId})`,
          WebkitMask: `url(#${maskId})`,
        }}
      >
        <Image
          src={srcInked}
          alt={altInked}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 80vw"
          className="object-cover"
          draggable={false}
        />
      </div>

      {/* ── Hint "Survolez pour révéler" ── */}
      <p
        ref={hintRef}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 qd-nav-item opacity-50 pointer-events-none"
        style={{ transition: "opacity 600ms ease" }}
        aria-hidden
      >
        Survolez pour révéler
      </p>
    </div>
  );
}
