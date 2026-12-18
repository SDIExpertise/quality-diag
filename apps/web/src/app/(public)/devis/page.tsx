'use client'

import Link from 'next/link'
import { AlertCircle, ArrowRight, CalendarCheck, Check } from 'lucide-react'
import { useTunnelState } from './hooks/useTunnelState'
import { TunnelStepIndicator } from './components/TunnelStepIndicator'
import { Step01Projet } from './components/Step01Projet'
import { Step02Diagnostics } from './components/Step02Diagnostics'
import { Step03Finalisation } from './components/Step03Finalisation'
import { MobileStickyBar } from './components/MobileStickyBar'
import type { BookingResult } from '@/lib/api/booking'

/* ─────────────────────────── Helpers ─────────────────────────── */

function formatDateFr(isoDate: string, options?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('fr-FR', options ?? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

function formatSlotTime(t: string): string {
  return t.replace(':', 'h')
}

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

const PROJECT_LABELS: Record<string, string> = {
  SALE: 'Vente',
  RENT: 'Location',
  RENOVATION: 'Travaux',
  OTHER: 'Professionnel',
}

/* ─────────────────────────── Page ─────────────────────────── */

export default function DevisPage() {
  const { state, dispatch } = useTunnelState()
  const { step, sessionExpired, step01, step02, step03 } = state
  const bookingResult = step03.bookingResult

  const handleSessionExpired = () => {
    dispatch({ type: 'SESSION_EXPIRED' })
  }

  const handleBookingConfirmed = (result: BookingResult) => {
    dispatch({ type: 'UPDATE_STEP03', payload: { bookingResult: result } })
  }

  /* ── Confirmation screen ── */
  if (bookingResult) {
    return (
      <Confirmation
        projectLabel={PROJECT_LABELS[step01.projectType] ?? '—'}
        communeName={step01.communeName}
        postalCode={step01.postalCode}
        diagnosticCount={step02.selectedSlugs.length}
        totalCents={step02.totalCents}
        isFirm={step02.isFirm}
        packName={step02.selectedPackSlug ?? undefined}
        paymentMode={step03.paymentMode}
        bookingResult={bookingResult}
      />
    )
  }

  /* ── Tunnel ── */
  const ctaLabel = step === 1 ? 'Choisir mes diagnostics' : step === 2 ? 'Finaliser' : 'Confirmer'

  return (
    <div className="qd-bg-paper min-h-screen pb-20 lg:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-14">
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold text-[var(--color-brand-blue)]">
            Votre devis en ligne.
          </h1>
          <p className="mt-4 text-base text-[var(--color-ink-muted)] max-w-xl">
            Obtenez un tarif immédiat et réservez votre intervention en moins de 3 minutes.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="qd-bg-paper">
        <div className="qd-container py-10 lg:py-14">

          {/* Session expired banner */}
          {sessionExpired && (
            <div className="mb-6 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Votre session a expiré. Vos informations ont été réinitialisées.</span>
            </div>
          )}

          {/* Step indicator */}
          <TunnelStepIndicator currentStep={step} />

          {/* Step content */}
          <div className="max-w-3xl">
            {step === 1 && (
              <Step01Projet
                state={step01}
                sessionCreated={state.sessionCreated}
                dispatch={dispatch}
                onAdvance={() => dispatch({ type: 'SET_STEP', payload: 2 })}
              />
            )}

            {step === 2 && (
              <Step02Diagnostics
                step02={step02}
                paymentMode={step03.paymentMode}
                dispatch={dispatch}
                onBack={() => dispatch({ type: 'SET_STEP', payload: 1 })}
                onAdvance={() => dispatch({ type: 'SET_STEP', payload: 3 })}
                onSessionExpired={handleSessionExpired}
              />
            )}

            {step === 3 && (
              <Step03Finalisation
                step02={step02}
                step03={step03}
                fullAddress={step01.fullAddress}
                dispatch={dispatch}
                onBack={() => dispatch({ type: 'SET_STEP', payload: 2 })}
                onBookingConfirmed={handleBookingConfirmed}
                onSessionExpired={handleSessionExpired}
              />
            )}
          </div>
        </div>
      </section>

      {/* Mobile sticky CTA */}
      <MobileStickyBar
        totalCents={step02.totalCents}
        paymentMode={step03.paymentMode}
        currentStep={step}
        ctaLabel={ctaLabel}
        onContinue={() => {
          if (step === 1) dispatch({ type: 'SET_STEP', payload: 2 })
          else if (step === 2) dispatch({ type: 'SET_STEP', payload: 3 })
        }}
        disabled={
          step === 2
            ? step02.selectedSlugs.length === 0
            : step === 3
            ? !step03.holdResult
            : false
        }
      />
    </div>
  )
}

/* ─────────────────────────── Confirmation ─────────────────────────── */

function Confirmation({
  projectLabel,
  communeName,
  postalCode,
  diagnosticCount,
  totalCents,
  isFirm,
  packName,
  paymentMode,
  bookingResult,
}: {
  projectLabel: string
  communeName: string
  postalCode: string
  diagnosticCount: number
  totalCents: number
  isFirm: boolean
  packName?: string
  paymentMode: 'MANUAL' | 'ONLINE'
  bookingResult: BookingResult
}) {
  return (
    <section className="qd-bg-paper min-h-screen">
      <div className="qd-container py-24 lg:py-32">
        <div className="text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-brand-red)] text-white">
            <Check className="h-6 w-6" />
          </span>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold text-[var(--color-brand-blue)] mt-8">
            Réservation confirmée.
          </h1>
          <p className="mt-5 text-base text-[var(--color-ink-muted)] mx-auto max-w-xl">
            Votre intervention est planifiée. Un e-mail de confirmation vous a été adressé avec tous les détails.
          </p>

          {/* Reference */}
          <div className="mt-8 inline-flex flex-col items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-8 py-5">
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
              Référence de réservation
            </span>
            <span className="font-[family-name:var(--font-plex-mono)] font-bold text-2xl tracking-[0.1em] text-[var(--color-brand-blue)]">
              {bookingResult.reference}
            </span>
          </div>

          {/* Slot */}
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-[var(--color-ink-muted)]">
            <CalendarCheck className="h-4 w-4" />
            <span>
              {formatDateFr(bookingResult.slot.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              {' — '}
              {formatSlotTime(bookingResult.slot.start)} à {formatSlotTime(bookingResult.slot.end)}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-10 mx-auto max-w-md rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
          <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-4">
            Résumé de votre demande
          </p>
          <ul className="space-y-2 text-sm text-[var(--color-ink)]">
            <li>
              <span className="text-[var(--color-ink-muted)]">Projet :</span>{' '}
              <span className="font-medium">{projectLabel}</span>
            </li>
            {communeName && (
              <li>
                <span className="text-[var(--color-ink-muted)]">Commune :</span>{' '}
                <span className="font-medium">{communeName}{postalCode && ` (${postalCode})`}</span>
              </li>
            )}
            <li>
              <span className="text-[var(--color-ink-muted)]">Diagnostics :</span>{' '}
              <span className="font-medium">{diagnosticCount} sélectionné{diagnosticCount > 1 ? 's' : ''}</span>
            </li>
            {packName && (
              <li>
                <span className="text-[var(--color-ink-muted)]">Pack :</span>{' '}
                <span className="font-medium">{packName}</span>
              </li>
            )}
            {totalCents > 0 && (
              <li>
                <span className="text-[var(--color-ink-muted)]">Total :</span>{' '}
                <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                  {formatCents(totalCents)}
                  {!isFirm && <span className="ml-1 font-normal text-xs text-[var(--color-ink-muted)]">(indicatif)</span>}
                </span>
              </li>
            )}
            <li>
              <span className="text-[var(--color-ink-muted)]">Règlement :</span>{' '}
              <span className="font-medium">{paymentMode === 'ONLINE' ? 'En ligne' : 'Le jour de la visite'}</span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href={`/reservation/${bookingResult.reference}`}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-white hover:opacity-90"
          >
            <CalendarCheck className="h-4 w-4" />
            Voir ma réservation
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
          >
            Retour à l&apos;accueil
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/diagnostics"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
          >
            Découvrir nos expertises
          </Link>
        </div>
      </div>
    </section>
  )
}
