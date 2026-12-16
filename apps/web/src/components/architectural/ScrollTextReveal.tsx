"use client";

import { useEffect, useRef } from "react";

export type TextSegment = {
  text: string;
  /** Rend le mot en <em> (italic + light weight, hérité de qd-display-*) */
  italic?: boolean;
  /** Insère un <br /> après ce mot */
  lineBreakAfter?: boolean;
};

interface ScrollTextRevealProps {
  segments: TextSegment[];
  as?: "h1" | "h2" | "h3";
  /** Classe qd-display-* ou toute autre classe de typographie */
  displayClass?: string;
  className?: string;
  /**
   * Opacité de base (état "non révélé").
   * À 0.18 sur fond --color-paper, le texte apparaît gris clair.
   */
  baseOpacity?: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function ScrollTextReveal({
  segments,
  as: Tag = "h2",
  displayClass = "qd-display-xl",
  className = "",
  baseOpacity = 0.18,
}: ScrollTextRevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  /* Un ref par segment : stocke le <span> ou l'<em> wrappant le texte */
  const wordRefs = useRef<(HTMLElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const totalWords = segments.length;

    /* ── Calcul du progress ────────────────────────────────────────────
     * On ancre le scroll sur la position de ce composant.
     * Début : quand le haut de l'élément atteint 90 % de la hauteur viewport.
     * Fin   : quand le haut de l'élément atteint 30 % de la hauteur viewport.
     */
    function computeProgress() {
      const rect = container!.getBoundingClientRect();
      const viewH = window.innerHeight;
      const entered = viewH * 0.9 - rect.top;
      const range = viewH * 0.6;
      return Math.max(0, Math.min(1, entered / range));
    }

    /* ── Application des opacités ─────────────────────────────────────
     * Les mots se révèlent en séquence avec un léger chevauchement.
     * staggerWindow = part du range de progress consacrée à chaque mot.
     */
    function applyOpacity(progress: number) {
      const staggerWindow = 0.28;

      wordRefs.current.forEach((el, i) => {
        if (!el) return;
        const start = (i / Math.max(totalWords - 1, 1)) * (1 - staggerWindow);
        const opacity =
          baseOpacity +
          (1 - baseOpacity) * smoothstep(start, start + staggerWindow, progress);
        el.style.opacity = String(opacity.toFixed(3));
      });
    }

    /* ── Boucle RAF ────────────────────────────────────────────────────
     * Lance seulement quand l'élément est dans le viewport.
     */
    function tick() {
      if (!isVisibleRef.current) {
        rafRef.current = null;
        return;
      }
      applyOpacity(computeProgress());
      rafRef.current = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }
    function stopLoop() {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }

    /* ── IntersectionObserver ──────────────────────────────────────────
     * Démarre / arrête la boucle selon la visibilité.
     */
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0].isIntersecting;
        if (isVisibleRef.current) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "200px 0px 200px 0px" },
    );

    observer.observe(container);

    /* État initial */
    applyOpacity(computeProgress());

    return () => {
      observer.disconnect();
      stopLoop();
    };
  }, [segments, baseOpacity]);

  return (
    <Tag
      ref={containerRef as React.RefObject<HTMLHeadingElement>}
      className={`${displayClass} ${className}`}
    >
      {segments.map((seg, i) => {
        const inner = (
          <span
            key={i}
            ref={(el) => { wordRefs.current[i] = el; }}
            style={{
              opacity: baseOpacity,
              display: "inline",
              /* Transition très courte : lisse les frames sans sacrifier le scrubbing */
              transition: "opacity 80ms linear",
            }}
          >
            {seg.text}
          </span>
        );

        return (
          <span key={i}>
            {seg.italic ? <em>{inner}</em> : inner}
            {/* Espace entre les mots (sauf en fin de ligne) */}
            {!seg.lineBreakAfter && i < segments.length - 1 && " "}
            {seg.lineBreakAfter && <br />}
          </span>
        );
      })}
    </Tag>
  );
}
