'use client'

import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Home as HomeIcon,
  Key,
  Wrench,
  Building2,
  Loader2,
  AlertCircle,
  Check,
  MapPin,
} from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { track, EVENTS } from '@/lib/tracking'
import {
  searchAddress,
  getCommuneByInseeCode,
  checkCoverage,
  createQuoteSession,
  saveProperty,
  type BanFeature,
} from '@/lib/api/quoteSession'
import type { Step01State } from '../hooks/useTunnelState'
import type { TunnelAction } from '../hooks/useTunnelState'

/* ─────────────── Constants ─────────────── */

const PROJECT_TYPES = [
  { value: 'SALE',       label: 'Je vends un bien',        desc: 'Constitution du DDT avant signature.',              Icon: HomeIcon },
  { value: 'RENT',       label: 'Je mets en location',     desc: 'DDT locatif adapté au bail.',                       Icon: Key },
  { value: 'RENOVATION', label: 'Je prévois des travaux',  desc: 'Repérages amiante et plomb avant chantier.',        Icon: Wrench },
  { value: 'OTHER',      label: 'Je suis un professionnel', desc: 'Agence, syndic, gestionnaire ou entreprise.',       Icon: Building2 },
] as const

const PROPERTY_TYPES = [
  { value: 'MAISON',      label: 'Maison' },
  { value: 'APPARTEMENT', label: 'Appartement' },
  { value: 'LOCAL',       label: 'Local professionnel' },
  { value: 'AUTRE',       label: 'Autre' },
] as const

/* ─────────────── Primitives ─────────────── */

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
  value, onChange, type = 'text', inputMode, placeholder,
}: {
  value: string; onChange: (v: string) => void; type?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; placeholder?: string
}) {
  return (
    <input
      type={type}
      inputMode={inputMode}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
    />
  )
}

/* ─────────────── Component ─────────────── */

interface Props {
  state: Step01State
  sessionCreated: boolean
  dispatch: React.Dispatch<TunnelAction>
  onAdvance: () => void
}

