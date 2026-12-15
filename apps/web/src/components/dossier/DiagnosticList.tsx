type DiagnosticItem = {
  id: string
  name: string
  status: string
  reportAvailable: boolean
  reportId?: string | null
}

type Props = {
  diagnostics: DiagnosticItem[]
  token: string
}

export function DiagnosticList({ diagnostics, token }: Props) {
  if (diagnostics.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
        Aucun diagnostic enregistré.
      </p>
    )
  }

  return (
    <ul className="space-y-2">
      {diagnostics.map((d) => (
        <li key={d.id} className="flex items-center gap-3">
          {d.reportAvailable ? (
            <span
              className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-brand-blue)' }}
              aria-label="Rapport disponible"
            >
              <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M2 7l3.5 3.5L12 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          ) : (
            <span
              className="w-5 h-5 rounded-full border-2 flex-shrink-0"
              style={{ borderColor: 'var(--color-border)' }}
              aria-label="En attente"
            />
          )}
          <span
            className="text-sm"
            style={{ color: d.reportAvailable ? 'var(--color-ink)' : 'var(--color-ink-muted)' }}
          >
            {d.name}
          </span>
          {d.reportAvailable && d.reportId && (
            <a
              href={`/api/dossier/${token}/documents/${d.reportId}`}
              className="ml-auto text-xs font-mono underline underline-offset-2"
              style={{ color: 'var(--color-brand-blue)' }}
            >
              Télécharger
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
