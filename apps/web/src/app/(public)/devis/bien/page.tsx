import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

const API_BASE = process.env.INTERNAL_API_URL ?? 'http://localhost:8080'
const COOKIE_NAME = 'qd_quote_token'

interface QuoteSession {
  id: string
  projectType: string
  status: string
  currentStep: string
  location: {
    communeId: string
    communeName: string
    departmentCode: string
    postalCode: string
  } | null
  createdAt: string
  expiresAt: string
}

const PROJECT_LABELS: Record<string, string> = {
  SALE: 'Vente',
  RENT: 'Location',
  RENOVATION: 'Travaux / rénovation',
  PURCHASE: 'Achat',
  OTHER: 'Autre projet',
}

async function fetchCurrent(token: string): Promise<QuoteSession | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/quote-sessions/current`, {
      headers: { Cookie: `${COOKIE_NAME}=${token}`, Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) return null
    return (await res.json()) as QuoteSession
  } catch {
    return null
  }
}

export default async function DevisBienPage({
  searchParams,
}: {
  searchParams: Promise<{ typeBien?: string }>
}) {
  const sp = await searchParams
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) redirect('/')

  const session = await fetchCurrent(token)
  if (!session) redirect('/')

  return (
    <main className="qd-container py-24">
      <nav className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] mb-8" style={{ color: '#686C72' }}>
        <Link href="/" className="hover:underline">Accueil</Link>
        <span className="mx-2">/</span>
        <span>Votre devis</span>
      </nav>

      <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-5xl text-[var(--color-ink)] mb-4">
        Votre parcours de devis a bien démarré
      </h1>
      <p className="text-[var(--color-ink-muted)] max-w-xl mb-10">
        Nous avons enregistré votre projet. La suite du questionnaire (type de bien, surface, diagnostics,
        estimation tarifaire, créneau d'intervention) sera disponible prochainement.
      </p>

      <section className="border border-[var(--color-border)] bg-[var(--color-paper)] p-6 max-w-xl">
        <h2 className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] mb-4" style={{ color: '#4A4A4A' }}>
          Résumé de votre demande
        </h2>
        <dl className="grid grid-cols-[auto,1fr] gap-x-6 gap-y-3 text-sm">
          <dt className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]" style={{ color: '#686C72' }}>Projet</dt>
          <dd className="text-[var(--color-ink)]">{PROJECT_LABELS[session.projectType] ?? session.projectType}</dd>

          {sp.typeBien && (
            <>
              <dt className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]" style={{ color: '#686C72' }}>Type de bien</dt>
              <dd className="text-[var(--color-ink)] capitalize">{sp.typeBien}</dd>
            </>
          )}

          {session.location && (
            <>
              <dt className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]" style={{ color: '#686C72' }}>Localisation</dt>
              <dd className="text-[var(--color-ink)]">
                {session.location.communeName} ({session.location.postalCode}) — {session.location.departmentCode}
              </dd>
            </>
          )}

          <dt className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em]" style={{ color: '#686C72' }}>Référence</dt>
          <dd className="font-[family-name:var(--font-plex-mono)] text-xs" style={{ color: '#4A4A4A' }}>{session.id.slice(0, 8).toUpperCase()}</dd>
        </dl>
      </section>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 bg-[var(--color-brand-red)] hover:bg-[var(--color-brand-red-hover)] text-white py-3 px-5 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em]"
        >
          Nous contacter pour finaliser
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 border border-[var(--color-border)] py-3 px-5 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em] text-[var(--color-ink)] hover:bg-[var(--color-stone)]"
        >
          Retour à l'accueil
        </Link>
      </div>
    </main>
  )
}
