import { QualityDiagLogo } from './QualityDiagLogo'
import { SDISignature } from './SDISignature'

type Props = {
  variant?: 'ink' | 'paper'
  size?: 'sm' | 'md' | 'lg'
  stacked?: boolean
  className?: string
}

const sizeMap = {
  sm: 'text-[18px]',
  md: 'text-[22px]',
  lg: 'text-[28px]',
}

export function BrandLockup({
  variant = 'ink',
  size = 'md',
  stacked = true,
  className = '',
}: Props) {
  return (
    <span
      className={`inline-flex ${stacked ? 'flex-col items-start gap-[2px]' : 'items-baseline gap-2'} leading-none ${className}`}
    >
      <QualityDiagLogo variant={variant} className={sizeMap[size]} />
      <SDISignature variant={variant} />
    </span>
  )
}
