"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/* ─── Hotspot data ─────────────────────────────────────────────────────────── */

interface Hotspot {
  id: string;
  label: string;
  slug: string;
  x: number; // % from left
  y: number; // % from top
  code: string;
}

const HOTSPOTS: Hotspot[] = [
  { id: "amiante",        label: "Amiante",       slug: "amiante",           x: 46, y: 14, code: "REG · 03" },
  { id: "audit",          label: "Audit énerg.",   slug: "audit-energetique", x: 61, y: 30, code: "REG · 02" },
  { id: "dpe",            label: "DPE",            slug: "dpe",               x: 72, y: 44, code: "REG · 01" },
  { id: "electricite",    label: "Électricité",    slug: "electricite",       x: 69, y: 60, code: "REG · 05" },
  { id: "plomb",          label: "Plomb CREP",     slug: "plomb",             x: 51, y: 64, code: "REG · 04" },
  { id: "gaz",            label: "Gaz",            slug: "gaz",               x: 33, y: 68, code: "REG · 06" },
  { id: "termites",       label: "Termites",       slug: "termites",          x: 56, y: 84, code: "REG · 07" },
  { id: "assainissement", label: "Assainissement", slug: "assainissement",    x: 24, y: 82, code: "REG · 12" },
];

/* ─── HotspotMarker subcomponent ───────────────────────────────────────────── */

function HotspotMarker({
  hotspot,
  active,
  onToggle,
}: {
  hotspot: Hotspot;
  active: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      className="absolute"
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, transform: "translate(-50%, -50%)" }}
    >
      {/* Pulsing ring */}
      <span
        className="absolute inset-0 rounded-full"
        style={{
          width: 24,
          height: 24,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "var(--color-brand-red)",
          opacity: 0.35,
          animation: "qd-hotspot-pulse 1.8s ease-out infinite",
        }}
        aria-hidden
      />

      {/* Dot button */}
      <button
        type="button"
        onClick={() => onToggle(hotspot.id)}
        className="relative z-10 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-red)]"
        style={{
          width: 12,
          height: 12,
          background: "var(--color-brand-red)",
          boxShadow: "0 0 0 2px rgba(255,255,255,0.7)",
        }}
        aria-label={`Diagnostic ${hotspot.label}`}
        aria-expanded={active}
      />

      {/* Tooltip */}
      {active && (
        <Link
          href={`/diagnostics/${hotspot.slug}`}
          className="absolute z-20 flex flex-col gap-0.5 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            left: 20,
            top: "50%",
            transform: "translateY(-50%)",
            background: "var(--color-brand-red)",
            padding: "6px 10px",
            minWidth: 110,
            whiteSpace: "nowrap",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: 9,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "rgba(255,255,255,0.75)",
            }}
          >
            {hotspot.code}
          </span>
          <span
            style={{
              fontFamily: "var(--font-space-grotesk)",
              fontSize: 13,
              fontWeight: 600,
              color: "#ffffff",
            }}
          >
            {hotspot.label}
          </span>
        </Link>
      )}
    </div>
  );
}

/* ─── Blueprint SVG grid ───────────────────────────────────────────────────── */

function BlueprintGrid() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <pattern id="bp-grid-small" width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="var(--color-brand-blue)"
            strokeWidth="0.5"
            strokeOpacity="0.06"
          />
        </pattern>
        <pattern id="bp-grid-large" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="url(#bp-grid-small)" />
          <path
            d="M 100 0 L 0 0 0 100"
            fill="none"
            stroke="var(--color-brand-blue)"
            strokeWidth="1"
            strokeOpacity="0.09"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bp-grid-large)" />
    </svg>
  );
}

/* ─── BuildingScannerHero ──────────────────────────────────────────────────── */

