'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home as HomeIcon,
  Key,
  Wrench,
  Building2,
  Loader2,
  AlertCircle,
  Info,
  CalendarCheck,
  Clock,
} from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { track, EVENTS } from '@/lib/tracking'
import {
  searchCommunes,
  checkCoverage,
  createQuoteSession,
  saveProperty,
  getEligibleDiagnostics,
  saveSelectedDiagnostics,
  createEstimate,
  saveContact,
  type CommuneSuggestion,
  type EligibleDiagnostic,
  type EstimateResult,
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

/* ─────────────────────────────── Constants ─────────────────────────────── */

const STORAGE_KEY = 'qd_devis_v2'
const TOTAL_STEPS = 6

const PROJECT_TYPES = [
  { value: 'SALE', label: 'Je vends un bien', desc: 'Constitution du DDT avant signature.', Icon: HomeIcon },
  { value: 'RENT', label: 'Je mets en location', desc: 'DDT locatif adapté au bail.', Icon: Key },
  { value: 'RENOVATION', label: 'Je prévois des travaux', desc: 'Repérages amiante et plomb avant chantier.', Icon: Wrench },
  { value: 'OTHER', label: 'Je suis un professionnel', desc: 'Agence, syndic, gestionnaire ou entreprise.', Icon: Building2 },
] as const

type ProjectTypeValue = (typeof PROJECT_TYPES)[number]['value']

const PROPERTY_TYPES = [
  { value: 'MAISON', label: 'Maison' },
  { value: 'APPARTEMENT', label: 'Appartement' },
  { value: 'LOCAL', label: 'Local professionnel' },
  { value: 'AUTRE', label: 'Autre' },
] as const

type PropertyTypeValue = (typeof PROPERTY_TYPES)[number]['value']

const steps = [
  { num: '01', title: 'Projet', hint: 'La nature de votre demande' },
  { num: '02', title: 'Bien', hint: 'Les caractéristiques' },
  { num: '03', title: 'Diagnostics', hint: 'Votre sélection' },
  { num: '04', title: 'Estimation', hint: 'Le tarif indicatif' },
  { num: '05', title: 'Contact', hint: 'Vos coordonnées' },
  { num: '06', title: 'Créneau', hint: 'Votre rendez-vous' },
] as const

/* ─────────────────────────────── State types ─────────────────────────────── */

interface StepZeroData {
  projectType: ProjectTypeValue | ''
  selectedCommune: CommuneSuggestion | null
  communeInputValue: string
}

interface StepOneData {
  propertyType: PropertyTypeValue | ''
  surface: string
  buildYear: string
  notes: string
}

interface PersistedState {
  step: number
  stepZero: StepZeroData
  stepOne: StepOneData
}

const initialStepZero: StepZeroData = {
  projectType: '',
  selectedCommune: null,
  communeInputValue: '',
}

const initialStepOne: StepOneData = {
  propertyType: '',
  surface: '',
  buildYear: '',
  notes: '',
}

/* ─────────────────────────────── Utilities ─────────────────────────────── */

function labelProject(v: ProjectTypeValue | ''): string {
  return PROJECT_TYPES.find((p) => p.value === v)?.label ?? '—'
}

function labelProperty(v: PropertyTypeValue | ''): string {
  return PROPERTY_TYPES.find((p) => p.value === v)?.label ?? '—'
}

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}

/** Format ISO date string "YYYY-MM-DD" to French long date e.g. "lundi 23 décembre 2026" */
function formatDateFr(isoDate: string, options?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('fr-FR', options ?? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

/** Format "HH:mm" to "08h00" */
function formatSlotTime(t: string): string {
  return t.replace(':', 'h')
}

/** Add days to an ISO date string */
function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d + n)
  return date.toISOString().slice(0, 10)
}

/** Get today's date as ISO string */
function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Get the Monday of the week containing an ISO date */
function weekStart(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const day = date.getDay()
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  return date.toISOString().slice(0, 10)
}

/* ─────────────────────────────── Page ─────────────────────────────── */

