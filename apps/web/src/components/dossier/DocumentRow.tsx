type Props = {
  id: string
  type: string
  title: string
  createdAt?: string | null
  fileSizeBytes?: number | null
  token: string
  isNew?: boolean
}

const TYPE_LABEL: Record<string, string> = {
  REPORT:  'Rapport',
  QUOTE:   'Devis',
  INVOICE: 'Facture',
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function DocumentRow({ id, type, title, createdAt, fileSizeBytes, token, isNew }: Props) {
  return (
    <div
      className="flex items-center gap-4 py-3 border-b last:border-0"
      style={{ borderColor: 'var(--color-border)' }}
    >
      {/* Icon */}
      <div
        className="w-9 h-9 rounded flex-shrink-0 flex items-center justify-center"
        style={{ backgroundColor: 'var(--color-brand-blue-soft)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
            stroke="var(--color-brand-blue)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="var(--color-brand-blue)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Meta */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono uppercase tracking-wide"
            style={{ color: 'var(--color-ink-muted)' }}
          >
            {TYPE_LABEL[type] ?? type}
          </span>
          {isNew && (
            <span
              className="text-xs font-mono px-1.5 py-0.5 rounded"
              style={{ backgroundColor: 'var(--color-brand-red-soft)', color: 'var(--color-brand-red)' }}
            >
              Nouveau
            </span>
          )}
        </div>
        <p className="text-sm font-medium truncate" style={{ color: 'var(--color-ink)' }}>
          {title}
        </p>
        {(createdAt || fileSizeBytes) && (
          <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
            {createdAt ? formatDate(createdAt) : ''}
            {createdAt && fileSizeBytes ? ' · ' : ''}
            {fileSizeBytes ? formatSize(fileSizeBytes) : ''}
          </p>
        )}
      </div>

      {/* Download */}
      <a
        href={`/api/dossier/${token}/documents/${id}`}
        className="flex-shrink-0 flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded transition-colors"
        style={{
          color: 'var(--color-brand-blue)',
          border: '1px solid var(--color-brand-blue)',
        }}
        download
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M12 3v13M7 11l5 5 5-5M3 21h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="hidden sm:inline">Télécharger</span>
      </a>
    </div>
  )
}
