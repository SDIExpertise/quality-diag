'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Check, Info, Loader2 } from 'lucide-react'
import {
  getEligibleDiagnostics,
  saveSelectedDiagnostics,
  createEstimate,
  getPackRecommendations,
  type EligibleDiagnostic,
  type EstimateItem,
  type PackRecommendationDto,
} from '@/lib/api/quoteSession'
import { PackRecommendationCard } from './PackRecommendationCard'
import { track, EVENTS } from '@/lib/tracking'
import type { TunnelAction, Step02State } from '../hooks/useTunnelState'

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

interface Props {
  step02: Step02State
  paymentMode: 'MANUAL' | 'ONLINE'
  dispatch: React.Dispatch<TunnelAction>
  onBack: () => void
  onAdvance: () => void
  onSessionExpired: () => void
}

export function Step02Diagnostics({ step02, paymentMode, dispatch, onBack, onAdvance, onSessionExpired }: Props) {
  const { selectedSlugs, selectedPackSlug, eligibleDiagnostics, packRecommendations, estimateItems, totalCents, subtotalCents, isFirm, caveats } = step02

  const [loading, setLoading] = useState(eligibleDiagnostics.length === 0)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [tooltipSlug, setTooltipSlug] = useState<string | null>(null)
  const [estimateLoading, setEstimateLoading] = useState(false)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevSlugKey = useRef<string>('')

  // Load diagnostics and pack recommendations on mount
  useEffect(() => {
    if (eligibleDiagnostics.length > 0) return
    let cancelled = false
    setLoading(true)
    setLoadError('')

    Promise.all([getEligibleDiagnostics(), getPackRecommendations()])
      .then(([diags, packs]) => {
        if (cancelled) return

        const defaultSlugs = diags
          .filter((d) => d.status === 'SELECTED_BY_DEFAULT' || d.status === 'TO_CONFIRM')
          .map((d) => d.slug)

        const finalSlugs = selectedSlugs.length > 0 ? selectedSlugs : defaultSlugs

        dispatch({
          type: 'UPDATE_STEP02',
          payload: {
            eligibleDiagnostics: diags,
            packRecommendations: packs,
            selectedSlugs: finalSlugs,
          },
        })

        if (packs.length > 0) {
          track(EVENTS.PACK_RECOMMENDED, { count: packs.length })
        }
      })
      .catch((err) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
        if (msg.includes('404') || msg.includes('410') || msg.toLowerCase().includes('session')) {
          onSessionExpired()
          return
        }
        setLoadError(msg)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced estimate refresh on selection change
  useEffect(() => {
    if (eligibleDiagnostics.length === 0) return
    const slugKey = [...selectedSlugs].sort().join(',') + '|' + (selectedPackSlug ?? '') + '|' + paymentMode
    if (slugKey === prevSlugKey.current) return
    prevSlugKey.current = slugKey

    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (selectedSlugs.length === 0) {
      dispatch({ type: 'UPDATE_STEP02', payload: { estimateItems: [], totalCents: 0, subtotalCents: 0, isFirm: true, caveats: [] } })
      return
    }

    debounceRef.current = setTimeout(() => {
      setEstimateLoading(true)
      createEstimate({ packSlug: selectedPackSlug, paymentMode })
        .then((result) => {
          dispatch({
            type: 'UPDATE_STEP02',
            payload: {
              estimateItems: result.items,
              totalCents: result.totalEurCents,
              subtotalCents: result.subtotalEurCents,
              isFirm: result.isFirm,
              caveats: result.caveats,
            },
          })
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : ''
          if (msg.includes('404') || msg.includes('410') || msg.toLowerCase().includes('session')) {
            onSessionExpired()
          }
        })
        .finally(() => setEstimateLoading(false))
    }, 400)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlugs, selectedPackSlug, paymentMode, eligibleDiagnostics.length])

  const toggle = (slug: string) => {
    setSaveError('')
    const isChecked = selectedSlugs.includes(slug)

    if (isChecked) {
      // If this slug is covered by the active pack, deselect the pack first
      if (selectedPackSlug) {
        const pack = packRecommendations.find((p) => p.packSlug === selectedPackSlug)
        if (pack?.coveredSlugs.includes(slug)) {
          dispatch({ type: 'UPDATE_STEP02', payload: { selectedPackSlug: null } })
          track(EVENTS.PACK_DESELECTED, { packSlug: selectedPackSlug, reason: 'diagnostic_unchecked' })
        }
      }
      dispatch({ type: 'UPDATE_STEP02', payload: { selectedSlugs: selectedSlugs.filter((s) => s !== slug) } })
    } else {
      dispatch({ type: 'UPDATE_STEP02', payload: { selectedSlugs: [...selectedSlugs, slug] } })
    }
  }

  const selectPack = (pack: PackRecommendationDto) => {
    const newSlugs = Array.from(new Set([...selectedSlugs, ...pack.coveredSlugs]))
    dispatch({
      type: 'UPDATE_STEP02',
      payload: { selectedPackSlug: pack.packSlug, selectedSlugs: newSlugs },
    })
    track(EVENTS.PACK_SELECTED, { packSlug: pack.packSlug, savings: pack.savingsCents })
  }

  const deselectPack = () => {
    if (selectedPackSlug) {
      track(EVENTS.PACK_DESELECTED, { packSlug: selectedPackSlug, reason: 'manual' })
    }
    dispatch({ type: 'UPDATE_STEP02', payload: { selectedPackSlug: null } })
  }

  const handleContinue = async () => {
    if (selectedSlugs.length === 0) {
      setSaveError('Sélectionnez au moins un diagnostic.')
      return
    }
    setSaveError('')
    setSaving(true)
    try {
      await saveSelectedDiagnostics(selectedSlugs)
      track(EVENTS.STEP_COMPLETED, { step: 2, diagnosticCount: selectedSlugs.length })
      onAdvance()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.includes('410') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setSaveError(msg)
    } finally {
      setSaving(false)
    }
  }

  const isLockedByPack = (slug: string): boolean => {
    if (!selectedPackSlug) return false
    const pack = packRecommendations.find((p) => p.packSlug === selectedPackSlug)
    return pack?.coveredSlugs.includes(slug) ?? false
  }

  const hasDiscount = subtotalCents > 0 && totalCents < subtotalCents

  return (
    <div>
      <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Vos diagnostics.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Ces diagnostics ont été présélectionnés selon votre projet. Ajustez si besoin.
      </p>

      {/* Loading state */}
      {loading && (
        <div className="mt-8 flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Chargement des diagnostics éligibles…</span>
        </div>
      )}

      {/* Load error */}
      {loadError && !loading && (
        <div className="mt-8 flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Empty state */}
      {!loading && !loadError && eligibleDiagnostics.length === 0 && (
        <p className="mt-8 text-sm text-[var(--color-ink-muted)]">
          Aucun diagnostic éligible trouvé pour ce projet.
        </p>
      )}

      {/* Main content */}
      {!loading && eligibleDiagnostics.length > 0 && (
        <div className="mt-8 lg:grid lg:grid-cols-5 lg:gap-8">
          {/* Left — diagnostics list (60%) */}
          <div className="lg:col-span-3">
            <ul className="space-y-2">
              {eligibleDiagnostics.map((d) => {
                const isChecked = selectedSlugs.includes(d.slug)
                const locked = isLockedByPack(d.slug)
                return (
                  <DiagnosticRow
                    key={d.slug}
                    diagnostic={d}
                    isChecked={isChecked}
                    locked={locked}
                    tooltipOpen={tooltipSlug === d.slug}
                    onToggle={() => toggle(d.slug)}
                    onTooltipToggle={() => setTooltipSlug(tooltipSlug === d.slug ? null : d.slug)}
                  />
                )
              })}
            </ul>

            {/* Estimate summary */}
            {(totalCents > 0 || estimateLoading) && (
              <div className="mt-6 rounded-md border border-[var(--color-border)] bg-[var(--color-stone)] overflow-hidden">
                {estimateItems.length > 0 && !estimateLoading && (
                  <table className="w-full text-sm">
                    <tbody>
                      {estimateItems.map((item, idx) => (
                        <EstimateRow key={item.slug} item={item} striped={idx % 2 !== 0} />
                      ))}
                    </tbody>
                    <tfoot>
                      {hasDiscount && (
                        <tr className="border-t border-[var(--color-border)]">
                          <td className="px-4 py-2 text-xs text-[var(--color-ink-muted)]">
                            Sous-total unitaire
                          </td>
                          <td className="px-4 py-2 text-right font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] line-through">
                            {formatCents(subtotalCents)}
                          </td>
                        </tr>
                      )}
                      <tr className="border-t border-[var(--color-border)] bg-[var(--color-brand-blue-soft)]">
                        <td className="px-4 py-3 font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                          Total estimé
                          {!isFirm && (
                            <span className="ml-1.5 font-[family-name:var(--font-plex-mono)] text-[10px] font-normal text-[var(--color-ink-muted)] uppercase tracking-[0.1em]">
                              indicatif
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[var(--color-brand-blue)]">
                          {formatCents(totalCents)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}

                {estimateLoading && (
                  <div className="flex items-center gap-2 px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Calcul en cours…
                  </div>
                )}

                {caveats.length > 0 && !estimateLoading && (
                  <ul className="border-t border-[var(--color-border)] px-4 py-3 space-y-1">
                    {caveats.map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-[var(--color-ink-muted)]">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--color-ink-muted)]" aria-hidden />
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right — pack recommendations (40%) */}
          {packRecommendations.length > 0 && (
            <div className="mt-8 lg:mt-0 lg:col-span-2 space-y-4">
              <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Offre groupée
              </p>
              {packRecommendations.map((rec) => (
                <PackRecommendationCard
                  key={rec.packSlug}
                  recommendation={rec}
                  isSelected={selectedPackSlug === rec.packSlug}
                  onSelect={() => selectPack(rec)}
                  onDeselect={deselectPack}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {saveError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{saveError}</p>
      )}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={saving || loading || selectedSlugs.length === 0}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Chargement…
            </>
          ) : (
            <>
              Continuer
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────── Sub-components ─────────────────────────── */

function DiagnosticRow({
  diagnostic: d,
  isChecked,
  locked,
  tooltipOpen,
  onToggle,
  onTooltipToggle,
}: {
  diagnostic: EligibleDiagnostic
  isChecked: boolean
  locked: boolean
  tooltipOpen: boolean
  onToggle: () => void
  onTooltipToggle: () => void
}) {
  return (
    <li
      className={`flex items-start gap-4 rounded-md border px-5 py-4 transition-colors ${
        locked ? 'cursor-default' : 'cursor-pointer'
      } ${
        isChecked
          ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
          : 'border-[var(--color-border)] hover:border-[var(--color-brand-blue)]'
      }`}
      onClick={locked ? undefined : onToggle}
    >
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
          isChecked
            ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue)]'
            : 'border-[var(--color-border)] bg-transparent'
        } ${locked ? 'opacity-60' : ''}`}
        aria-hidden
      >
        {isChecked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
            {d.name}
          </span>
          {d.status === 'TO_CONFIRM' && (
            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] bg-amber-100 text-amber-700 border border-amber-200">
              À confirmer
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onTooltipToggle()
                }}
                className="ml-0.5 inline-flex"
                aria-label="Voir la raison"
              >
                <Info className="h-3 w-3" />
              </button>
            </span>
          )}
          {locked && (
            <span className="inline-flex items-center rounded px-1.5 py-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.1em] bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)] border border-[var(--color-brand-blue)]/30">
              Pack
            </span>
          )}
        </div>
        {d.shortDescription && (
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.shortDescription}</p>
        )}
        {tooltipOpen && d.reason && (
          <p className="mt-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
            {d.reason}
          </p>
        )}
      </div>
    </li>
  )
}

function EstimateRow({ item, striped }: { item: EstimateItem; striped: boolean }) {
  return (
    <tr className={`border-b border-[var(--color-border)] ${striped ? 'bg-[var(--color-stone)]/30' : ''}`}>
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
            {item.name}
          </span>
          {item.isEstimate && (
            <span className="inline-flex rounded px-1.5 py-0.5 font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.1em] bg-[var(--color-stone)] text-[var(--color-ink-muted)] border border-[var(--color-border)]">
              Estimé
            </span>
          )}
          {item.label && (
            <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)]">
              {item.label}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-2.5 text-right">
        <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
          {item.priceEurCents !== null ? formatCents(item.priceEurCents) : '—'}
        </span>
      </td>
    </tr>
  )
}