interface DragState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export function BuildingScannerHero() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [coord, setCoord] = useState({ x: 0, y: 0 });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  /* Detect mobile on mount */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    setIsMobile(mq.matches);
    // On mobile reveal hotspots immediately
    if (mq.matches) setRevealed(true);
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (e.matches) setRevealed(true);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  /* Close active tooltip when clicking outside */
  useEffect(() => {
    if (!activeId) return;
    const handler = () => setActiveId(null);
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [activeId]);

  /* ── Pointer event helpers ─────────────────────────────────────────────── */

  const getRelativeCoords = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: Math.round(clientX - rect.left),
      y: Math.round(clientY - rect.top),
    };
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isMobile) return;
      // Don't start drag when clicking hotspot buttons
      if ((e.target as HTMLElement).closest("button, a")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const { x, y } = getRelativeCoords(e.clientX, e.clientY);
      setDrag({ startX: x, startY: y, currentX: x, currentY: y });
      setCoord({ x, y });
      setActiveId(null);
    },
    [isMobile, getRelativeCoords]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      const { x, y } = getRelativeCoords(e.clientX, e.clientY);
      setCoord({ x, y });
      setDrag((prev) =>
        prev ? { ...prev, currentX: x, currentY: y } : null
      );
    },
    [drag, getRelativeCoords]
  );

  const onPointerUp = useCallback(() => {
    if (!drag) return;
    const dx = Math.abs(drag.currentX - drag.startX);
    const dy = Math.abs(drag.currentY - drag.startY);
    if (dx > 20 || dy > 20) {
      setRevealed(true);
    }
    setDrag(null);
  }, [drag]);

  const onPointerLeave = useCallback(() => {
    if (drag) {
      const dx = Math.abs(drag.currentX - drag.startX);
      const dy = Math.abs(drag.currentY - drag.startY);
      if (dx > 20 || dy > 20) setRevealed(true);
      setDrag(null);
    }
  }, [drag]);

  const handleHotspotToggle = useCallback(
    (id: string) => {
      setActiveId((prev) => (prev === id ? null : id));
    },
    []
  );

  /* ── Compute selection rect ─────────────────────────────────────────────── */

  const selectionRect = drag
    ? {
        left: Math.min(drag.startX, drag.currentX),
        top: Math.min(drag.startY, drag.currentY),
        width: Math.abs(drag.currentX - drag.startX),
        height: Math.abs(drag.currentY - drag.startY),
      }
    : null;

  const dragDistance = drag
    ? Math.abs(drag.currentX - drag.startX) + Math.abs(drag.currentY - drag.startY)
    : 0;

  return (
    <>
      {/* Keyframe injection */}
      <style>{`
        @keyframes qd-hotspot-pulse {
          0%   { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
        }
        @keyframes qd-hotspot-appear {
          from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
          to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
      `}</style>

      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden select-none ${
          isMobile ? "aspect-[4/3]" : "aspect-[21/9]"
        } ${!isMobile ? "cursor-crosshair" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
        aria-label="Carte interactive du bâtiment — cliquez et glissez pour scanner"
      >
        {/* Blueprint grid background */}
        <BlueprintGrid />

        {/* Building image */}
        <Image
          src={
            isMobile
              ? "/architectural/hero-maison-inked.mobile.webp"
              : "/architectural/hero-maison-inked.webp"
          }
          alt="Maison — illustration architecturale Quality'Diag"
          fill
          priority
          sizes="100vw"
          className="object-cover"
          draggable={false}
        />

        {/* Selection rectangle during drag */}
        {selectionRect && selectionRect.width > 4 && selectionRect.height > 4 && (
          <div
            className="absolute pointer-events-none"
            style={{
              left: selectionRect.left,
              top: selectionRect.top,
              width: selectionRect.width,
              height: selectionRect.height,
              background: "rgba(198,83,88,0.22)",
              border: "1.5px solid var(--color-brand-red)",
            }}
            aria-hidden
          >
            {/* Corner crosses */}
            {(
              [
                { top: -5, left: -5 },
                { top: -5, right: -5 },
                { bottom: -5, left: -5 },
                { bottom: -5, right: -5 },
              ] as React.CSSProperties[]
            ).map((style, i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  ...style,
                  width: 10,
                  height: 10,
                  background: `
                    linear-gradient(var(--color-brand-red), var(--color-brand-red)) center/1.5px 100% no-repeat,
                    linear-gradient(var(--color-brand-red), var(--color-brand-red)) center/100% 1.5px no-repeat
                  `,
                }}
                aria-hidden
              />
            ))}
          </div>
        )}

        {/* Coordinate readout near cursor */}
        {drag && dragDistance > 8 && (
          <div
            className="absolute pointer-events-none z-30"
            style={{
              left: coord.x + 14,
              top: coord.y + 14,
              fontFamily: "var(--font-plex-mono)",
              fontSize: 11,
              color: "var(--color-brand-red)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              background: "rgba(243,241,236,0.88)",
              padding: "3px 7px",
              border: "1px solid var(--color-brand-red)",
              lineHeight: 1.4,
            }}
            aria-hidden
          >
            X:{String(coord.x).padStart(3, "0")}px Y:{String(coord.y).padStart(3, "0")}px
          </div>
        )}

        {/* Hotspot markers — appear after first drag or on mobile */}
        {revealed &&
          HOTSPOTS.map((h) => (
            <HotspotMarker
              key={h.id}
              hotspot={h}
              active={activeId === h.id}
              onToggle={handleHotspotToggle}
            />
          ))}

        {/* Hint text — hidden on mobile (hotspots always visible) */}
        {!isMobile && !revealed && !drag && (
          <p
            className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none"
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.14em",
              color: "var(--color-brand-red)",
              opacity: 0.8,
              background: "rgba(243,241,236,0.82)",
              padding: "5px 12px",
              border: "1px solid rgba(198,83,88,0.3)",
            }}
            aria-hidden
          >
            ← Cliquez et glissez pour scanner le bâtiment →
          </p>
        )}

        {/* Technical corner labels */}
        <div
          className="absolute bottom-3 left-4 pointer-events-none"
          style={{
            fontFamily: "var(--font-plex-mono)",
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "rgba(36,73,106,0.55)",
          }}
          aria-hidden
        >
          COUPE BB · ÉCH. 1:200 &nbsp;|&nbsp; QUALITYDIAG · 2026
        </div>
        <div
          className="absolute bottom-3 right-4 pointer-events-none"
          style={{
            fontFamily: "var(--font-plex-mono)",
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "rgba(36,73,106,0.55)",
          }}
          aria-hidden
        >
          SCAN · INTERACTIF
        </div>
      </div>
    </>
  );
}
