type TimelineStep = {
  step: number
  label: string
  status: 'DONE' | 'CURRENT' | 'PENDING' | 'CANCELLED' | string
  completedAt?: string | null
}

type Props = {
  steps: TimelineStep[]
}

export function DossierTimeline({ steps }: Props) {
  return (
    <>
      {/* Desktop — horizontal */}
      <div className="hidden md:block overflow-x-auto">
        <div className="flex items-start min-w-max gap-0">
          {steps.map((step, i) => {
            const isDone = step.status === 'DONE'
            const isCurrent = step.status === 'CURRENT'
            const isCancelled = step.status === 'CANCELLED'
            const isLast = i === steps.length - 1

            return (
              <div key={step.step} className="flex items-start">
                {/* Step */}
                <div className="flex flex-col items-center w-32">
                  <div
                    className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-mono font-medium transition-colors"
                    style={{
                      backgroundColor: isDone
                        ? 'var(--color-brand-blue)'
                        : isCurrent
                          ? 'var(--color-brand-red)'
                          : isCancelled
                            ? '#D1D5DB'
                            : 'var(--color-white)',
                      borderColor: isDone
                        ? 'var(--color-brand-blue)'
                        : isCurrent
                          ? 'var(--color-brand-red)'
                          : isCancelled
                            ? '#D1D5DB'
                            : 'var(--color-border)',
                      color: isDone || isCurrent ? '#fff' : 'var(--color-ink-muted)',
                    }}
                  >
                    {isDone ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                        <path d="M2 7l3.5 3.5L12 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      step.step
                    )}
                  </div>
                  <p
                    className="mt-2 text-center text-xs leading-tight"
                    style={{
                      color: isDone
                        ? 'var(--color-brand-blue)'
                        : isCurrent
                          ? 'var(--color-brand-red)'
                          : 'var(--color-ink-muted)',
                      fontWeight: isCurrent ? 600 : 400,
                    }}
                  >
                    {step.label}
                  </p>
                </div>

                {/* Connector */}
                {!isLast && (
                  <div className="flex-1 mt-4 mx-1" style={{ minWidth: '2rem' }}>
                    <div
                      className="h-0.5 w-full"
                      style={{
                        backgroundColor: isDone ? 'var(--color-brand-blue)' : 'var(--color-border)',
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile — vertical */}
      <div className="md:hidden space-y-0">
        {steps.map((step, i) => {
          const isDone = step.status === 'DONE'
          const isCurrent = step.status === 'CURRENT'
          const isCancelled = step.status === 'CANCELLED'
          const isLast = i === steps.length - 1

          return (
            <div key={step.step} className="flex gap-3">
              {/* Spine */}
              <div className="flex flex-col items-center">
                <div
                  className="w-7 h-7 rounded-full border-2 flex-shrink-0 flex items-center justify-center text-xs font-mono font-medium"
                  style={{
                    backgroundColor: isDone
                      ? 'var(--color-brand-blue)'
                      : isCurrent
                        ? 'var(--color-brand-red)'
                        : isCancelled
                          ? '#D1D5DB'
                          : 'var(--color-white)',
                    borderColor: isDone
                      ? 'var(--color-brand-blue)'
                      : isCurrent
                        ? 'var(--color-brand-red)'
                        : isCancelled
                          ? '#D1D5DB'
                          : 'var(--color-border)',
                    color: isDone || isCurrent ? '#fff' : 'var(--color-ink-muted)',
                  }}
                >
                  {isDone ? (
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden>
                      <path d="M2 7l3.5 3.5L12 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    step.step
                  )}
                </div>
                {!isLast && (
                  <div
                    className="w-0.5 flex-1 my-1"
                    style={{ backgroundColor: isDone ? 'var(--color-brand-blue)' : 'var(--color-border)', minHeight: '2rem' }}
                  />
                )}
              </div>

              {/* Label */}
              <div className="pb-6">
                <p
                  className="text-sm leading-tight pt-1"
                  style={{
                    color: isDone
                      ? 'var(--color-brand-blue)'
                      : isCurrent
                        ? 'var(--color-brand-red)'
                        : 'var(--color-ink-muted)',
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  {step.label}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
