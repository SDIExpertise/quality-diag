type Props = {
  number?: string
  label: string
  value?: string
  accent?: 'red' | 'purple' | 'blue'
  className?: string
}

const accentMap = {
  red: '#C65358',
  purple: '#78658F',
  blue: '#24496A',
}

export function TechnicalAnnotation({
  number,
  label,
  value,
  accent = 'red',
  className = '',
}: Props) {
  const color = accentMap[accent]

  return (
    <div
      className={`inline-flex flex-col gap-1 border-l-2 pl-3 ${className}`}
      style={{ borderColor: color }}
    >
      {number && (
        <span
          className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em]"
          style={{ color }}
        >
          {number}
        </span>
      )}
      <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
        {label}
      </span>
      {value && (
        <span className="font-[family-name:var(--font-plex-mono)] text-xs text-[var(--color-ink-muted)]">
          {value}
        </span>
      )}
    </div>
  )
}
