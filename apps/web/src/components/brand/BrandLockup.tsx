import { QualityDiagLogo } from './QualityDiagLogo'

type Props = {
  variant?: 'ink' | 'paper'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  stacked?: boolean
  className?: string
}

const sizeMap = {
  sm: 'text-[18px]',
  md: 'text-[22px]',
  lg: 'text-[28px]',
  xl: 'text-[42px]',
}

export function BrandLockup({
  variant = 'ink',
  size = 'md',
  className = '',
}: Props) {
  return (
    <QualityDiagLogo variant={variant} className={`${sizeMap[size]} ${className}`} />
  )
}
