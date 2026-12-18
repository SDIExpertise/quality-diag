'use client'

import type { PackRecommendationDto } from '@/lib/api/quoteSession'

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

interface Props {
  recommendation: PackRecommendationDto
  isSelected: boolean
  onSelect: () => void
  onDeselect: () => void
}

export function PackRecommendationCard({ recommendation, isSelected, onSelect, onDeselect }: Props) {
  const { packName, coveredSlugs, unitTotalCents, packTotalCents, savingsCents, discountPercent } =
    recommendation

  return (
    <div
      className={`rounded-md border p-5 transition-colors ${
        isSelected
          ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
          : 'border-[var(--color-border)] bg-[var(--color-paper)] hover:border-[var(--color-brand-blue)]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
            Pack recommandé
          </span>
          <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[var(--color-brand-blue)]">
            {packName}
          </h3>
        </div>
        {discountPercent > 0 && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 font-[family-name:var(--font-plex-mono)] text-[10px] font-medium text-green-700 border border-green-200 uppercase tracking-[0.1em]">
            -{discountPercent}%
          </span>
        )}
      </div>

      {/* Diagnostic chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {coveredSlugs.map((slug) => (
          <span
            key={slug}
            className="inline-flex rounded px-2 py-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.1em] bg-[var(--color-stone)] text-[var(--color-ink-muted)] border border-[var(--color-border)]"
          >
            {slug}
          </span>
        ))}
      </div>

      {/* Pricing */}
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] line-through">
            {formatCents(unitTotalCents)}
          </span>
          <div className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[var(--color-brand-blue)]">
            {formatCents(packTotalCents)}
          </div>
        </div>
        {savingsCents > 0 && (
          <span className="inline-flex items-center gap-1 rounded-md bg-green-50 border border-green-200 px-2.5 py-1 text-xs font-medium text-green-700">
            Économisez {formatCents(savingsCents)}
          </span>
        )}
      </div>

      {/* CTA */}
      <div className="mt-4">
        {isSelected ? (
          <div className="flex items-center justify-between gap-3">
            <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
              Pack sélectionné
            </span>
            <button
              type="button"
              onClick={onDeselect}
              className="text-xs text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
            >
              Revenir à la sélection individuelle
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSelect}
            className="w-full rounded-md border border-[var(--color-brand-blue)] px-4 py-2.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
          >
            Choisir ce pack
          </button>
        )}
      </div>
    </div>
  )
}