export default function DevisPage() {
  const [step, setStep] = useState(0)
  const [stepZero, setStepZero] = useState<StepZeroData>(initialStepZero)
  const [stepOne, setStepOne] = useState<StepOneData>(initialStepOne)
  const [selectedDiagnosticSlugs, setSelectedDiagnosticSlugs] = useState<string[]>([])
  const [estimate, setEstimate] = useState<EstimateResult | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [holdResult, setHoldResult] = useState<HoldResult | null>(null)
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null)

  // Restore from localStorage (steps 0–1 only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as Partial<PersistedState>
        if (saved.stepZero) setStepZero({ ...initialStepZero, ...saved.stepZero })
        if (saved.stepOne) setStepOne({ ...initialStepOne, ...saved.stepOne })
        if (typeof saved.step === 'number') setStep(Math.min(saved.step, 1))
      }
    } catch {
      // noop
    }
  }, [])

  // Persist step 0–1 data
  useEffect(() => {
    if (submitted || step > 1) return
    try {
      const payload: PersistedState = { step, stepZero, stepOne }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // noop
    }
  }, [step, stepZero, stepOne, submitted])

  const handleSessionExpired = () => {
    setSessionExpired(true)
    setStep(0)
    setStepZero(initialStepZero)
    setStepOne(initialStepOne)
    setSelectedDiagnosticSlugs([])
    setEstimate(null)
    setHoldResult(null)
    setBookingResult(null)
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* noop */ }
  }

  const progress = ((step + 1) / TOTAL_STEPS) * 100

  if (submitted) {
    return (
      <Confirmation
        projectLabel={labelProject(stepZero.projectType)}
        communeName={stepZero.selectedCommune?.name ?? ''}
        communePostal={stepZero.selectedCommune?.postalCode ?? ''}
        diagnosticCount={selectedDiagnosticSlugs.length}
        estimate={estimate}
        bookingResult={bookingResult}
      />
    )
  }

  return (
    <div className="qd-bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-14">
          <SectionLabel number="DEV">Simulateur de devis</SectionLabel>
          <h1 className="qd-editorial-title mt-8">
            Décrivez votre projet.
          </h1>
          <p className="qd-editorial-lead mt-6">
            Six étapes rapides pour qualifier votre demande et réserver votre intervention.
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="qd-bg-paper">
        <div className="qd-container py-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-12">

            {/* Stepper sidebar */}
            <aside className="lg:col-span-4">
              <ol className="space-y-1">
                {steps.map((s, i) => (
                  <li
                    key={s.num}
                    className={`flex items-start gap-4 py-4 border-b border-[var(--color-border)] transition-opacity ${
                      i > step ? 'opacity-50' : ''
                    }`}
                  >
                    <span
                      className={`shrink-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 font-[family-name:var(--font-plex-mono)] text-[11px] tabular-nums ${
                        i < step
                          ? 'border-[var(--color-brand-red)] bg-[var(--color-brand-red)] text-white'
                          : i === step
                          ? 'border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {i < step ? <Check className="h-3.5 w-3.5" /> : s.num}
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
                        {s.title}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{s.hint}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8">
                <div className="h-[2px] bg-[var(--color-border)] relative overflow-hidden rounded-full">
                  <div
                    className="absolute inset-y-0 left-0 bg-[var(--color-brand-red)] transition-[width] duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                  Étape {step + 1} / {TOTAL_STEPS}
                </p>
              </div>
            </aside>

            {/* Form body */}
            <div className="lg:col-span-8">
              {sessionExpired && (
                <div className="mb-4 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Votre session a expiré. Recommencez.</span>
                </div>
              )}

              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10 min-h-[460px]">
                {step === 0 && (
                  <StepProjet
                    data={stepZero}
                    onChange={setStepZero}
                    onAdvance={() => {
                      setSessionExpired(false)
                      setStep(1)
                    }}
                  />
                )}
                {step === 1 && (
                  <StepBien
                    data={stepOne}
                    onChange={setStepOne}
                    onAdvance={() => setStep(2)}
                    onSessionExpired={handleSessionExpired}
                  />
                )}
                {step === 2 && (
                  <StepDiagnostics
                    selected={selectedDiagnosticSlugs}
                    onSelectionChange={setSelectedDiagnosticSlugs}
                    onAdvance={() => setStep(3)}
                    onSessionExpired={handleSessionExpired}
                  />
                )}
                {step === 3 && (
                  <StepEstimation
                    estimate={estimate}
                    onEstimateLoaded={setEstimate}
                    onAdvance={() => setStep(4)}
                    onSessionExpired={handleSessionExpired}
                  />
                )}
                {step === 4 && (
                  <StepContact
                    projectLabel={labelProject(stepZero.projectType)}
                    communeName={stepZero.selectedCommune?.name ?? ''}
                    communePostal={stepZero.selectedCommune?.postalCode ?? ''}
                    selectedSlugs={selectedDiagnosticSlugs}
                    estimate={estimate}
                    onSubmitted={() => {
                      try { localStorage.removeItem(STORAGE_KEY) } catch { /* noop */ }
                      setStep(5)
                    }}
                    onSessionExpired={handleSessionExpired}
                  />
                )}
                {step === 5 && (
                  <StepCreneau
                    estimate={estimate}
                    holdResult={holdResult}
                    onHoldCreated={setHoldResult}
                    onHoldReleased={() => setHoldResult(null)}
                    onAdvance={() => setSubmitted(true)}
                    onBookingConfirmed={(r) => {
                      setBookingResult(r)
                      setSubmitted(true)
                    }}
                    onSessionExpired={handleSessionExpired}
                  />
                )}
              </div>

              {/* Navigation */}
              {step !== 0 && step !== 2 && step !== 3 && step !== 4 && step !== 5 && (
                <div className="mt-6 flex items-center">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(s - 1, 0))}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Précédent
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   STEP 0 — Projet + Commune
   ────────────────────────────────────────────────────────────────────── */

function StepProjet({
  data,
  onChange,
  onAdvance,
}: {
  data: StepZeroData
  onChange: (d: StepZeroData) => void
  onAdvance: () => void
}) {
  const [communeSuggestions, setCommuneSuggestions] = useState<CommuneSuggestion[]>([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [coverageChecked, setCoverageChecked] = useState(false)
  const [coverageError, setCoverageError] = useState('')
  const [searchError, setSearchError] = useState('')
  const [loadingCoverage, setLoadingCoverage] = useState(false)
  const [loadingSession, setLoadingSession] = useState(false)
  const [stepError, setStepError] = useState('')

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Debounced commune search
  const handleCommuneInput = (value: string) => {
    onChange({ ...data, communeInputValue: value, selectedCommune: null })
    setCoverageChecked(false)
    setCoverageError('')
    setStepError('')

    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (value.length < 2) {
      setCommuneSuggestions([])
      setDropdownOpen(false)
      return
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchCommunes(value)
        setCommuneSuggestions(results.slice(0, 10))
        setDropdownOpen(results.length > 0)
        setActiveIndex(-1)
        setSearchError('')
      } catch {
        setSearchError('Impossible de charger les communes.')
        setDropdownOpen(false)
      }
    }, 300)
  }

  const selectCommune = useCallback(
    async (commune: CommuneSuggestion) => {
      onChange({ ...data, selectedCommune: commune, communeInputValue: `${commune.name} (${commune.postalCode})` })
      setCommuneSuggestions([])
      setDropdownOpen(false)
      setActiveIndex(-1)
      setCoverageError('')
      setStepError('')
      setLoadingCoverage(true)
      try {
        const result = await checkCoverage(commune.id)
        if (!result.covered) {
          setCoverageError("Cette commune n'est pas encore couverte.")
          setCoverageChecked(false)
        } else {
          setCoverageChecked(true)
        }
      } catch {
        setCoverageError('Impossible de vérifier la couverture. Réessayez.')
        setCoverageChecked(false)
      } finally {
        setLoadingCoverage(false)
      }
    },
    [data, onChange],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, communeSuggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      void selectCommune(communeSuggestions[activeIndex])
    } else if (e.key === 'Escape') {
      setDropdownOpen(false)
    }
  }

  const handleContinue = async () => {
    if (!data.projectType) {
      setStepError('Choisissez un type de projet.')
      return
    }
    if (!data.selectedCommune) {
      setStepError('Sélectionnez une commune.')
      return
    }
    if (!coverageChecked) {
      setStepError("Cette commune n'est pas encore couverte.")
      return
    }
    setStepError('')
    setLoadingSession(true)
    try {
      await createQuoteSession(data.projectType, data.selectedCommune.id)
      track(EVENTS.QUOTE_STARTED, { projectType: data.projectType })
      onAdvance()
    } catch (err) {
      setStepError(err instanceof Error ? err.message : 'Impossible de créer la session.')
    } finally {
      setLoadingSession(false)
    }
  }

  return (
    <div>
      <SectionLabel number="01">Projet</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Quel est votre projet ?
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Choisissez la situation qui correspond le mieux à votre demande.
      </p>

      {/* Project type tiles */}
      <div className="mt-8 grid sm:grid-cols-2 gap-3">
        {PROJECT_TYPES.map((p) => {
          const selected = data.projectType === p.value
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => { onChange({ ...data, projectType: p.value }); setStepError('') }}
              className={`text-left rounded-md border p-5 transition-colors ${
                selected
                  ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
                  : 'border-[var(--color-border)] hover:border-[var(--color-brand-blue)]'
              }`}
              aria-pressed={selected}
            >
              <p.Icon className="h-5 w-5 text-[var(--color-brand-red)]" strokeWidth={1.5} />
              <p className="mt-4 font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
                {p.label}
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">{p.desc}</p>
            </button>
          )
        })}
      </div>

      {/* Commune search */}
      <div className="mt-8">
        <Field label="Commune d'intervention">
          <div className="relative">
            <input
              type="text"
              value={data.communeInputValue}
              onChange={(e) => handleCommuneInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
              onFocus={() => { if (communeSuggestions.length > 0) setDropdownOpen(true) }}
              placeholder="Rechercher une commune (ex. Versailles)"
              autoComplete="off"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
              aria-autocomplete="list"
              aria-expanded={dropdownOpen}
              aria-activedescendant={activeIndex >= 0 ? `commune-option-${activeIndex}` : undefined}
              role="combobox"
            />
            {dropdownOpen && communeSuggestions.length > 0 && (
              <ul
                ref={listRef}
                role="listbox"
                className="absolute z-50 mt-1 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] shadow-lg max-h-60 overflow-auto"
              >
                {communeSuggestions.map((c, i) => (
                  <li
                    key={c.id}
                    id={`commune-option-${i}`}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseDown={() => void selectCommune(c)}
                    className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                      i === activeIndex
                        ? 'bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)]'
                        : 'hover:bg-[var(--color-stone)]'
                    }`}
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className="ml-3 font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] shrink-0">
                      {c.postalCode}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {searchError && (
            <p className="mt-1.5 text-xs text-[var(--color-brand-red)]">{searchError}</p>
          )}
        </Field>
      </div>

      {/* Coverage feedback */}
      {loadingCoverage && (
        <div className="mt-3 flex items-center gap-2 text-sm text-[var(--color-ink-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Vérification de la couverture…</span>
        </div>
      )}
      {coverageChecked && !loadingCoverage && (
        <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
          <Check className="h-4 w-4" />
          <span>Commune couverte.</span>
        </div>
      )}
      {coverageError && !loadingCoverage && (
        <div className="mt-3 flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {coverageError}{' '}
            <Link href="/devis/hors-zone" className="underline underline-offset-2 hover:no-underline">
              Hors zone d&apos;intervention
            </Link>
          </span>
        </div>
      )}

      {stepError && !coverageError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{stepError}</p>
      )}

      {/* Navigation */}
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={loadingSession || loadingCoverage || !coverageChecked || !data.projectType}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loadingSession ? (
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

/* ──────────────────────────────────────────────────────────────────────
   STEP 1 — Bien (property)
   ────────────────────────────────────────────────────────────────────── */

function StepBien({
  data,
  onChange,
  onAdvance,
  onSessionExpired,
}: {
  data: StepOneData
  onChange: (d: StepOneData) => void
  onAdvance: () => void
  onSessionExpired: () => void
}) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!data.propertyType) next.propertyType = 'Type de bien requis.'
    const surf = Number(data.surface)
    if (!data.surface || isNaN(surf) || surf <= 0) next.surface = 'Surface invalide.'
    if (data.buildYear) {
      const y = Number(data.buildYear)
      if (isNaN(y) || y < 1700 || y > new Date().getFullYear()) next.buildYear = 'Année invalide.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleContinue = async () => {
    if (!validate()) return
    setApiError('')
    setLoading(true)
    try {
      await saveProperty({
        propertyType: data.propertyType as string,
        surfaceSqm: Number(data.surface),
        buildYear: data.buildYear ? Number(data.buildYear) : undefined,
        notes: data.notes || undefined,
      })
      track(EVENTS.PROPERTY_COMPLETED)
      onAdvance()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setApiError(msg)
    } finally {
      setLoading(false)
    }
  }

  const setField = <K extends keyof StepOneData>(key: K, value: StepOneData[K]) => {
    onChange({ ...data, [key]: value })
    if (errors[key]) setErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
  }

  return (
    <div>
      <SectionLabel number="02">Bien</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Décrivez votre bien.
      </h2>

      <div className="mt-8 space-y-6">
        <Field label="Type de bien" error={errors.propertyType}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PROPERTY_TYPES.map((b) => {
              const selected = data.propertyType === b.value
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setField('propertyType', b.value)}
                  className={`rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]'
                  }`}
                  aria-pressed={selected}
                >
                  {b.label}
                </button>
              )
            })}
          </div>
        </Field>

        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Surface (m²)" error={errors.surface}>
            <TextInput
              value={data.surface}
              onChange={(v) => setField('surface', v)}
              inputMode="numeric"
              placeholder="ex. 85"
            />
          </Field>
          <Field label="Année de construction (si connue)" error={errors.buildYear}>
            <TextInput
              value={data.buildYear}
              onChange={(v) => setField('buildYear', v)}
              inputMode="numeric"
              placeholder="ex. 1985"
            />
          </Field>
        </div>

        <Field label="Notes complémentaires (optionnel)" error={errors.notes}>
          <textarea
            value={data.notes}
            onChange={(e) => setField('notes', e.target.value)}
            rows={3}
            placeholder="Ex. chauffage gaz, cheminée, combles aménagés…"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </Field>
      </div>

      {apiError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{apiError}</p>
      )}

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
        >
          {loading ? (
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

/* ──────────────────────────────────────────────────────────────────────
   STEP 2 — Diagnostics
   ────────────────────────────────────────────────────────────────────── */

function StepDiagnostics({
  selected,
  onSelectionChange,
  onAdvance,
  onSessionExpired,
}: {
  selected: string[]
  onSelectionChange: (slugs: string[]) => void
  onAdvance: () => void
  onSessionExpired: () => void
}) {
  const [diagnostics, setDiagnostics] = useState<EligibleDiagnostic[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [tooltipSlug, setTooltipSlug] = useState<string | null>(null)

  // Load on mount
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError('')
    getEligibleDiagnostics()
      .then((items) => {
        if (cancelled) return
        setDiagnostics(items)
        // Pre-select defaults
        const defaultSlugs = items
          .filter((d) => d.status === 'SELECTED_BY_DEFAULT' || d.status === 'TO_CONFIRM')
          .map((d) => d.slug)
        onSelectionChange(selected.length > 0 ? selected : defaultSlugs)
      })
      .catch((err) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
        if (msg.includes('404') || msg.toLowerCase().includes('session')) {
          onSessionExpired()
          return
        }
        setLoadError(msg)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = (slug: string) => {
    setSaveError('')
    if (selected.includes(slug)) {
      onSelectionChange(selected.filter((s) => s !== slug))
    } else {
      onSelectionChange([...selected, slug])
    }
  }

  const handleContinue = async () => {
    if (selected.length === 0) {
      setSaveError('Sélectionnez au moins un diagnostic.')
      return
    }
    setSaveError('')
    setSaving(true)
    try {
      await saveSelectedDiagnostics(selected)
      track(EVENTS.DIAGNOSTICS_SELECTED, { count: selected.length })
      onAdvance()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setSaveError(msg)
    } finally {
      setSaving(false)
    }
  }

  const statusConfig = {
    SELECTED_BY_DEFAULT: {
      badge: null,
      badgeClass: '',
    },
    APPLICABLE: {
      badge: null,
      badgeClass: '',
    },
    TO_CONFIRM: {
      badge: 'À confirmer',
      badgeClass:
        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] bg-amber-100 text-amber-700 border border-amber-200',
    },
  }

  return (
    <div>
      <SectionLabel number="03">Diagnostics</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Votre sélection.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Ces diagnostics ont été présélectionnés en fonction de votre projet. Ajustez si besoin.
      </p>

      <div className="mt-8">
        {loading && (
          <div className="flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Chargement des diagnostics éligibles…</span>
          </div>
        )}

        {loadError && !loading && (
          <div className="flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {!loading && !loadError && diagnostics.length === 0 && (
          <p className="text-sm text-[var(--color-ink-muted)]">
            Aucun diagnostic éligible trouvé pour ce projet.
          </p>
        )}

        {!loading && diagnostics.length > 0 && (
          <ul className="space-y-2">
            {diagnostics.map((d) => {
              const isChecked = selected.includes(d.slug)
              const cfg = statusConfig[d.status]
              return (
                <li
                  key={d.slug}
                  className={`flex items-start gap-4 rounded-md border px-5 py-4 transition-colors cursor-pointer ${
                    isChecked
                      ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
                      : 'border-[var(--color-border)] hover:border-[var(--color-brand-blue)]'
                  }`}
                  onClick={() => toggle(d.slug)}
                >
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                      isChecked
                        ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue)]'
                        : 'border-[var(--color-border)] bg-transparent'
                    }`}
                    aria-hidden
                  >
                    {isChecked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
                        {d.name}
                      </span>
                      {cfg.badge && (
                        <span className={cfg.badgeClass}>
                          {cfg.badge}
                          {d.status === 'TO_CONFIRM' && (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setTooltipSlug(tooltipSlug === d.slug ? null : d.slug) }}
                              className="ml-0.5 inline-flex"
                              aria-label="Voir la raison"
                            >
                              <Info className="h-3 w-3" />
                            </button>
                          )}
                        </span>
                      )}
                    </div>
                    {d.shortDescription && (
                      <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.shortDescription}</p>
                    )}
                    {tooltipSlug === d.slug && d.reason && (
                      <p className="mt-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
                        {d.reason}
                      </p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {saveError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{saveError}</p>
      )}

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={saving || loading || selected.length === 0}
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

/* ──────────────────────────────────────────────────────────────────────
   STEP 3 — Estimation
   ────────────────────────────────────────────────────────────────────── */

function StepEstimation({
  estimate,
  onEstimateLoaded,
  onAdvance,
  onSessionExpired,
}: {
  estimate: EstimateResult | null
  onEstimateLoaded: (e: EstimateResult) => void
  onAdvance: () => void
  onSessionExpired: () => void
}) {
  const [loading, setLoading] = useState(estimate === null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (estimate !== null) return
    let cancelled = false
    setLoading(true)
    setLoadError('')
    createEstimate()
      .then((result) => {
        if (cancelled) return
        track(EVENTS.ESTIMATE_GENERATED, { total: result.totalEurCents })
        onEstimateLoaded(result)
      })
      .catch((err) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
        if (msg.includes('404') || msg.toLowerCase().includes('session')) {
          onSessionExpired()
          return
        }
        setLoadError(msg)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // Only run once on mount or when estimate becomes null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <SectionLabel number="04">Estimation</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Tarif indicatif.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Estimation calculée sur la base des informations transmises.
      </p>

      <div className="mt-8">
        {loading && (
          <div className="flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Calcul de l&apos;estimation en cours…</span>
          </div>
        )}

        {loadError && !loading && (
          <div className="flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {!loading && estimate && (
          <>
            {!estimate.isFirm && (
              <div className="mb-5 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Tarif estimatif — confirmé lors de la qualification téléphonique.</span>
              </div>
            )}

            <div className="rounded-md border border-[var(--color-border)] overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-stone)]">
                    <th className="px-5 py-3 text-left font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                      Diagnostic
                    </th>
                    <th className="px-5 py-3 text-right font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                      Tarif
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {estimate.items.map((item, idx) => (
                    <tr
                      key={item.slug}
                      className={`border-b border-[var(--color-border)] ${idx % 2 === 0 ? '' : 'bg-[var(--color-stone)]/30'}`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-[family-name:var(--font-space-grotesk)] font-medium text-[var(--color-brand-blue)]">
                            {item.name}
                          </span>
                          {item.isEstimate && (
                            <span className="inline-flex rounded px-1.5 py-0.5 font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.1em] bg-[var(--color-stone)] text-[var(--color-ink-muted)] border border-[var(--color-border)]">
                              Estimé
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                          {item.priceEurCents !== null ? formatCents(item.priceEurCents) : '—'}
                        </span>
                        {item.label && (
                          <span className="ml-2 font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)]">
                            {item.label}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[var(--color-brand-blue-soft)]">
                    <td className="px-5 py-4 font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                      Total estimé
                    </td>
                    <td className="px-5 py-4 text-right font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)]">
                      {formatCents(estimate.totalEurCents)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {estimate.caveats.length > 0 && (
              <ul className="mt-4 space-y-1">
                {estimate.caveats.map((c, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-[var(--color-ink-muted)]"
                  >
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[var(--color-ink-muted)]" aria-hidden />
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={onAdvance}
          disabled={loading || !estimate}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Continuer
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   STEP 4 — Contact
   ────────────────────────────────────────────────────────────────────── */

interface ContactForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  consent: boolean
}

const initialContact: ContactForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  consent: false,
}

function StepContact({
  projectLabel,
  communeName,
  communePostal,
  selectedSlugs,
  estimate,
  onSubmitted,
  onSessionExpired,
}: {
  projectLabel: string
  communeName: string
  communePostal: string
  selectedSlugs: string[]
  estimate: EstimateResult | null
  onSubmitted: () => void
  onSessionExpired: () => void
}) {
  const [form, setForm] = useState<ContactForm>(initialContact)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const frenchPhone = /^(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}$/

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.firstName.trim() || form.firstName.trim().length < 2) next.firstName = 'Prénom requis.'
    if (!form.lastName.trim() || form.lastName.trim().length < 2) next.lastName = 'Nom requis.'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'E-mail invalide.'
    if (!frenchPhone.test(form.phone)) next.phone = 'Téléphone invalide.'
    if (!form.consent) next.consent = 'Consentement requis.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const setField = <K extends keyof ContactForm>(key: K, value: ContactForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
    setApiError('')
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setApiError('')
    setSubmitting(true)
    try {
      await saveContact({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        consent: true,
      })
      onSubmitted()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setApiError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <SectionLabel number="05">Contact</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Vos coordonnées.
      </h2>

      {/* Recap */}
      <div className="mt-6 rounded-md border border-[var(--color-border)] bg-[var(--color-stone)] px-5 py-4 text-sm">
        <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
          Récapitulatif
        </p>
        <ul className="space-y-1 text-[var(--color-ink)]">
          <li>
            <span className="text-[var(--color-ink-muted)]">Projet :</span>{' '}
            <span className="font-medium">{projectLabel}</span>
          </li>
          <li>
            <span className="text-[var(--color-ink-muted)]">Commune :</span>{' '}
            <span className="font-medium">
              {communeName} {communePostal && `(${communePostal})`}
            </span>
          </li>
          <li>
            <span className="text-[var(--color-ink-muted)]">Diagnostics :</span>{' '}
            <span className="font-medium">{selectedSlugs.length} sélectionné{selectedSlugs.length > 1 ? 's' : ''}</span>
          </li>
          {estimate && (
            <li>
              <span className="text-[var(--color-ink-muted)]">Estimation :</span>{' '}
              <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                {formatCents(estimate.totalEurCents)}
                {!estimate.isFirm && <span className="ml-1 font-normal text-xs text-[var(--color-ink-muted)]">(indicatif)</span>}
              </span>
            </li>
          )}
        </ul>
      </div>

      <div className="mt-8 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Prénom" error={errors.firstName}>
            <TextInput value={form.firstName} onChange={(v) => setField('firstName', v)} placeholder="Marie" />
          </Field>
          <Field label="Nom" error={errors.lastName}>
            <TextInput value={form.lastName} onChange={(v) => setField('lastName', v)} placeholder="Dupont" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="E-mail" error={errors.email}>
            <TextInput value={form.email} onChange={(v) => setField('email', v)} type="email" placeholder="marie@exemple.fr" />
          </Field>
          <Field label="Téléphone" error={errors.phone}>
            <TextInput value={form.phone} onChange={(v) => setField('phone', v)} type="tel" placeholder="06 00 00 00 00" />
          </Field>
        </div>

        <label className="flex items-start gap-3 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setField('consent', e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--color-brand-red)]"
          />
          <span className="text-[var(--color-ink-muted)] leading-relaxed">
            J&apos;accepte que mes données soient utilisées par Quality&apos;Diag pour traiter ma demande de devis,
            conformément à la{' '}
            <Link href="/politique-confidentialite" className="text-[var(--color-brand-blue)] underline underline-offset-2">
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p className="text-sm text-[var(--color-brand-red)]">{errors.consent}</p>
        )}
      </div>

      {apiError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{apiError}</p>
      )}

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Précédent
        </button>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Envoi…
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

/* ──────────────────────────────────────────────────────────────────────
   STEP 5 — Créneau (slot selection)
   ────────────────────────────────────────────────────────────────────── */

function StepCreneau({
  holdResult,
  onHoldCreated,
  onHoldReleased,
  onAdvance,
  onBookingConfirmed,
  onSessionExpired,
}: {
  estimate: EstimateResult | null
  holdResult: HoldResult | null
  onHoldCreated: (h: HoldResult) => void
  onHoldReleased: () => void
  onAdvance: () => void
  onBookingConfirmed: (r: BookingResult) => void
  onSessionExpired: () => void
}) {
  // Track booking step mount
  useEffect(() => { track(EVENTS.BOOKING_STARTED) }, [])

  const [availability, setAvailability] = useState<DayAvailability[]>([])
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<SlotInfo | null>(null)
  const [weekOffset, setWeekOffset] = useState(0) // weeks from initial week
  const [initialWeekStart, setInitialWeekStart] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [loadingAvail, setLoadingAvail] = useState(true)
  const [loadingHold, setLoadingHold] = useState(false)
  const [loadingConfirm, setLoadingConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load 14 days of availability on mount
  useEffect(() => {
    const tomorrow = addDays(todayIso(), 1)
    const fourteenDaysLater = addDays(tomorrow, 13)
    setLoadingAvail(true)
    setError(null)
    getAvailability(tomorrow, fourteenDaysLater)
      .then((data) => {
        setAvailability(data)
        // Find first week with available slots
        const firstAvailable = data.find((d) => d.slots.some((s) => s.available))
        const startDate = firstAvailable ? firstAvailable.date : tomorrow
        const ws = weekStart(startDate)
        setInitialWeekStart(ws)
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
        if (msg.includes('404') || msg.toLowerCase().includes('session')) {
          onSessionExpired()
          return
        }
        setError('Impossible de charger les disponibilités. Réessayez.')
      })
      .finally(() => setLoadingAvail(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Start countdown when holdResult is set
  useEffect(() => {
    if (!holdResult) {
      setCountdown(0)
      if (countdownRef.current) clearInterval(countdownRef.current)
      return
    }
    const expiry = new Date(holdResult.expiresAt).getTime()
    // Set initial value immediately
    setCountdown(Math.max(0, Math.floor((expiry - Date.now()) / 1000)))
    countdownRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000))
      setCountdown(remaining)
      if (remaining === 0 && countdownRef.current) {
        clearInterval(countdownRef.current)
        // Give user a moment to read the expiry message, then reset hold state
        setTimeout(() => {
          onHoldReleased()
          setSelectedDate(null)
          setSelectedSlot(null)
        }, 3000)
      }
    }, 1000)
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  // onHoldReleased is stable (defined inline in parent render, but safe here)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holdResult])

  const currentWeekStart = initialWeekStart ? addDays(initialWeekStart, weekOffset * 7) : null
  const todayStr = todayIso()

  // 5 weekdays (Mon-Fri) for the current week view
  const visibleDays: string[] = currentWeekStart
    ? [0, 1, 2, 3, 4].map((n) => addDays(currentWeekStart, n))
    : []

  const getAvailForDate = (date: string): DayAvailability | undefined =>
    availability.find((d) => d.date === date)

  const handleSelectSlot = (date: string, slot: SlotInfo) => {
    if (!slot.available || holdResult) return
    setSelectedDate(date)
    setSelectedSlot(slot)
    setError(null)
  }

  const handleHold = async () => {
    if (!selectedDate || !selectedSlot) return
    setLoadingHold(true)
    setError(null)
    try {
      const result = await holdSlot(selectedDate, selectedSlot.start, selectedSlot.end)
      track(EVENTS.SLOT_SELECTED, { date: selectedDate, start: selectedSlot.start })
      onHoldCreated(result)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      setError(msg)
    } finally {
      setLoadingHold(false)
    }
  }

  const handleRelease = async () => {
    if (!holdResult) return
    try {
      await releaseHold(holdResult.holdId)
    } catch {
      // Best-effort release
    }
    onHoldReleased()
    setSelectedDate(null)
    setSelectedSlot(null)
    setError(null)
  }

  const handleConfirm = async () => {
    if (!holdResult) return
    setLoadingConfirm(true)
    setError(null)
    try {
      const result = await confirmBooking(holdResult.holdId)
      track(EVENTS.BOOKING_CONFIRMED, { reference: result.reference })
      onBookingConfirmed(result)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('404') || msg.toLowerCase().includes('session')) {
        onSessionExpired()
        return
      }
      setError(msg)
    } finally {
      setLoadingConfirm(false)
    }
  }

  const isHoldExpired = holdResult !== null && countdown === 0

  const formatMmSs = (seconds: number): string => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const formatDayHeader = (isoDate: string): string => {
    return formatDateFr(isoDate, { weekday: 'short', day: 'numeric', month: 'short' })
  }

  const isAtEarliestWeek = weekOffset === 0
  const isAtLatestWeek = currentWeekStart ? addDays(currentWeekStart, 7) > addDays(todayStr, 14) : false

  const weekLabel: string = currentWeekStart
    ? (() => {
        const start = formatDateFr(currentWeekStart, { day: 'numeric', month: 'short' })
        const end = formatDateFr(addDays(currentWeekStart, 4), { day: 'numeric', month: 'short' })
        return `${start} – ${end}`
      })()
    : ''

  return (
    <div>
      <SectionLabel number="06">Créneau</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Choisissez votre créneau.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Sélectionnez un créneau d&apos;intervention. Il sera réservé provisoirement pendant 10 minutes.
      </p>

      {loadingAvail && (
        <div className="mt-8 flex items-center gap-3 text-sm text-[var(--color-ink-muted)]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Chargement des disponibilités…</span>
        </div>
      )}

      {error && !loadingAvail && (
        <div className="mt-6 flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loadingAvail && !error && currentWeekStart && (
        <>
          {/* Week navigation */}
          <div className="mt-8 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - 1)}
              disabled={isAtEarliestWeek}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Semaine précédente
            </button>
            <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] uppercase tracking-[0.14em] text-center">
              {weekLabel}
            </span>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + 1)}
              disabled={isAtLatestWeek}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
            >
              Semaine suivante
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Day columns */}
          <div className="mt-4 grid grid-cols-5 gap-2">
            {visibleDays.map((date) => {
              const dayData = getAvailForDate(date)
              const slots = dayData?.slots ?? []
              return (
                <div key={date} className="flex flex-col gap-1.5">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)] text-center pb-1 border-b border-[var(--color-border)]">
                    {formatDayHeader(date)}
                  </p>
                  {slots.length === 0 && (
                    <p className="text-center text-[11px] text-[var(--color-ink-muted)] pt-2">Indisponible</p>
                  )}
                  {slots.map((slot) => {
                    const isSelected = selectedDate === date && selectedSlot?.start === slot.start && selectedSlot?.end === slot.end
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

          {/* Hold action — when slot selected but no active hold */}
          {selectedSlot && selectedDate && !holdResult && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => void handleHold()}
                disabled={loadingHold}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
              >
                {loadingHold ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Réservation…
                  </>
                ) : (
                  <>
                    <CalendarCheck className="h-4 w-4" />
                    Réserver ce créneau
                  </>
                )}
              </button>
            </div>
          )}

          {/* Hold confirmation panel */}
          {holdResult && (
            <div className={`mt-6 rounded-md border px-5 py-4 ${isHoldExpired ? 'border-amber-200 bg-amber-50' : 'border-green-200 bg-green-50'}`}>
              {isHoldExpired ? (
                <div className="flex items-start gap-3 text-sm text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <p className="font-medium">Le créneau a expiré. Choisissez-en un autre.</p>
                  </div>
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
                        {formatDateFr(holdResult.slot.date, { weekday: 'long', day: 'numeric', month: 'long' })}{' '}
                        — {formatSlotTime(holdResult.slot.start)} à {formatSlotTime(holdResult.slot.end)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[var(--color-brand-red)] shrink-0" />
                    <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-brand-red)]">
                      Expire dans {formatMmSs(countdown)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-green-200">
                    <button
                      type="button"
                      onClick={() => void handleRelease()}
                      className="text-xs text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
                    >
                      Libérer ce créneau
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConfirm()}
                      disabled={loadingConfirm}
                      className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-blue)] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
                    >
                      {loadingConfirm ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Confirmation…
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" />
                          Confirmer la réservation
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Skip booking link */}
      <div className="mt-8 flex items-center justify-between">
        <div />
        <button
          type="button"
          onClick={onAdvance}
          className="text-xs text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
        >
          Passer la réservation
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────────── Primitives ─────────────────────────────── */

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="qd-tech-label mb-2 block">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-[var(--color-brand-red)]">{error}</p>}
    </div>
  )
}

function TextInput({
  value,
  onChange,
  type = 'text',
  inputMode,
  placeholder,
  maxLength,
}: {
  value: string
  onChange: (v: string) => void
  type?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  placeholder?: string
  maxLength?: number
}) {
  return (
    <input
      type={type}
      inputMode={inputMode}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
    />
  )
}

/* ─────────────────────────────── Confirmation ─────────────────────────────── */

function Confirmation({
  projectLabel,
  communeName,
  communePostal,
  diagnosticCount,
  estimate,
  bookingResult,
}: {
  projectLabel: string
  communeName: string
  communePostal: string
  diagnosticCount: number
  estimate: EstimateResult | null
  bookingResult: BookingResult | null
}) {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32">
        <div className="text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-brand-red)] text-white">
            <Check className="h-6 w-6" />
          </span>

          {bookingResult ? (
            <>
              <h1 className="qd-editorial-title mt-8">Réservation confirmée.</h1>
              <p className="qd-editorial-lead mt-6 mx-auto">
                Votre intervention est planifiée. Un e-mail de confirmation vous a été adressé avec tous les détails.
              </p>
              {/* Booking reference */}
              <div className="mt-8 inline-flex flex-col items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-8 py-5">
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                  Référence de réservation
                </span>
                <span className="font-[family-name:var(--font-plex-mono)] font-bold text-2xl tracking-[0.1em] text-[var(--color-brand-blue)]">
                  {bookingResult.reference}
                </span>
              </div>
              {/* Slot info */}
              <div className="mt-5 flex items-center justify-center gap-2 text-sm text-[var(--color-ink-muted)]">
                <CalendarCheck className="h-4 w-4" />
                <span>
                  {formatDateFr(bookingResult.slot.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{' '}
                  — {formatSlotTime(bookingResult.slot.start)} à {formatSlotTime(bookingResult.slot.end)}
                </span>
              </div>
            </>
          ) : (
            <>
              <h1 className="qd-editorial-title mt-8">Demande transmise.</h1>
              <p className="qd-editorial-lead mt-6 mx-auto">
                Merci. L&apos;équipe Quality&apos;Diag revient vers vous rapidement avec une proposition adaptée à votre bien et à
                votre projet. Un e-mail de confirmation vous sera adressé.
              </p>
            </>
          )}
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
                <span className="font-medium">
                  {communeName} {communePostal && `(${communePostal})`}
                </span>
              </li>
            )}
            <li>
              <span className="text-[var(--color-ink-muted)]">Diagnostics :</span>{' '}
              <span className="font-medium">{diagnosticCount} sélectionné{diagnosticCount > 1 ? 's' : ''}</span>
            </li>
            {estimate && (
              <li>
                <span className="text-[var(--color-ink-muted)]">Estimation :</span>{' '}
                <span className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[var(--color-brand-blue)]">
                  {formatCents(estimate.totalEurCents)}
                  {!estimate.isFirm && <span className="ml-1 font-normal text-xs text-[var(--color-ink-muted)]">(indicatif)</span>}
                </span>
              </li>
            )}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {bookingResult && (
            <Link
              href={`/reservation/${bookingResult.reference}`}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-white hover:opacity-90"
            >
              <CalendarCheck className="h-4 w-4" />
              Voir ma réservation
            </Link>
          )}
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
