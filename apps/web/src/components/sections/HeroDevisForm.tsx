'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin } from 'lucide-react'

type ProjectType = 'vente' | 'location' | 'travaux'

const projectLabels: Record<ProjectType, string> = {
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
}

export function HeroDevisForm() {
  const [type, setType] = useState<ProjectType>('vente')
  const [cp, setCp] = useState('')
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams({ type })
    if (cp.trim()) params.set('cp', cp.trim())
    router.push(`/devis?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 border border-[var(--color-border)] bg-[var(--color-stone)] p-5 flex flex-col gap-4"
    >
      {/* Project type selector */}
      <div>
        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] block mb-2">
          Votre projet
        </span>
        <div className="flex gap-2">
          {(['vente', 'location', 'travaux'] as ProjectType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 px-3 py-2 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] border transition-colors ${
                type === t
                  ? 'bg-[var(--color-brand-blue)] text-[var(--color-paper)] border-[var(--color-brand-blue)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:border-[var(--color-brand-blue)] hover:text-[var(--color-brand-blue)]'
              }`}
            >
              {projectLabels[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Postal code + submit */}
      <div className="flex gap-2 items-stretch">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-ink-muted)]" aria-hidden />
          <input
            type="text"
            value={cp}
            onChange={(e) => setCp(e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="Code postal"
            inputMode="numeric"
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </div>
        <button
          type="submit"
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand-red)] text-white text-sm font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.1em] hover:bg-[var(--color-brand-red-hover)] transition-colors whitespace-nowrap"
        >
          Commencer mon devis
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </form>
  )
}
