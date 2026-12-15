type Props = {
  scheduledAt: string
  durationMinutes?: number | null
  addressLine1?: string | null
  city?: string | null
  diagnosticianFirstName?: string | null
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

function formatTime(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function AppointmentCard({
  scheduledAt,
  durationMinutes,
  addressLine1,
  city,
  diagnosticianFirstName,
}: Props) {
  const endTime = durationMinutes
    ? new Date(new Date(scheduledAt).getTime() + durationMinutes * 60000).toISOString()
    : null

  return (
    <div
      className="rounded-lg p-4 space-y-3"
      style={{ backgroundColor: 'var(--color-brand-blue-soft)', border: '1px solid var(--color-border)' }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-8 h-8 rounded flex-shrink-0 flex items-center justify-center mt-0.5"
          style={{ backgroundColor: 'var(--color-brand-blue)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="white" strokeWidth="2" />
            <path d="M3 9h18M8 2v4M16 2v4" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold capitalize" style={{ color: 'var(--color-brand-blue)' }}>
            {formatDate(scheduledAt)}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            {formatTime(scheduledAt)}{endTime ? ` — ${formatTime(endTime)}` : ''}
          </p>
        </div>
      </div>

      {(addressLine1 || city) && (
        <div className="flex items-start gap-3">
          <div className="w-8 flex-shrink-0 flex justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden style={{ color: 'var(--color-ink-muted)', marginTop: '2px' }}>
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
          <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            {[addressLine1, city].filter(Boolean).join(', ')}
          </p>
        </div>
      )}

      {diagnosticianFirstName && (
        <div className="flex items-center gap-3 pt-1 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="w-8 flex-shrink-0 flex justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden style={{ color: 'var(--color-ink-muted)' }}>
              <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-xs font-mono" style={{ color: 'var(--color-ink-muted)' }}>
            Technicien : {diagnosticianFirstName}
          </p>
        </div>
      )}
    </div>
  )
}
