"use client";

import { useRef } from "react";
import Image from "next/image";
import { CornerMarkers } from "./CornerMarkers";
import { CoordinateReadout } from "./CoordinateReadout";

type Variant = "maison" | "immeuble";

interface HeroBuildingInkedProps {
  variant?: Variant;
  label?: string;
  scale?: string;
  className?: string;
  coordinateLabel?: string;
  framed?: boolean;
  aspect?: string;
  hideLabels?: Array<"tl" | "tr" | "bl" | "br">;
}

const sources: Record<Variant, { desktop: string; mobile: string; alt: string; defaultLabel: string; defaultScale: string }> = {
  maison: {
    desktop: "/architectural/hero-maison-inked.webp",
    mobile: "/architectural/hero-maison-inked.mobile.webp",
    alt: "Rendu architectural à l'encre d'une maison individuelle française avec deux arbres nus et un disque terracotta — Quality'Diag diagnostic immobilier",
    defaultLabel: "[001] MAISON INDIVIDUELLE",
    defaultScale: "COUPE AA · ÉCH. 1:100",
  },
  immeuble: {
    desktop: "/architectural/hero-immeuble-inked.webp",
    mobile: "/architectural/hero-immeuble-inked.mobile.webp",
    alt: "Rendu architectural à l'encre d'un immeuble haussmannien avec balcons en fer forgé et disque terracotta — Quality'Diag diagnostic immobilier",
    defaultLabel: "[002] IMMEUBLE HAUSSMANNIEN",
    defaultScale: "ÉLÉVATION FAÇADE · ÉCH. 1:200",
  },
};

export function HeroBuildingInked({
  variant = "maison",
  label,
  scale,
  coordinateLabel = "SCANNER LE BÂTIMENT",
  className = "",
  framed = true,
  aspect = "aspect-[3/4] lg:aspect-[4/3]",
  hideLabels = [],
}: HeroBuildingInkedProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const src = sources[variant];
  const show = (k: "tl" | "tr" | "bl" | "br") => !hideLabels.includes(k);

  const inner = (
    <div
      ref={trackRef}
      className={`relative ${aspect} w-full bg-[var(--color-paper)] overflow-hidden`}
    >
        {/* Mobile portrait */}
        <Image
          src={src.mobile}
          alt={src.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover lg:hidden [filter:url(#qd-ink-wash)]"
        />
        {/* Desktop paysage */}
        <Image
          src={src.desktop}
          alt=""
          fill
          priority
          sizes="(max-width: 1280px) 50vw, 640px"
          className="hidden lg:block object-cover [filter:url(#qd-ink-wash)]"
          aria-hidden
        />

        {/* Labels techniques dans les coins */}
        {show("tl") && (
          <div className="qd-nav-item absolute top-4 left-4 opacity-80 z-10 bg-[var(--color-paper)]/70 px-2 py-1 backdrop-blur-[2px]">
            {scale ?? src.defaultScale}
          </div>
        )}
        {show("tr") && (
          <div className="qd-nav-item absolute top-4 right-4 opacity-80 z-10 bg-[var(--color-paper)]/70 px-2 py-1 backdrop-blur-[2px]">
            QUALITYDIAG · 2026
          </div>
        )}
        {show("bl") && (
          <div className="qd-nav-item absolute bottom-4 left-4 opacity-80 z-10 bg-[var(--color-paper)]/70 px-2 py-1 backdrop-blur-[2px]">
            {label ?? src.defaultLabel}
          </div>
        )}
        {show("br") && (
          <div className="qd-nav-item absolute bottom-4 right-4 opacity-80 z-10 bg-[var(--color-paper)]/70 px-2 py-1 backdrop-blur-[2px]">
            {variant === "maison" ? "R+1 · 9,80 m" : "R+5 · 18,40 m"}
          </div>
        )}

      {/* Coordinate readout qui suit la souris */}
      <CoordinateReadout trackRef={trackRef} label={coordinateLabel} />
    </div>
  );

  if (!framed) return <div className={`relative ${className}`}>{inner}</div>;

  return (
    <CornerMarkers size="lg" className={`relative ${className}`}>
      {inner}
    </CornerMarkers>
  );
}
