'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, Loader2, Home, Building2, Building, Store, Briefcase, Warehouse } from 'lucide-react'
import {
  searchCommunes,
  checkCoverage,
  createQuoteSession,
  type CommuneSummary,
  type ProjectType as ApiProjectType,
} from '@/lib/api/quote-entry'
import { track } from '@/lib/analytics/track'

type ProjectType = 'vente' | 'location' | 'renovation'
type PropertyType = 'appartement' | 'maison' | 'immeuble' | 'commerce' | 'tertiaire' | 'autre'

const projectTabs: { key: ProjectType; label: string; apiValue: ApiProjectType }[] = [
  { key: 'vente', label: 'Je vends', apiValue: 'SALE' },
  { key: 'location', label: 'Je loue', apiValue: 'RENT' },
  { key: 'renovation', label: 'Je rénove', apiValue: 'RENOVATION' },
]

const propertyTypes: { key: PropertyType; label: string; icon: React.ElementType }[] = [
  { key: 'appartement', label: 'Appartement', icon: Building2 },
  { key: 'maison', label: 'Maison', icon: Home },
  { key: 'immeuble', label: 'Immeuble', icon: Building },
  { key: 'commerce', label: 'Commerce', icon: Store },
  { key: 'tertiaire', label: 'Bureaux', icon: Briefcase },
  { key: 'autre', label: 'Autre', icon: Warehouse },
]

/** Suggestion affichée : on dérive une ligne par (commune, code postal). */
interface Suggestion {
  commune: CommuneSummary
  postalCode: string
  label: string
}

function expand(communes: CommuneSummary[]): Suggestion[] {
  const out: Suggestion[] = []
  for (const c of communes) {
    const cps = c.postalCodes.length > 0 ? c.postalCodes : ['']
    for (const cp of cps) {
      out.push({ commune: c, postalCode: cp, label: c.name })
    }
  }
  return out.slice(0, 8)
}

function useCommunesSearch(query: string) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [searchStarted, setSearchStarted] = useState(false)

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await searchCommunes(query, ctrl.signal)
        if (!searchStarted) {
          track('location_search_started')
          setSearchStarted(true)
        }
        setSuggestions(expand(res))
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setSuggestions([])
      } finally {
        setLoading(false)
      }
    }, 280)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [query, searchStarted])

  return { suggestions, loading }
}

type CoverageState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'covered'; communeId: string; message: string }
  | { kind: 'not_covered'; message: string }
  | { kind: 'error'; message: string }

