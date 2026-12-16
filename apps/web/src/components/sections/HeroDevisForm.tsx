'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin } from 'lucide-react'

type ProjectType = 'vente' | 'location' | 'travaux'

const projectLabels: Record<ProjectType, string> = {
  vente: 'Vendre',
  location: 'Louer',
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
    <form onSubmit={handleSubmit} className="border border-[var(--color-border)]">
      {/* Label */}
      <div className="px-5 pt-4 pb-3 border-b border-[var(--color-border)]">
        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink)] font-medium">
          Quel est votre projet&nbsp;?
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* Project type tabs */}
        <div className="flex gap-2">
          {(['vente', 'location', 'travaux'] as ProjectType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 px-3 py-2 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] border transition-colors ${
                type === t
                  ? 'text-[var(--color-brand-red)] border-[var(--color-brand-red)] bg-[var(--color-paper)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-muted)] bg-[var(--color-paper)] hover:border-[var(--color-brand-blue)] hover:text-[var(--color-brand-blue)]'
              }`}
            >
              {type === t ? `[ ${projectLabels[t]} ]` : projectLabels[t]}
            </button>
          ))}
        </div>

        {/* Postal code */}
        <div>
          <span className="font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] block mb-2">
            Votre code postal&nbsp;:
          </span>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-ink-muted)]" aria-hidden />
            <input
              type="text"
              value={cp}
              onChange={(e) => setCp(e.target.value.replace(/\D/g, '').slice(0, 5))}
              placeholder="77 000"
              inputMode="numeric"
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:border-[var(--color-brand-blue)] font-[family-name:var(--font-plex-mono)] tracking-[0.08em]"
            />
          </div>
        </div>

        {/* CTA */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--color-ink)] text-[var(--color-paper)] font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em] hover:bg-[var(--color-brand-blue)] transition-colors"
        >
          Calculer mon devis
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </button>

        {/* Note */}
        <p className="text-center font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
          Simulation gratuite et sans engagement
        </p>
      </div>
    </form>
  )
}
