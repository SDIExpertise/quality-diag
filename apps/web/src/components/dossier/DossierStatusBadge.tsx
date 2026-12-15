type Props = {
  status: string
  className?: string
}

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  TO_PLAN:        { label: 'En attente',       bg: '#FEF3C7', text: '#92400E' },
  PLANNED:        { label: 'En attente',       bg: '#FEF3C7', text: '#92400E' },
  CONFIRMED:      { label: 'En cours',         bg: '#DBEAFE', text: '#1E40AF' },
  IN_PROGRESS:    { label: 'En cours',         bg: '#DBEAFE', text: '#1E40AF' },
  DONE:           { label: 'Rapport en cours', bg: '#EDE9FE', text: '#5B21B6' },
  REPORT_PENDING: { label: 'Rapport en cours', bg: '#EDE9FE', text: '#5B21B6' },
  COMPLETED:      { label: 'Terminé',          bg: '#DCFCE7', text: '#14532D' },
  CANCELLED:      { label: 'Annulé',           bg: '#FEE2E2', text: '#7F1D1D' },
}

export function DossierStatusBadge({ status, className = '' }: Props) {
  const config = STATUS_MAP[status] ?? { label: status, bg: '#F3F1EC', text: '#292D32' }
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium font-mono uppercase tracking-wide ${className}`}
      style={{ backgroundColor: config.bg, color: config.text }}
    >
      {config.label}
    </span>
  )
}
