'use client'

import { ArrowRight, Loader2 } from 'lucide-react'

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

interface Props {
  totalCents: number
  paymentMode: 'MANUAL' | 'ONLINE'
  currentStep: 1 | 2 | 3
  ctaLabel: string
  onContinue: () => void
  isLoading?: boolean
  disabled?: boolean
}

export function MobileStickyBar({
  totalCents,
  currentStep,
  ctaLabel,
  onContinue,
  isLoading = false,
  disabled = false,
}: Props) {
  if (currentStep === 1 && totalCents === 0) return null

  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] border-t border-[var(--color-border)] bg-[var(--color-paper)] shadow-[0_-4px_12px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        {totalCents > 0 ? (
          <div>
            <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              Total estimé
            </p>
            <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[var(--color-brand-blue)]">
              {formatCents(totalCents)}
            </p>
          </div>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={onContinue}
          disabled={disabled || isLoading}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              {ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
