'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarCheck, Loader2, AlertCircle, Check } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { getBooking, type BookingDetail } from '@/lib/api/booking'

/* ─────────────────────────────── Utilities ─────────────────────────────── */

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

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  CONFIRMED: {
    label: 'Confirmée',
    className: 'bg-green-50 text-green-700 border border-green-200',
  },
  PENDING: {
    label: 'En attente',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  CANCELLED: {
    label: 'Annulée',
    className: 'bg-red-50 text-[var(--color-brand-red)] border border-red-200',
  },
  COMPLETED: {
    label: 'Réalisée',
    className: 'bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)] border border-[var(--color-border)]',
  },
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_LABELS[status] ?? {
    label: status,
    className: 'bg-[var(--color-stone)] text-[var(--color-ink-muted)] border border-[var(--color-border)]',
  }
  return (
    <span
      className={`inline-flex items-center rounded px-2.5 py-1 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] ${cfg.className}`}
    >
      {cfg.label}
    </span>
  )
}

/* ─────────────────────────────── Component ─────────────────────────────── */

export function ReservationPageClient({ reference }: { reference: string }) {
  const [booking, setBooking] = useState<BookingDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getBooking(reference)
      .then(setBooking)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Impossible de charger la réservation.')
      })
      .finally(() => setLoading(false))
  }, [reference])

  return (
    <div className="qd-bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-14">
          {/* Breadcrumb */}
          <nav className="mb-6 flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">
              Accueil
            </Link>
            <span aria-hidden>/</span>
            <span className="text-[var(--color-ink)]">Réservation</span>
          </nav>
          <SectionLabel number="RES">Votre réservation</SectionLabel>
          <h1 className="qd-editorial-title mt-8">
            Suivi de votre intervention.
          </h1>
          {booking && (
            <div className="mt-4 flex items-center gap-3">
              <span className="font-[family-name:var(--font-plex-mono)] font-bold text-2xl tracking-[0.1em] text-[var(--color-brand-blue)]">
                {booking.reference}
              </span>
              <StatusBadge status={booking.status} />
            </div>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="qd-bg-paper">
        <div className="qd-container py-14 lg:py-20">

          {loading && (
            <div className="flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Chargement de la réservation…</span>
            </div>
          )}

          {error && !loading && (
            <div className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-5 py-4 text-sm text-[var(--color-brand-red)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Réservation introuvable</p>
                <p className="mt-0.5 text-xs opacity-80">{error}</p>
              </div>
            </div>
          )}

          {!loading && booking && (
            <div className="grid lg:grid-cols-12 gap-10">
              {/* Main column */}
              <div className="lg:col-span-7 space-y-6">

                {/* Slot card */}
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-5">
                    Créneau d&apos;intervention
                  </p>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-blue-soft)]">
                      <CalendarCheck className="h-4.5 w-4.5 text-[var(--color-brand-blue)]" strokeWidth={1.5} />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)] capitalize">
                        {formatDateFr(booking.slot.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                      <p className="mt-1 font-[family-name:var(--font-plex-mono)] text-sm text-[var(--color-ink-muted)]">
                        {formatSlotTime(booking.slot.start)} — {formatSlotTime(booking.slot.end)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Diagnostics card */}
                {booking.snapshotDiagnostics.length > 0 && (
                  <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10">
                    <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-5">
                      Diagnostics inclus
                    </p>
                    <ul className="space-y-2">
                      {booking.snapshotDiagnostics.map((diag, i) => {
                        const d = diag as Record<string, unknown>
                        const name = typeof d.name === 'string' ? d.name : `Diagnostic ${i + 1}`
                        return (
                          <li key={i} className="flex items-center gap-3 text-sm">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-blue)] text-white">
                              <Check className="h-3 w-3" strokeWidth={2.5} />
                            </span>
                            <span className="font-[family-name:var(--font-space-grotesk)] font-medium text-[var(--color-brand-blue)]">
                              {name}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-5 space-y-6">

                {/* Customer card */}
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-4">
                    Client
                  </p>
                  {(() => {
                    const c = booking.snapshotCustomer
                    const firstName = typeof c.firstName === 'string' ? c.firstName : ''
                    const lastName = typeof c.lastName === 'string' ? c.lastName : ''
                    const email = typeof c.email === 'string' ? c.email : ''
                    const phone = typeof c.phone === 'string' ? c.phone : ''
                    return (
                      <dl className="space-y-2 text-sm">
                        {(firstName || lastName) && (
                          <div className="flex gap-2">
                            <dt className="text-[var(--color-ink-muted)] shrink-0 w-20">Nom</dt>
                            <dd className="font-medium text-[var(--color-ink)]">
                              {firstName} {lastName}
                            </dd>
                          </div>
                        )}
                        {email && (
                          <div className="flex gap-2">
                            <dt className="text-[var(--color-ink-muted)] shrink-0 w-20">E-mail</dt>
                            <dd className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink)] break-all">
                              {email}
                            </dd>
                          </div>
                        )}
                        {phone && (
                          <div className="flex gap-2">
                            <dt className="text-[var(--color-ink-muted)] shrink-0 w-20">Téléphone</dt>
                            <dd className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink)]">
                              {phone}
                            </dd>
                          </div>
                        )}
                      </dl>
                    )
                  })()}
                </div>

                {/* Price card */}
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-4">
                    Montant
                  </p>
                  <p className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[var(--color-brand-blue)]">
                    {formatCents(booking.totalEurCents)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Tarif indicatif TTC</p>
                </div>

                {/* Confirmed at */}
                {booking.confirmedAt && (
                  <p className="text-xs text-[var(--color-ink-muted)] px-1">
                    Réservation confirmée le{' '}
                    {new Intl.DateTimeFormat('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date(booking.confirmedAt))}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
            >
              Retour à l&apos;accueil
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
            >
              Contacter Quality&apos;Diag
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