export function HeroDevisForm() {
  const [project, setProject] = useState<ProjectType>('vente')
  const [property, setProperty] = useState<PropertyType>('maison')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Suggestion | null>(null)
  const [coverage, setCoverage] = useState<CoverageState>({ kind: 'idle' })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const { suggestions, loading } = useCommunesSearch(query)
  const showDropdown = open && (suggestions.length > 0 || (loading && query.length >= 2))

  async function selectCommune(s: Suggestion) {
    setSelected(s)
    setQuery(`${s.commune.name} (${s.postalCode})`)
    setOpen(false)
    setActiveIdx(-1)
    track('location_selected', { inseeCode: s.commune.inseeCode })
    setCoverage({ kind: 'checking' })
    try {
      const res = await checkCoverage(s.commune.id)
      if (res.covered) {
        setCoverage({ kind: 'covered', communeId: s.commune.id, message: res.message })
        track('coverage_check_completed', { covered: true })
      } else {
        setCoverage({ kind: 'not_covered', message: res.message })
        track('coverage_check_failed', { reason: res.reason })
      }
    } catch (e) {
      setCoverage({ kind: 'error', message: (e as Error).message || 'Erreur de vérification' })
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      void selectCommune(suggestions[activeIdx])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const canSubmit =
    !submitting && coverage.kind === 'covered' && selected !== null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit || coverage.kind !== 'covered') return
    const apiProject = projectTabs.find(t => t.key === project)?.apiValue ?? 'SALE'
    setSubmitting(true)
    setSubmitError(null)
    try {
      await createQuoteSession(apiProject, coverage.communeId, 'hero')
      track('quote_started', { projectType: apiProject, propertyType: property })
      const params = new URLSearchParams({ typeBien: property })
      router.push(`/devis/bien?${params.toString()}`)
    } catch (e) {
      setSubmitError((e as Error).message || 'Impossible de démarrer votre devis')
      setSubmitting(false)
    }
  }

  function onProjectChange(key: ProjectType) {
    setProject(key)
    const t = projectTabs.find(x => x.key === key)
    if (t) track('project_selected', { projectType: t.apiValue })
  }

  // Message affiché sous l'autocomplete (couverture ou erreur de soumission)
  let statusMessage: { tone: 'ok' | 'warn' | 'error'; text: string } | null = null
  if (coverage.kind === 'covered') statusMessage = { tone: 'ok', text: coverage.message }
  else if (coverage.kind === 'not_covered') statusMessage = { tone: 'warn', text: coverage.message }
  else if (coverage.kind === 'error') statusMessage = { tone: 'error', text: coverage.message }
  else if (submitError) statusMessage = { tone: 'error', text: submitError }

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--color-border)] bg-[var(--color-paper)]">

      {/* Onglets projet */}
      <div className="flex border-b border-[var(--color-border)]">
        {projectTabs.map(t => (
          <button
            key={t.key}
            type="button"
            onClick={() => onProjectChange(t.key)}
            className="flex-1 py-3 font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.14em] transition-colors border-b-2 -mb-px"
            style={{
              fontSize: '11px',
              fontWeight: project === t.key ? 600 : 500,
              color: project === t.key ? '#1A1A1A' : '#4A4A4A',
              borderBottomColor: project === t.key ? 'var(--color-brand-red)' : 'transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4 flex flex-col gap-3">

        {/* Types de biens avec icônes — grille 3×2 */}
        <div className="grid grid-cols-3 gap-1.5">
          {propertyTypes.map(p => {
            const Icon = p.icon
            const active = property === p.key
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => setProperty(p.key)}
                className="flex flex-col items-center gap-1.5 py-2.5 px-1 font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.11em] border transition-colors"
                style={{
                  fontSize: '9.5px',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#ffffff' : '#4A4A4A',
                  backgroundColor: active ? '#1A1A1A' : 'transparent',
                  borderColor: active ? '#1A1A1A' : 'var(--color-border)',
                }}
                onMouseEnter={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.borderColor = '#1A1A1A'
                    ;(e.currentTarget as HTMLElement).style.color = '#1A1A1A'
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'
                    ;(e.currentTarget as HTMLElement).style.color = '#4A4A4A'
                  }
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {p.label}
              </button>
            )
          })}
        </div>

        {/* Autocomplete ville + CP */}
        <div className="relative">
          <div className="relative">
            {(loading || coverage.kind === 'checking') && (
              <Loader2
                className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin pointer-events-none"
                style={{ color: '#686C72' }}
                aria-hidden
              />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => {
                setQuery(e.target.value)
                setSelected(null)
                setCoverage({ kind: 'idle' })
                setSubmitError(null)
                setOpen(true)
                setActiveIdx(-1)
              }}
              onFocus={() => { if (query.length >= 2) setOpen(true) }}
              onBlur={() => setTimeout(() => setOpen(false), 160)}
              onKeyDown={handleKeyDown}
              placeholder="Ville, code postal…"
              autoComplete="off"
              spellCheck={false}
              aria-label="Ville ou code postal"
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              className={`w-full px-3 py-2.5 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A] ${loading || coverage.kind === 'checking' ? 'pr-8' : 'pr-3'}`}
            />
          </div>

          {/* Dropdown suggestions */}
          {showDropdown && (
            <ul
              role="listbox"
              className="absolute z-[200] top-full left-0 right-0 mt-0.5 border border-[var(--color-border)] bg-[var(--color-paper)] shadow-lg max-h-56 overflow-y-auto"
            >
              {loading && suggestions.length === 0 ? (
                <li className="px-4 py-3 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]" style={{ color: '#686C72' }}>
                  Recherche…
                </li>
              ) : (
                suggestions.map((s, i) => (
                  <li
                    key={`${s.commune.id}-${s.postalCode}`}
                    role="option"
                    aria-selected={i === activeIdx}
                    onMouseDown={() => void selectCommune(s)}
                    className="flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: i === activeIdx ? '#1A1A1A' : 'transparent',
                      color: i === activeIdx ? '#ffffff' : '#1A1A1A',
                    }}
                    onMouseEnter={e => {
                      if (i !== activeIdx) (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-stone)'
                    }}
                    onMouseLeave={e => {
                      if (i !== activeIdx) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                    }}
                  >
                    <span className="font-[family-name:var(--font-space-grotesk)] text-sm">{s.commune.name}</span>
                    <span
                      className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] tabular-nums"
                      style={{ color: i === activeIdx ? 'rgba(255,255,255,0.65)' : '#686C72' }}
                    >
                      {s.postalCode}
                    </span>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {statusMessage && (
          <div
            role="status"
            className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] px-1"
            style={{
              color:
                statusMessage.tone === 'ok'
                  ? '#1A7F3C'
                  : statusMessage.tone === 'warn'
                  ? '#8A6D1A'
                  : '#B23B3B',
            }}
          >
            {statusMessage.text}
            {coverage.kind === 'not_covered' && (
              <>
                {' '}
                <a href="/devis/hors-zone" className="underline" style={{ color: 'inherit' }}>
                  Nous contacter
                </a>
              </>
            )}
          </div>
        )}

        {/* CTA */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 py-3 text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em] transition-colors bg-[var(--color-brand-red)] hover:bg-[var(--color-brand-red-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Démarrage…
            </>
          ) : (
            <>
              Démarrer
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </>
          )}
        </button>

      </div>
    </form>
  )
}
