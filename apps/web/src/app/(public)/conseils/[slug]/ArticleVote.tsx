"use client";

import { useState } from "react";

export function ArticleVote() {
  const [voted, setVoted] = useState<"oui" | "non" | null>(null);

  if (voted) {
    return (
      <div className="flex items-center gap-4">
        <span className="h-px w-8 bg-[#1A1A1A]/20" />
        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A]/40">
          Merci pour votre retour
        </span>
        <span className="h-px w-8 bg-[#1A1A1A]/20" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A]/50 shrink-0">
        Cet article vous a-t-il aidé ?
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => setVoted("oui")}
          className="border border-[#1A1A1A] px-5 py-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F4F3EF] transition-colors duration-150"
        >
          OUI
        </button>
        <button
          onClick={() => setVoted("non")}
          className="border border-[#1A1A1A] px-5 py-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F4F3EF] transition-colors duration-150"
        >
          NON
        </button>
      </div>
    </div>
  );
}
