import { notFound } from 'next/navigation'
import Link from 'next/link'
import { QualityDiagLogo } from '@/components/brand/QualityDiagLogo'
import { DossierTimeline } from '@/components/dossier/DossierTimeline'
import { DossierStatusBadge } from '@/components/dossier/DossierStatusBadge'
import { DiagnosticList } from '@/components/dossier/DiagnosticList'
import { AppointmentCard } from '@/components/dossier/AppointmentCard'
import { DocumentRow } from '@/components/dossier/DocumentRow'

export const revalidate = 300

type DossierView = {
  dossier: {
    id: string
    number: string
    status: string
    createdAt: string
    updatedAt: string
  }
  property?: {
    type?: string
    addressLine1?: string
    addressLine2?: string
    city?: string
    postalCode?: string
    surface?: number
    rooms?: number
    constructionYear?: number
  } | null
  customer?: { firstName?: string } | null
  timeline: Array<{
    step: number
    label: string
    status: string
    completedAt?: string | null
  }>
  diagnostics: Array<{
    id: string
    name: string
    status: string
    reportAvailable: boolean
    reportId?: string | null
  }>
  appointment?: {
    scheduledAt: string
    durationMinutes?: number | null
    addressLine1?: string | null
    city?: string | null
    diagnosticianFirstName?: string | null
  } | null
  quote?: {
    id: string
    number: string
    total: number
    status: string
    sentAt?: string | null
    downloadable: boolean
  } | null
  invoice?: {
    id: string
    number: string
    total: number
    status: string
    paidAt?: string | null
    downloadable: boolean
  } | null
  documents: Array<{
    id: string
    type: string
    title: string
    createdAt?: string | null
    downloadable: boolean
    fileSizeBytes?: number | null
  }>
}

const PROPERTY_TYPE_FR: Record<string, string> = {
  APARTMENT: 'Appartement',
  HOUSE: 'Maison',
  BUILDING: 'Immeuble',
  COMMERCIAL: 'Local commercial',
  PROFESSIONAL: 'Local professionnel',
  COPROPRIETE: 'Copropriété',
  OTHER: 'Bien immobilier',
}

async function getDossier(token: string): Promise<DossierView | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'
  try {
    const res = await fetch(`${apiUrl}/api/public/dossier/${token}`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.data as DossierView
  } catch {
    return null
  }
}

