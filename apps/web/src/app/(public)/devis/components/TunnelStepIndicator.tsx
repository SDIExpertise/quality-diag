'use client'

import { Check } from 'lucide-react'

const STEPS = [
  { num: '01', title: 'Votre projet', hint: 'Projet et bien immobilier' },
  { num: '02', title: 'Vos diagnostics', hint: 'Sélection et tarification' },
  { num: '03', title: 'Réservation', hint: 'Créneau et confirmation' },
] as const

export function TunnelStepIndicator({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Étapes du tunnel" className="mb-10">
      <ol className="flex items-center justify-between gap-0">
        {STEPS.map((s, i) => {
          const stepNum = (i + 1) as 1 | 2 | 3
          const done = stepNum < currentStep
          const active = stepNum === currentStep

          return (
            <li key={s.num} className="flex flex-1 items-center">
              {/* Connector line */}
              {i > 0 && (
                <div
                  className={`flex-1 h-[2px] transition-colors ${
                    done ? 'bg-[var(--color-brand-red)]' : 'bg-[var(--color-border)]'
                  }`}
                />
              )}

              {/* Step indicator */}
              <div className="flex flex-col items-center gap-1.5 shrink-0 px-3">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 font-[family-name:var(--font-plex-mono)] text-[11px] tabular-nums transition-colors ${
                    done
                      ? 'border-[var(--color-brand-red)] bg-[var(--color-brand-red)] text-white'
                      : active
                      ? 'border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink-muted)]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : s.num}
                </span>
                <div className="text-center hidden sm:block">
                  <p
                    className={`font-[family-name:var(--font-space-grotesk)] text-sm font-medium ${
                      active ? 'text-[var(--color-brand-blue)]' : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {s.title}
                  </p>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">{s.hint}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
