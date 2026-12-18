'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  Loader2,
  Wallet,
} from 'lucide-react'
import {
  saveContact,
  createEstimate,
  updatePackSelection,
} from '@/lib/api/quoteSession'
import {
  getAvailability,
  holdSlot,
  releaseHold,
  confirmBooking,
  type DayAvailability,
  type SlotInfo,
  type HoldResult,
  type BookingResult,
} from '@/lib/api/booking'
import { track, EVENTS } from '@/lib/tracking'
import type { TunnelAction, Step02State, Step03State } from '../hooks/useTunnelState'

/* ─────────────────────────── Date helpers ─────────────────────────── */

function formatDateFr(isoDate: string, options?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('fr-FR', options ?? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

function formatSlotTime(t: string): string {
  return t.replace(':', 'h')
}

function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d + n)
  return date.toISOString().slice(0, 10)
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function weekStart(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const day = date.getDay()
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  return date.toISOString().slice(0, 10)
}

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

function formatMmSs(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

/* ─────────────────────────── Types ─────────────────────────── */

interface ContactForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  consent: boolean
}

interface Props {
  step02: Step02State
  step03: Step03State
  fullAddress: string
  dispatch: React.Dispatch<TunnelAction>
  onBack: () => void
  onBookingConfirmed: (result: BookingResult) => void
  onSessionExpired: () => void
}

/* ─────────────────────────── Component ─────────────────────────── */

export function Step03Finalisation({ step02, step03, fullAddress, dispatch, onBack, onBookingConfirmed, onSessionExpired }: Props) {
  const { selectedPackSlug, totalCents } = step02
  const { paymentMode, firstName, lastName, email, phone, consent, holdResult } = step03

  /* ── Payment mode ── */
  const [modeLoading, setModeLoading] = useState(false)

  const handlePaymentModeChange = async (mode: 'MANUAL' | 'ONLINE') => {
    if (mode === paymentMode) return
    dispatch({ type: 'UPDATE_STEP03', payload: { paymentMode: mode } })
    track(EVENTS.PAYMENT_MODE_SELECTED, { mode })

    setModeLoading(true)
    try {
      const result = await createEstimate({ packSlug: selectedPackSlug, paymentMode: mode })
      dispatch({
        type: 'UPDATE_STEP02',
        payload: {
          totalCents: result.totalEurCents,
          subtotalCents: result.subtotalEurCents,
          isFirm: result.isFirm,
          caveats: result.caveats,
          estimateItems: result.items,
        },
      })
    } catch {
      // Best-effort: estimation silently fails, displayed total may be stale
    } finally {
      setModeLoading(false)
    }
  }

  /* ── Calendar / hold ── */
  const [availability, setAvailability] = useState<DayAvailability[]>([])
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<SlotInfo | null>(null)
  const [weekOffset, setWeekOffset] = useState(0)
  const [initialWeekStart, setInitialWeekStart] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [loadingAvail, setLoadingAvail] = useState(true)
  const [loadingHold, setLoadingHold] = useState(false)
  const [calError, setCalError] = useState<string | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const tomorrow = addDays(todayIso(), 1)
    const fourteenDaysLater = addDays(tomorrow, 13)
    setLoadingAvail(true)
    setCalError(null)
    getAvailability(tomorrow, fourteenDaysLater)
      .then((data) => {
        setAvailability(data)
        const firstAvailable = data.find((d) => d.slots.some((s) => s.available))
        const startDate = firstAvailable ? firstAvailable.date : tomorrow
        setInitialWeekStart(weekStart(startDate))
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
        if (msg.includes('404') || msg.includes('410') || msg.toLowerCase().includes('session')) {
          onSessionExpired()
          return
        }
        setCalError('Impossible de charger les disponibilités. Réessayez.')
      })
      .finally(() => setLoadingAvail(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!holdResult) {
      setCountdown(0)
      if (countdownRef.current) clearInterval(countdownRef.current)
      return
    }
    const expiry = new Date(holdResult.expiresAt).getTime()
    setCountdown(Math.max(0, Math.floor((expiry - Date.now()) / 1000)))
    countdownRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000))
      setCountdown(remaining)
      if (remaining === 0 && countdownRef.current) {
        clearInterval(countdownRef.current)
        setTimeout(() => {
          dispatch({ type: 'UPDATE_STEP03', payload: { holdResult: null } })
          setSelectedDate(null)
          setSelectedSlot(null)
        }, 3000)
      }
    }, 1000)
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holdResult])

  const currentWeekStart = initialWeekStart ? addDays(initialWeekStart, weekOffset * 7) : null
  const todayStr = todayIso()
  const visibleDays: string[] = currentWeekStart ? [0, 1, 2, 3, 4].map((n) => addDays(currentWeekStart, n)) : []
  const isAtEarliestWeek = weekOffset === 0
  const isAtLatestWeek = currentWeekStart ? addDays(currentWeekStart, 7) > addDays(todayStr, 14) : false
  const weekLabel: string = currentWeekStart
    ? (() => {
        const start = formatDateFr(currentWeekStart, { day: 'numeric', month: 'short' })
        const end = formatDateFr(addDays(currentWeekStart, 4), { day: 'numeric', month: 'short' })
        return `${start} – ${end}`
      })()
    : ''
  const isHoldExpired = holdResult !== null && countdown === 0

  const handleSelectSlot = (date: string, slot: SlotInfo) => {
    if (!slot.available || holdResult) return
    setSelectedDate(date)
    setSelectedSlot(slot)
    setCalError(null)
  }

  const handleHold = async () => {
    if (!selectedDate || !selectedSlot) return
    setLoadingHold(true)
    setCalError(null)
    try {
      const result = await holdSlot(selectedDate, selectedSlot.start, selectedSlot.end)
      track(EVENTS.SLOT_SELECTED, { date: selectedDate, start: selectedSlot.start })
      dispatch({ type: 'UPDATE_STEP03', payload: { holdResult: result } })
    } catch (err) {
      setCalError(err instanceof Error ? err.message : 'Erreur inconnue.')
    } finally {
      setLoadingHold(false)
    }
  }

  const handleRelease = async () => {
    if (!holdResult) return
    try {
      await releaseHold(holdResult.holdId)
    } catch {
      // best-effort
    }
    dispatch({ type: 'UPDATE_STEP03', payload: { holdResult: null } })
    setSelectedDate(null)
    setSelectedSlot(null)
    setCalError(null)
  }

  /* ── Contact form ── */
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const frenchPhone = /^(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}$/

  const setContactField = <K extends keyof ContactForm>(key: K, value: ContactForm[K]) => {
    dispatch({ type: 'UPDATE_STEP03', payload: { [key]: value } as Partial<Step03State> })
    if (contactErrors[key]) setContactErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
    setSubmitError('')
  }

  const validateContact = (): boolean => {
    const next: Record<string, string> = {}
    if (!firstName.trim() || firstName.trim().length < 2) next.firstName = 'Prénom requis.'
    if (!lastName.trim() || lastName.trim().length < 2) next.lastName = 'Nom requis.'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'E-mail invalide.'
    if (!frenchPhone.test(phone)) next.phone = 'Téléphone invalide.'
    if (!consent) next.consent = 'Consentement requis.'
    setContactErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async () => {
    if (!validateContact()) return
    setSubmitError('')
    setSubmitting(true)
    try {
      // 1. Save contact
      await saveContact({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), phone: phone.trim(), consent: true })

      // 2. Confirm booking if hold is active
      let bookingResult: BookingResult | null = null
      if (holdResult && !isHoldExpired) {
        bookingResult = await confirmBooking(holdResult.holdId)
        track(EVENTS.BOOKING_CONFIRMED, { reference: bookingResult.reference })
      }

      // 3. Persist pack + payment mode + full address
      const effectiveMode = paymentMode === 'ONLINE' ? 'MANUAL' : paymentMode // Phase 1: ONLINE falls back
      await updatePackSelection({ packSlug: selectedPackSlug, paymentMode: effectiveMode, fullAddress })

      if (paymentMode === 'ONLINE') {
        // Toast-like inline notice — no Sonner dependency required
        setSubmitError('Paiement en ligne bientôt disponible — votre réservation est confirmée sans paiement immédiat.')
        setTimeout(() => setSubmitError(''), 5000)
      }

      track(EVENTS.STEP_COMPLETED, { step: 3 })

      if (bookingResult) {
        dispatch({ type: 'UPDATE_STEP03', payload: { bookingResult } })
        onBookingConfirmed(bookingResult)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.includes('410') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  /* ── Render ── */
  return (
    <div className="space-y-10">

      {/* ── Section 1: Payment mode ── */}
      <section>
        <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
          Mode de règlement
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <PaymentModeCard
            mode="MANUAL"
            selected={paymentMode === 'MANUAL'}
            loading={modeLoading && paymentMode !== 'MANUAL'}
            totalCents={totalCents}
            onSelect={() => void handlePaymentModeChange('MANUAL')}
          />
          <PaymentModeCard
            mode="ONLINE"
            selected={paymentMode === 'ONLINE'}
            loading={modeLoading && paymentMode !== 'ONLINE'}
            totalCents={totalCents}
            onSelect={() => void handlePaymentModeChange('ONLINE')}
          />
        </div>
        {paymentMode === 'ONLINE' && (
          <p className="mt-2 text-xs text-[var(--color-ink-muted)] flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            Le paiement en ligne sera disponible prochainement — votre commande sera confirmée sans paiement immédiat.
          </p>
        )}
      </section>

      {/* ── Section 2: Slot calendar ── */}
      <section>
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-[var(--color-brand-blue)] mb-1">
          Choisissez votre créneau.
        </h2>
        <p className="text-sm text-[var(--color-ink-muted)] mb-6">
          Sélectionnez un créneau d&apos;intervention. Il sera réservé provisoirement 10 minutes.
        </p>

        {loadingAvail && (
          <div className="flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Chargement des disponibilités…</span>
          </div>
        )}

        {calError && !loadingAvail && (
          <div className="flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{calError}</span>
          </div>
        )}

        {!loadingAvail && !calError && currentWeekStart && (
          <>
            {/* Week nav */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                disabled={isAtEarliestWeek}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Sem. précédente
              </button>
              <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] uppercase tracking-[0.14em] text-center">
                {weekLabel}
              </span>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                disabled={isAtLatestWeek}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Sem. suivante
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Day columns */}
            <div className="grid grid-cols-5 gap-2">
              {visibleDays.map((date) => {
                const slots = availability.find((d) => d.date === date)?.slots ?? []
                return (
                  <div key={date} className="flex flex-col gap-1.5">
                    <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] text-center pb-1 border-b border-[var(--color-border)]">
                      {formatDateFr(date, { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                    {slots.length === 0 && (
                      <p className="text-center text-[11px] text-[var(--color-ink-muted)] pt-2">Indisponible</p>
                    )}
                    {slots.map((slot) => {
                      const isSelected = selectedDate === date && selectedSlot?.start === slot.start
                      const isHeld = holdResult?.slot.date === date && holdResult?.slot.start === slot.start
                      return (
                        <button
                          key={`${date}-${slot.start}`}
                          type="button"
                          disabled={!slot.available || (!!holdResult && !isHeld)}
                          onClick={() => handleSelectSlot(date, slot)}
                          className={`rounded border px-2 py-2 text-[11px] font-[family-name:var(--font-plex-mono)] text-center transition-colors ${
                            isHeld
                              ? 'border-green-500 bg-green-50 text-green-700 cursor-default'
                              : isSelected
                              ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue)] text-white'
                              : slot.available
                              ? 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)] hover:text-[var(--color-brand-blue)]'
                              : 'border-[var(--color-border)] text-[var(--color-ink-muted)] opacity-30 cursor-not-allowed'
                          }`}
                        >
                          {formatSlotTime(slot.start)} – {formatSlotTime(slot.end)}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>

            {/* Reserve CTA */}
            {selectedSlot && selectedDate && !holdResult && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleHold()}
                  disabled={loadingHold}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
                >
                  {loadingHold ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />Réservation…</>
                  ) : (
                    <><CalendarCheck className="h-4 w-4" />Réserver ce créneau</>
                  )}
                </button>
              </div>
            )}

            {/* Hold status panel */}
            {holdResult && (
              <div className={`mt-5 rounded-md border px-5 py-4 ${isHoldExpired ? 'border-amber-200 bg-amber-50' : 'border-green-200 bg-green-50'}`}>
                {isHoldExpired ? (
                  <div className="flex items-start gap-3 text-sm text-amber-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <p className="font-medium">Le créneau a expiré. Choisissez-en un autre.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                      <div className="flex-1">
                        <p className="text-sm font-[family-name:var(--font-space-grotesk)] font-medium text-green-800">
                          Créneau réservé provisoirement
                        </p>
                        <p className="mt-0.5 text-sm text-green-700">
                          {formatDateFr(holdResult.slot.date, { weekday: 'long', day: 'numeric', month: 'long' })}
                          {' — '}
                          {formatSlotTime(holdResult.slot.start)} à {formatSlotTime(holdResult.slot.end)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-brand-red)] shrink-0" />
                      <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-brand-red)]">
                        Expire dans {formatMmSs(countdown)}
                      </span>
                    </div>
                    <div className="pt-1 border-t border-green-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void handleRelease()}
                        className="text-xs text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
                      >
                        Libérer ce créneau
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* ── Section 3: Contact form ── */}
      <section>
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-[var(--color-brand-blue)] mb-6">
          Vos coordonnées.
        </h2>

        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <ContactField label="Prénom" error={contactErrors.firstName}>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setContactField('firstName', e.target.value)}
                placeholder="Marie"
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-3 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand-blue)] focus:outline-none"
              />
            </ContactField>
            <ContactField label="Nom" error={contactErrors.lastName}>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setContactField('lastName', e.target.value)}
                placeholder="Dupont"
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-3 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand-blue)] focus:outline-none"
              />
            </ContactField>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <ContactField label="E-mail" error={contactErrors.email}>
              <input
                type="email"
                value={email}
                onChange={(e) => setContactField('email', e.target.value)}
                placeholder="marie@exemple.fr"
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-3 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand-blue)] focus:outline-none"
              />
            </ContactField>
            <ContactField label="Téléphone" error={contactErrors.phone}>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setContactField('phone', e.target.value)}
                placeholder="06 00 00 00 00"
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-3 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand-blue)] focus:outline-none"
              />
            </ContactField>
          </div>

          <label className="flex items-start gap-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setContactField('consent', e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--color-brand-red)]"
            />
            <span className="text-[var(--color-ink-muted)] leading-relaxed">
              J&apos;accepte que mes données soient utilisées par Quality&apos;Diag pour traiter ma demande,
              conformément à la{' '}
              <Link href="/politique-confidentialite" className="text-[var(--color-brand-blue)] underline underline-offset-2">
                politique de confidentialité
              </Link>
              .
            </span>
          </label>
          {contactErrors.consent && (
            <p className="text-sm text-[var(--color-brand-red)]">{contactErrors.consent}</p>
          )}
        </div>
      </section>

      {/* Submit error / info */}
      {submitError && (
        <p className={`text-sm ${submitError.includes('bientôt') ? 'text-amber-700' : 'text-[var(--color-brand-red)]'}`}>
          {submitError}
        </p>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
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
          onClick={() => void handleSubmit()}
          disabled={submitting || !holdResult || isHoldExpired}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <><Loader2 className="h-4 w-4 animate-spin" />Confirmation…</>
          ) : (
            <><Check className="h-4 w-4" />Confirmer la réservation</>
          )}
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────── Payment mode card ─────────────────────────── */

function PaymentModeCard({
  mode,
  selected,
  loading,
  totalCents,
  onSelect,
}: {
  mode: 'MANUAL' | 'ONLINE'
  selected: boolean
  loading: boolean
  totalCents: number
  onSelect: () => void
}) {
  const isOnline = mode === 'ONLINE'
  const discountedCents = Math.round(totalCents * 0.95)

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={loading}
      className={`w-full rounded-md border p-4 text-left transition-colors ${
        selected
          ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
          : 'border-[var(--color-border)] bg-[var(--color-paper)] hover:border-[var(--color-brand-blue)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {isOnline ? (
            <CreditCard className={`h-5 w-5 shrink-0 ${selected ? 'text-[var(--color-brand-blue)]' : 'text-[var(--color-ink-muted)]'}`} />
          ) : (
            <Wallet className={`h-5 w-5 shrink-0 ${selected ? 'text-[var(--color-brand-blue)]' : 'text-[var(--color-ink-muted)]'}`} />
          )}
          <div>
            <p className={`font-[family-name:var(--font-space-grotesk)] text-sm font-semibold ${selected ? 'text-[var(--color-brand-blue)]' : 'text-[var(--color-ink)]'}`}>
              {isOnline ? 'Payer maintenant' : 'Réserver sans payer'}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
              {isOnline ? 'Paiement sécurisé en ligne' : 'Règlement le jour de la visite'}
            </p>
          </div>
        </div>
        {isOnline && totalCents > 0 && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] font-medium text-green-700 border border-green-200 uppercase tracking-[0.1em]">
            -5%
          </span>
        )}
      </div>
      {isOnline && totalCents > 0 && (
        <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[var(--color-brand-blue)]">
          {formatCents(selected ? discountedCents : discountedCents)}
          <span className="ml-2 font-[family-name:var(--font-plex-mono)] text-xs font-normal text-[var(--color-ink-muted)] line-through">
            {formatCents(totalCents)}
          </span>
        </p>
      )}
      {!isOnline && totalCents > 0 && (
        <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[var(--color-brand-blue)]">
          {formatCents(totalCents)}
        </p>
      )}
    </button>
  )
}

/* ─────────────────────────── Form field ─────────────────────────── */

function ContactField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2 block">
        {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-[var(--color-brand-red)]">{error}</p>}
    </div>
  )
}
