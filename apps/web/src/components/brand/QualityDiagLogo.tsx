import Image from 'next/image'

type Props = {
  variant?: 'ink' | 'paper'
  className?: string
}

export function QualityDiagLogo({ variant = 'ink', className = '' }: Props) {
  // Logo Quality'Diag (cube 3D bleu + wordmark). Ratio natif ~1.78:1 (2720×1530).
  return (
    <span
      className={`inline-block relative ${className}`}
      style={{ height: '1em', width: 'calc(1em * (2720 / 1530))' }}
      aria-label="Quality'Diag"
    >
      <Image
        src="/brand-qualitydiag-logo.png"
        alt="Logo Quality'Diag — Cabinet de diagnostic immobilier"
        fill
        priority
        sizes="200px"
        className="object-contain"
        style={variant === 'paper' ? { filter: 'brightness(10)' } : undefined}
      />
    </span>
  )
}
