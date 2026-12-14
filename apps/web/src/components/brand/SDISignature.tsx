type Props = {
  variant?: 'ink' | 'paper'
  className?: string
}

export function SDISignature({ variant = 'ink', className = '' }: Props) {
  const color = variant === 'paper' ? 'rgba(243, 241, 236, 0.75)' : '#78658F'

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] ${className}`}
      style={{ color }}
    >
      <span
        aria-hidden
        className="inline-block h-[1px] w-3"
        style={{ background: 'currentColor', opacity: 0.6 }}
      />
      by SDI Expertise
    </span>
  )
}
