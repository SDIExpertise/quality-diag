type Props = {
  number?: string
  children: React.ReactNode
  variant?: 'ink' | 'paper'
  className?: string
}

export function SectionLabel({ number, children, variant = 'ink', className = '' }: Props) {
  const color = variant === 'paper' ? 'rgba(243, 241, 236, 0.75)' : '#686C72'

  return (
    <span
      className={`inline-flex items-center gap-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] ${className}`}
      style={{ color }}
    >
      <span aria-hidden className="inline-block h-[1px] w-8" style={{ background: 'currentColor', opacity: 0.6 }} />
      {number && <span className="tabular-nums" style={{ color: '#C65358' }}>{number}</span>}
      <span>{children}</span>
    </span>
  )
}
