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
  color: string;
}

const HOTSPOTS: Hotspot[] = [
  { id: "amiante",        label: "Amiante",       slug: "amiante",           x: 48, y: 18, code: "REG · 03", color: "#e55c5c" },
  { id: "audit",          label: "Audit énerg.",   slug: "audit-energetique", x: 68, y: 28, code: "REG · 02", color: "#f59e0b" },
  { id: "dpe",            label: "DPE",            slug: "dpe",               x: 78, y: 44, code: "REG · 01", color: "#34d399" },
  { id: "electricite",    label: "Électricité",    slug: "electricite",       x: 72, y: 60, code: "REG · 05", color: "#60a5fa" },
  { id: "plomb",          label: "Plomb CREP",     slug: "plomb",             x: 54, y: 66, code: "REG · 04", color: "#a78bfa" },
  { id: "gaz",            label: "Gaz",            slug: "gaz",               x: 36, y: 70, code: "REG · 06", color: "#fb923c" },
  { id: "termites",       label: "Termites",       slug: "termites",          x: 58, y: 84, code: "REG · 07", color: "#f472b6" },
  { id: "assainissement", label: "Assainissement", slug: "assainissement",    x: 26, y: 80, code: "REG · 12", color: "#2dd4bf" },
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
  const tooltipLeft = hotspot.x > 65;

  return (
    <div
      className="absolute"
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, transform: "translate(-50%, -50%)" }}
    >
      {/* Outer glow halo – large, slow fade */}
      <span
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 48,
          height: 48,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: hotspot.color,
          opacity: 0,
          filter: `blur(10px)`,
          animation: "qd-halo-glow 2.4s ease-in-out infinite",
        }}
        aria-hidden
      />
      {/* Mid pulse ring */}
      <span
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 28,
          height: 28,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          border: `1.5px solid ${hotspot.color}`,
          opacity: 0,
          animation: "qd-halo-ring 2.4s ease-out infinite",
        }}
        aria-hidden
      />

      {/* Dot button */}
      <button
        type="button"
        onClick={() => onToggle(hotspot.id)}
        className="relative z-10 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 transition-transform hover:scale-125"
        style={{
          width: 10,
          height: 10,
          background: hotspot.color,
          boxShadow: `0 0 0 2px rgba(0,0,0,0.6), 0 0 12px 2px ${hotspot.color}80`,
        }}
        aria-label={`Diagnostic ${hotspot.label}`}
        aria-expanded={active}
      />

      {/* Tooltip */}
      {active && (
        <Link
          href={`/diagnostics/${hotspot.slug}`}
          className="absolute z-20 flex flex-col gap-0.5 no-underline focus-visible:outline-none"
          style={{
            ...(tooltipLeft
              ? { right: 20, left: "auto" }
              : { left: 20 }),
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(10,14,20,0.92)",
            border: `1px solid ${hotspot.color}60`,
            padding: "7px 12px",
            minWidth: 120,
            whiteSpace: "nowrap",
            boxShadow: `0 0 20px ${hotspot.color}30`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: 9,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: hotspot.color,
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
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: 9,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "rgba(255,255,255,0.4)",
              marginTop: 2,
            }}
          >
            Voir le diagnostic →
          </span>
        </Link>
      )}
    </div>
  );
}

/* ─── Blueprint SVG grid overlay ───────────────────────────────────────────── */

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
            stroke="#ffffff"
            strokeWidth="0.3"
            strokeOpacity="0.03"
          />
        </pattern>
        <pattern id="bp-grid-large" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="url(#bp-grid-small)" />
          <path
            d="M 100 0 L 0 0 0 100"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.6"
            strokeOpacity="0.05"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bp-grid-large)" />
    </svg>
  );
}

/* ─── BuildingScannerHero ──────────────────────────────────────────────────── */

export function BuildingScannerHero({ containerClassName }: { containerClassName?: string }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  /* Close active tooltip when clicking outside */
  useEffect(() => {
    if (!activeId) return;
    const handler = () => setActiveId(null);
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [activeId]);

  const handleHotspotToggle = useCallback((id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <>
      <style>{`
        @keyframes qd-halo-glow {
          0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
          50%  { opacity: 0.55; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(1.4); }
        }
        @keyframes qd-halo-ring {
          0%   { opacity: 0.9; transform: translate(-50%, -50%) scale(0.4); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(2.2); }
        }
        @keyframes qd-hotspot-appear {
          from { opacity: 0; transform: translate(-50%, -50%) scale(0.4); }
          to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
      `}</style>

      <div
        className={containerClassName ?? "relative w-full overflow-hidden select-none aspect-[4/3] lg:aspect-[21/9]"}
        aria-label="Carte interactive du bâtiment — cliquez sur un point pour accéder au diagnostic"
      >
        {/* Dark blueprint image */}
        <Image
          src="/architectural/hero-blueprint-dark.jpg"
          alt="Plan architectural du bâtiment — Quality'Diag"
          fill
          priority
          sizes="100vw"
          className="object-cover"
          draggable={false}
        />

        {/* Subtle dark vignette to give depth */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 85% 85% at 50% 45%, transparent 40%, rgba(0,0,0,0.55) 100%)",
          }}
          aria-hidden
        />

        {/* Blueprint grid overlay */}
        <BlueprintGrid />

        {/* Hotspot markers — always visible */}
        {HOTSPOTS.map((h) => (
          <HotspotMarker
            key={h.id}
            hotspot={h}
            active={activeId === h.id}
            onToggle={handleHotspotToggle}
          />
        ))}

        {/* Technical corner labels */}
        <div
          className="absolute bottom-3 left-4 pointer-events-none"
          style={{
            fontFamily: "var(--font-plex-mono)",
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "rgba(255,255,255,0.3)",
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
            color: "rgba(255,255,255,0.3)",
          }}
          aria-hidden
        >
          SCAN · INTERACTIF
        </div>
      </div>
    </>
  );
}
