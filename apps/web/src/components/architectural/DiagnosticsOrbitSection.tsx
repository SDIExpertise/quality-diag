"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OrbitList } from "./OrbitList";
import { diagnostics } from "@/data/diagnostics";

const VENTE_LOCATION_SLUGS = new Set([
  "vente",
  "location",
]);

const venteLocationItems = diagnostics.filter((d) =>
  VENTE_LOCATION_SLUGS.has(d.category),
);
const travauxDemolitionItems = diagnostics.filter(
  (d) => !VENTE_LOCATION_SLUGS.has(d.category),
);

const CATEGORIES = [
  {
    id: "vente" as const,
    label: "01 / VENTE & LOCATION",
    items: venteLocationItems,
  },
  {
    id: "travaux" as const,
    label: "02 / TRAVAUX & DÉMOLITION",
    items: travauxDemolitionItems,
  },
];

type CategoryId = "vente" | "travaux";

export function DiagnosticsOrbitSection() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("vente");
  const [activeIndex, setActiveIndex] = useState(0);
  const prevIndexRef = useRef(0);

  const catIndex = CATEGORIES.findIndex((c) => c.id === activeCategory);
  const currentItems = CATEGORIES[catIndex].items;
  const currentDiag = currentItems[activeIndex] ?? currentItems[0];
  const displayIndex = activeIndex + 1;
  const totalCount = currentItems.length;

  function handleValueChange(newIndex: number) {
    const count = currentItems.length;
    const prev = prevIndexRef.current;

    // Forward wrap: last → 0
    if (prev === count - 1 && newIndex === 0) {
      const nextCat = CATEGORIES[(catIndex + 1) % CATEGORIES.length];
      prevIndexRef.current = 0;
      setActiveCategory(nextCat.id);
      setActiveIndex(0);
      return;
    }

    // Backward wrap: 0 → last
    if (prev === 0 && newIndex === count - 1) {
      const prevCat =
        CATEGORIES[(catIndex - 1 + CATEGORIES.length) % CATEGORIES.length];
      const lastIndex = prevCat.items.length - 1;
      prevIndexRef.current = lastIndex;
      setActiveCategory(prevCat.id);
      setActiveIndex(lastIndex);
      return;
    }

    prevIndexRef.current = newIndex;
    setActiveIndex(newIndex);
  }

  function handleTabClick(id: CategoryId) {
    prevIndexRef.current = 0;
    setActiveCategory(id);
    setActiveIndex(0);
  }

  return (
    <div className="border border-[#1A1A1A] flex flex-col lg:flex-row min-h-[540px]">
      {/* ── Colonne gauche ── */}
      <div className="lg:w-1/2 flex flex-col border-b lg:border-b-0 lg:border-r border-[#1A1A1A]">
        {/* Tabs */}
        <div className="flex border-b border-[#1A1A1A]">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                onClick={() => handleTabClick(cat.id)}
                className="flex-1 px-6 py-4 text-left font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] transition-colors border-r last:border-r-0 border-[#1A1A1A]"
                style={{
                  backgroundColor: isActive ? "#163A6D" : "transparent",
                  color: isActive ? "#F4F3EF" : "#686C72",
                  borderRadius: 0,
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Orbit List — re-keyed on category change to reset position */}
        <div className="flex-1">
          <OrbitList
            key={activeCategory}
            items={currentItems.map((d) => ({ id: d.slug, label: d.name }))}
            value={activeIndex}
            defaultValue={0}
            onValueChange={handleValueChange}
            autoPlay={false}
            itemHeight={28}
            radius={520}
            shift={52}
            accent="#E63900"
            className="h-full min-h-[440px] rounded-none"
          />
        </div>
      </div>

      {/* ── Colonne droite ── */}
      <div className="lg:w-1/2 flex flex-col justify-between p-10 lg:p-12">
        {/* Index + titre + description */}
        <div>
          <div className="flex items-center gap-4">
            <span
              className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] tabular-nums"
              style={{ color: "#E63900" }}
            >
              {String(displayIndex).padStart(2, "0")} /{" "}
              {String(totalCount).padStart(2, "0")}
            </span>
            <span
              className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] px-2 py-0.5"
              style={{ color: "#F4F3EF", backgroundColor: "#163A6D" }}
            >
              {activeCategory === "vente" ? "VENTE & LOCATION" : "TRAVAUX & DÉMOLITION"}
            </span>
          </div>

          <h3
            key={`${activeCategory}-${activeIndex}-title`}
            className="mt-4 font-[family-name:var(--font-space-grotesk)] font-semibold leading-tight"
            style={{ fontSize: "2rem", color: "#1A1A1A" }}
          >
            {currentDiag.name}
          </h3>

          <p
            key={`${activeCategory}-${activeIndex}-desc`}
            className="mt-5 text-sm leading-relaxed text-[var(--color-ink-muted)] max-w-sm"
          >
            {currentDiag.shortDescription}
          </p>
        </div>

        {/* Mini-grille caractéristiques */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 border border-[#1A1A1A]">
          <div className="p-5 border-b sm:border-b-0 sm:border-r border-[#1A1A1A]">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Validité
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.validity ?? "Variable"}
            </span>
          </div>
          <div className="p-5 border-b sm:border-b-0 sm:border-r border-[#1A1A1A]">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Biens concernés
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.useCases[0]}
            </span>
          </div>
          <div className="p-5">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Intervention
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.duration}
            </span>
          </div>
        </div>

        {/* Boutons */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/devis"
            className="inline-flex items-center gap-2 border border-[#1A1A1A] px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-brand-blue)] hover:border-[var(--color-brand-blue)] hover:text-[#F4F3EF]"
            style={{ borderRadius: 0 }}
          >
            Demander un devis
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/diagnostics/${currentDiag.slug}`}
            className="inline-flex items-center gap-2 px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-red)] transition-colors hover:text-[var(--color-brand-blue)]"
          >
            Voir la fiche complète
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
