"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";

interface InkRevealScrollProps {
  srcSketch: string;
  srcInked: string;
  altSketch?: string;
  altInked?: string;
  /** Classe d'aspect-ratio ex. "aspect-[4/5]". Laisser vide pour remplir le parent (mode fill). */
  aspect?: string;
  className?: string;
  priority?: boolean;
}

export function InkRevealScroll({
  srcSketch,
  srcInked,
  altSketch = "Croquis architectural",
  altInked = "Illustration architecturale encrée",
  aspect = "aspect-[4/5]",
  className = "",
  priority = false,
}: InkRevealScrollProps) {
  const rawId = useId();
  const maskId = `scroll-mask-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const displayRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current || !revealRef.current) return;

    const container = containerRef.current;
    const reveal = revealRef.current;

    function getProgress() {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when bottom of section enters viewport, 1 when top of section reaches top of viewport
      const raw = (vh - rect.top) / (vh + rect.height * 0.5);
      return Math.max(0, Math.min(1, raw));
    }

    function tick() {
      const target = getProgress();
      progressRef.current = target;
      // Smooth the display value toward the target
      displayRef.current += (target - displayRef.current) * 0.06;
      const pct = displayRef.current * 100;
      // Wipe from bottom: clip inset removes from the top, so inset(0 0 X% 0) keeps the bottom X%
      // We want to reveal bottom-to-top, so we clip the top by (100 - pct)
      reveal.style.clipPath = `inset(${Math.max(0, 100 - pct)}% 0 0 0)`;
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const isFill = !aspect;

  return (
    <div
      ref={containerRef}
      className={
        isFill
          ? `absolute inset-0 overflow-hidden select-none ${className}`
          : `relative ${aspect} w-full overflow-hidden select-none ${className}`
      }
    >
      {/* SVG mask definition (unused for scroll, kept for future) */}
      <svg
        className="absolute overflow-hidden"
        style={{ width: 0, height: 0 }}
        aria-hidden
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect x="0" y="0" width="100%" height="100%" fill="black" />
          </mask>
        </defs>
      </svg>

      {/* Layer 1: sketch — always visible */}
      <Image
        src={srcSketch}
        alt={altSketch}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 60vw"
        className="object-cover object-top"
        draggable={false}
      />

      {/* Layer 2: inked — revealed by scroll via clip-path */}
      <div
        ref={revealRef}
        className="absolute inset-0"
        style={{ clipPath: "inset(100% 0 0 0)" }}
      >
        <Image
          src={srcInked}
          alt={altInked}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover object-top"
          draggable={false}
        />
      </div>

      {/* Scroll hint */}
      <p
        className="absolute bottom-4 left-1/2 -translate-x-1/2 qd-nav-item opacity-40 pointer-events-none whitespace-nowrap"
        aria-hidden
      >
        Faites défiler pour révéler
      </p>
    </div>
  );
}
