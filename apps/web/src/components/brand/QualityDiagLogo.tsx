type Props = {
  variant?: 'ink' | 'paper'
  className?: string
}

export function QualityDiagLogo({ variant = 'ink', className = '' }: Props) {
  const ink = variant === 'paper' ? '#F3F1EC' : '#24496A'
  const accent = '#C65358'

  return (
    <span
      className={`inline-flex items-baseline font-[family-name:var(--font-space-grotesk)] font-bold tracking-tight ${className}`}
      style={{ color: ink, fontSize: 'inherit', letterSpacing: '-0.025em' }}
      aria-label="Quality'Diag"
    >
      Quality<span style={{ color: accent }}>’</span>Diag
    </span>
  )
}