function formatEuros(amount: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

export default async function DossierPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const data = await getDossier(token)

  if (!data) notFound()

  const { dossier, property, customer, timeline, diagnostics, appointment, quote, invoice, documents } = data

  const propertyLabel = property?.type ? (PROPERTY_TYPE_FR[property.type] ?? 'Bien immobilier') : 'Bien immobilier'
  const locationLabel = [property?.addressLine1, property?.city].filter(Boolean).join(' — ')

  return (
    <div className="qd-cursor-default min-h-screen" style={{ backgroundColor: 'var(--color-paper)' }}>
      {/* Header minimal */}
      <header
        className="sticky top-0 z-10 border-b"
        style={{ backgroundColor: 'var(--color-white)', borderColor: 'var(--color-border)' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex-shrink-0">
            <QualityDiagLogo className="text-[22px]" />
          </Link>
          <a
            href="tel:+33160000000"
            className="text-sm font-medium flex items-center gap-1.5"
            style={{ color: 'var(--color-brand-blue)' }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 014 6a2 2 0 012-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="hidden sm:inline">Une question ?</span>
            <span className="font-mono">01 60 XX XX XX</span>
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Dossier identity */}
        <div
          className="rounded-xl p-6 sm:p-8"
          style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              {customer?.firstName && (
                <p className="text-sm font-mono mb-1" style={{ color: 'var(--color-ink-muted)' }}>
                  Bonjour {customer.firstName},
                </p>
              )}
              <h1 className="text-2xl sm:text-3xl font-display font-semibold" style={{ color: 'var(--color-brand-blue)' }}>
                {propertyLabel}
                {locationLabel ? <span className="font-normal"> — {property?.city}</span> : null}
              </h1>
              {property?.surface && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                  {property.surface} m²
                  {property.constructionYear ? ` · Construit en ${property.constructionYear}` : ''}
                </p>
              )}
              <p className="font-mono text-xs mt-2" style={{ color: 'var(--color-ink-muted)' }}>
                Dossier {dossier.number}
              </p>
            </div>
            <DossierStatusBadge status={dossier.status} className="self-start" />
          </div>
        </div>

        {/* Timeline */}
        <section
          className="rounded-xl p-6 sm:p-8"
          style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
        >
          <h2 className="text-xs font-mono uppercase tracking-widest mb-6" style={{ color: 'var(--color-ink-muted)' }}>
            Suivi de votre dossier
          </h2>
          <DossierTimeline steps={timeline} />
        </section>

        {/* Grid — rendez-vous + diagnostics */}
        <div className="grid sm:grid-cols-2 gap-6">
          {/* Rendez-vous */}
          <section
            className="rounded-xl p-6"
            style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
          >
            <h2 className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: 'var(--color-ink-muted)' }}>
              Votre rendez-vous
            </h2>
            {appointment ? (
              <AppointmentCard
                scheduledAt={appointment.scheduledAt}
                durationMinutes={appointment.durationMinutes}
                addressLine1={appointment.addressLine1}
                city={appointment.city}
                diagnosticianFirstName={appointment.diagnosticianFirstName}
              />
            ) : (
              <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                Aucun rendez-vous planifié pour le moment.
              </p>
            )}
          </section>

          {/* Diagnostics */}
          <section
            className="rounded-xl p-6"
            style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
          >
            <h2 className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: 'var(--color-ink-muted)' }}>
              Vos diagnostics
            </h2>
            <DiagnosticList diagnostics={diagnostics} token={token} />
          </section>
        </div>

        {/* Devis & Facture */}
        {(quote || invoice) && (
          <section
            className="rounded-xl p-6 sm:p-8"
            style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
          >
            <h2 className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: 'var(--color-ink-muted)' }}>
              Devis & facturation
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {quote && (
                <div className="flex items-center justify-between py-3 gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase" style={{ color: 'var(--color-ink-muted)' }}>Devis</p>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{quote.number}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-brand-blue)' }}>
                      {formatEuros(quote.total)}
                    </span>
                    {quote.downloadable && (
                      <a
                        href={`/api/dossier/${token}/documents/${quote.id}`}
                        className="text-xs font-mono px-2.5 py-1 rounded border"
                        style={{ color: 'var(--color-brand-blue)', borderColor: 'var(--color-brand-blue)' }}
                        download
                      >
                        PDF
                      </a>
                    )}
                  </div>
                </div>
              )}
              {invoice && (
                <div className="flex items-center justify-between py-3 gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase" style={{ color: 'var(--color-ink-muted)' }}>Facture</p>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{invoice.number}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-brand-blue)' }}>
                      {formatEuros(invoice.total)}
                    </span>
                    {invoice.downloadable && (
                      <a
                        href={`/api/dossier/${token}/documents/${invoice.id}`}
                        className="text-xs font-mono px-2.5 py-1 rounded border"
                        style={{ color: 'var(--color-brand-blue)', borderColor: 'var(--color-brand-blue)' }}
                        download
                      >
                        PDF
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Documents */}
        {documents.length > 0 && (
          <section
            className="rounded-xl p-6 sm:p-8"
            style={{ backgroundColor: 'var(--color-white)', border: '1px solid var(--color-border)' }}
          >
            <h2 className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--color-ink-muted)' }}>
              Vos documents
            </h2>
            <div>
              {documents.map((doc) => (
                <DocumentRow
                  key={doc.id}
                  id={doc.id}
                  type={doc.type}
                  title={doc.title}
                  createdAt={doc.createdAt}
                  fileSizeBytes={doc.fileSizeBytes}
                  token={token}
                />
              ))}
            </div>
          </section>
        )}

        {/* Footer contact */}
        <footer className="text-center py-6 space-y-1">
          <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            Une question sur votre dossier ?
          </p>
          <p className="text-sm">
            <a href="tel:+33160000000" className="font-mono font-medium" style={{ color: 'var(--color-brand-blue)' }}>
              01 60 XX XX XX
            </a>
            {' · '}
            <a href="mailto:contact@qualitydiag.fr" style={{ color: 'var(--color-brand-blue)' }}>
              contact@qualitydiag.fr
            </a>
          </p>
          <p className="text-xs pt-2" style={{ color: 'var(--color-ink-muted)' }}>
            Ce lien est personnel et sécurisé. Validité 90 jours.
          </p>
        </footer>
      </main>
    </div>
  )
}
