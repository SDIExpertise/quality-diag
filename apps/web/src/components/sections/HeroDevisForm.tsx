'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, Loader2, Home, Building2, Building, Store, Briefcase, Warehouse } from 'lucide-react'

type ProjectType = 'vente' | 'location' | 'renovation'
type PropertyType = 'appartement' | 'maison' | 'immeuble' | 'commerce' | 'tertiaire' | 'autre'

interface Commune {
  nom: string
  cp: string
}

const projectTabs: { key: ProjectType; label: string }[] = [
  { key: 'vente', label: 'Je vends' },
  { key: 'location', label: 'Je loue' },
  { key: 'renovation', label: 'Je rénove' },
]

const propertyTypes: { key: PropertyType; label: string; icon: React.ElementType }[] = [
  { key: 'appartement', label: 'Appartement', icon: Building2 },
  { key: 'maison', label: 'Maison', icon: Home },
  { key: 'immeuble', label: 'Immeuble', icon: Building },
  { key: 'commerce', label: 'Commerce', icon: Store },
  { key: 'tertiaire', label: 'Bureaux', icon: Briefcase },
  { key: 'autre', label: 'Autre', icon: Warehouse },
]

function useCommunesSearch(query: string) {
  const [suggestions, setSuggestions] = useState<Commune[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const isNumeric = /^\d+/.test(query)
        const url = isNumeric
          ? `https://geo.api.gouv.fr/communes?codePostal=${query}&fields=nom,codesPostaux&limit=8`
          : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(query)}&fields=nom,codesPostaux&limit=8&type=commune-actuelle&boost=population`
        const res = await fetch(url)
        const data: Array<{ nom: string; codesPostaux: string[] }> = await res.json()
        const flat: Commune[] = data
          .flatMap(c => c.codesPostaux.map(cp => ({ nom: c.nom, cp })))
          .slice(0, 8)
        setSuggestions(flat)
      } catch {
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }, 280)
    return () => clearTimeout(timer)
  }, [query])

  return { suggestions, loading }
}

export function HeroDevisForm() {
  const [project, setProject] = useState<ProjectType>('vente')
  const [property, setProperty] = useState<PropertyType>('maison')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Commune | null>(null)
  const [open, setOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const { suggestions, loading } = useCommunesSearch(query)
  const showDropdown = open && (suggestions.length > 0 || (loading && query.length >= 2))

  function selectCommune(c: Commune) {
    setSelected(c)
    setQuery(`${c.nom} (${c.cp})`)
    setOpen(false)
    setActiveIdx(-1)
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
      selectCommune(suggestions[activeIdx])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams({ type: project, typeBien: property })
    if (selected) {
      params.set('cp', selected.cp)
      params.set('ville', selected.nom)
    } else if (query.trim()) {
      params.set('q', query.trim())
    }
    router.push(`/devis?${params.toString()}`)
  }

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--color-border)] bg-[var(--color-paper)]">

      {/* Onglets projet */}
      <div className="flex border-b border-[var(--color-border)]">
        {projectTabs.map(t => (
          <button
            key={t.key}
            type="button"
            onClick={() => setProject(t.key)}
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
            {loading && (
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
              className={`w-full px-3 py-2.5 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A] ${loading ? 'pr-8' : 'pr-3'}`}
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
                suggestions.map((c, i) => (
                  <li
                    key={`${c.nom}-${c.cp}`}
                    role="option"
                    aria-selected={i === activeIdx}
                    onMouseDown={() => selectCommune(c)}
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
                    <span className="font-[family-name:var(--font-space-grotesk)] text-sm">{c.nom}</span>
                    <span
                      className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] tabular-nums"
                      style={{ color: i === activeIdx ? 'rgba(255,255,255,0.65)' : '#686C72' }}
                    >
                      {c.cp}
                    </span>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* CTA */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em] transition-colors bg-[var(--color-brand-red)] hover:bg-[var(--color-brand-red-hover)]"
        >
          Démarrer
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>

      </div>
    </form>
  )
}