export function Step01Projet({ state, sessionCreated, dispatch, onAdvance }: Props) {
  const [addressSuggestions, setAddressSuggestions] = useState<BanFeature[]>([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [addressError, setAddressError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [stepError, setStepError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const update = useCallback(
    (partial: Partial<Step01State>) => dispatch({ type: 'UPDATE_STEP01', payload: partial }),
    [dispatch],
  )

  /* Address autocomplete (BAN API) */
  const handleAddressInput = (value: string) => {
    update({ fullAddress: value, banFeatureId: null, communeId: null, coverageStatus: 'unchecked' })
    setAddressError('')
    setStepError('')

    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (abortRef.current) abortRef.current.abort()

    if (value.length < 3) {
      setAddressSuggestions([])
      setDropdownOpen(false)
      return
    }
    debounceRef.current = setTimeout(() => {
      const controller = new AbortController()
      abortRef.current = controller
      searchAddress(value, controller.signal)
        .then((results) => {
          setAddressSuggestions(results)
          setDropdownOpen(results.length > 0)
          setActiveIndex(-1)
        })
        .catch((err) => {
          if ((err as Error)?.name === 'AbortError') return
          setAddressSuggestions([])
          setDropdownOpen(false)
        })
    }, 250)
  }

  const selectAddress = useCallback(
    async (feature: BanFeature) => {
      setAddressSuggestions([])
      setDropdownOpen(false)
      setActiveIndex(-1)
      setAddressError('')

      update({
        fullAddress: feature.label,
        banFeatureId: feature.id,
        communeInseeCode: feature.citycode,
        communeName: feature.city,
        postalCode: feature.postcode,
        coverageStatus: 'checking',
      })
      track(EVENTS.ADDRESS_SELECTED, { city: feature.city })

      // Résoudre communeId via code INSEE
      try {
        const commune = await getCommuneByInseeCode(feature.citycode)
        if (!commune) {
          update({ coverageStatus: 'uncovered' })
          setAddressError("Cette commune n'est pas encore couverte.")
          return
        }
        const coverage = await checkCoverage(commune.id)
        if (!coverage.covered) {
          update({ communeId: commune.id, coverageStatus: 'uncovered' })
          setAddressError("Cette commune n'est pas encore couverte.")
        } else {
          update({ communeId: commune.id, coverageStatus: 'covered' })
        }
      } catch {
        update({ coverageStatus: 'uncovered' })
        setAddressError('Impossible de vérifier la couverture. Réessayez.')
      }
    },
    [update],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, addressSuggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      void selectAddress(addressSuggestions[activeIndex])
    } else if (e.key === 'Escape') {
      setDropdownOpen(false)
    }
  }

  /* Property form validation */
  const setField = <K extends keyof Step01State>(key: K, value: Step01State[K]) => {
    update({ [key]: value } as Partial<Step01State>)
    if (errors[key]) setErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
  }

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!state.projectType) next.projectType = 'Choisissez un type de projet.'
    if (!state.communeId || state.coverageStatus !== 'covered') next.address = "Sélectionnez une adresse couverte."
    if (!state.propertyType) next.propertyType = 'Type de bien requis.'
    const surf = Number(state.surface)
    if (!state.surface || isNaN(surf) || surf <= 0) next.surface = 'Surface invalide.'
    if (state.buildYear) {
      const y = Number(state.buildYear)
      if (isNaN(y) || y < 1700 || y > new Date().getFullYear()) next.buildYear = 'Année invalide.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleContinue = async () => {
    if (!validate()) return
    setStepError('')
    setLoading(true)
    try {
      if (!sessionCreated) {
        await createQuoteSession(state.projectType as string, state.communeId!)
        dispatch({ type: 'SESSION_CREATED' })
        track(EVENTS.CHECKOUT_STARTED, { projectType: state.projectType })
      }
      await saveProperty({
        propertyType: state.propertyType as string,
        surfaceSqm: Number(state.surface),
        buildYear: state.buildYear ? Number(state.buildYear) : undefined,
        notes: state.notes || undefined,
      })
      track(EVENTS.STEP_COMPLETED, { step: 1 })
      onAdvance()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      if (msg.includes('410') || msg.includes('404') || msg.toLowerCase().includes('session')) {
        dispatch({ type: 'SESSION_EXPIRED' })
        return
      }
      setStepError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <SectionLabel number="01">Votre projet</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Décrivez votre projet.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Ces informations permettent de déterminer les diagnostics applicables et d&apos;établir une estimation tarifaire.
      </p>

      {/* Project type */}
      <div className="mt-8">
        <Field label="Votre situation" error={errors.projectType}>
          <div className="grid sm:grid-cols-2 gap-3 mt-2">
            {PROJECT_TYPES.map((p) => {
              const selected = state.projectType === p.value
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => { setField('projectType', p.value); setErrors((e) => { const n = {...e}; delete n.projectType; return n }) }}
                  className={`text-left rounded-md border p-5 transition-colors ${
                    selected
                      ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
                      : 'border-[var(--color-border)] hover:border-[var(--color-brand-blue)]'
                  }`}
                  aria-pressed={selected}
                >
                  <p.Icon className="h-5 w-5 text-[var(--color-brand-red)]" strokeWidth={1.5} />
                  <p className="mt-4 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
                    {p.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{p.desc}</p>
                </button>
              )
            })}
          </div>
        </Field>
      </div>

      {/* Address autocomplete */}
      <div className="mt-8">
        <Field label="Adresse du bien" error={errors.address || addressError}>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <MapPin className="h-4 w-4 text-[var(--color-ink-muted)]" />
            </div>
            <input
              type="text"
              value={state.fullAddress}
              onChange={(e) => handleAddressInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
              onFocus={() => { if (addressSuggestions.length > 0) setDropdownOpen(true) }}
              placeholder="Ex. 12 rue de la République, Versailles"
              autoComplete="off"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
              aria-autocomplete="list"
              aria-expanded={dropdownOpen}
              aria-activedescendant={activeIndex >= 0 ? `address-option-${activeIndex}` : undefined}
              role="combobox"
            />
            {dropdownOpen && addressSuggestions.length > 0 && (
              <ul
                role="listbox"
                className="absolute z-50 mt-1 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] shadow-lg max-h-60 overflow-auto"
              >
                {addressSuggestions.map((f, i) => (
                  <li
                    key={f.id}
                    id={`address-option-${i}`}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseDown={() => void selectAddress(f)}
                    className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                      i === activeIndex
                        ? 'bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)]'
                        : 'hover:bg-[var(--color-stone)]'
                    }`}
                  >
                    <span className="font-medium truncate">{f.label}</span>
                    <span className="ml-3 font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)] shrink-0">
                      {f.postcode}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Coverage status */}
          {state.coverageStatus === 'checking' && (
            <div className="mt-2 flex items-center gap-2 text-sm text-[var(--color-ink-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Vérification de la zone d&apos;intervention…</span>
            </div>
          )}
          {state.coverageStatus === 'covered' && (
            <div className="mt-2 flex items-center gap-2 text-sm text-green-700">
              <Check className="h-3.5 w-3.5" />
              <span>Zone couverte.</span>
            </div>
          )}
          {state.coverageStatus === 'uncovered' && !addressError && (
            <div className="mt-2 flex items-start gap-2 text-sm text-[var(--color-brand-red)]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Zone non couverte.{' '}
                <Link href="/devis/hors-zone" className="underline underline-offset-2">
                  En savoir plus
                </Link>
              </span>
            </div>
          )}
        </Field>
      </div>

      {/* Property details */}
      <div className="mt-8 space-y-6">
        <Field label="Type de bien" error={errors.propertyType}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
            {PROPERTY_TYPES.map((b) => {
              const selected = state.propertyType === b.value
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
              value={state.surface}
              onChange={(v) => setField('surface', v)}
              inputMode="numeric"
              placeholder="ex. 85"
            />
          </Field>
          <Field label="Année de construction (si connue)" error={errors.buildYear}>
            <TextInput
              value={state.buildYear}
              onChange={(v) => setField('buildYear', v)}
              inputMode="numeric"
              placeholder="ex. 1985"
            />
          </Field>
        </div>

        <Field label="Notes complémentaires (optionnel)">
          <textarea
            value={state.notes}
            onChange={(e) => setField('notes', e.target.value)}
            rows={3}
            placeholder="Ex. chauffage gaz, cheminée, combles aménagés…"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </Field>
      </div>

      {stepError && (
        <p className="mt-4 text-sm text-[var(--color-brand-red)]">{stepError}</p>
      )}

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={loading || state.coverageStatus === 'checking'}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Chargement…
            </>
          ) : (
            <>
              Continuer vers les diagnostics
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
