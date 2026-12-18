import Link from 'next/link'

export const metadata = {
  title: "Hors zone d'intervention — Quality'Diag",
  description:
    "Vous souhaitez un diagnostic immobilier hors Île-de-France ? Laissez-nous vos coordonnées, nous étudions votre demande.",
}

export default function HorsZonePage() {
  return (
    <main className="qd-container py-24">
      <nav
        className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] mb-8"
        style={{ color: '#686C72' }}
      >
        <Link href="/" className="hover:underline">Accueil</Link>
        <span className="mx-2">/</span>
        <span>Hors zone</span>
      </nav>

      <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-5xl text-[var(--color-ink)] mb-4">
        Votre commune n'est pas encore couverte
      </h1>
      <p className="text-[var(--color-ink-muted)] max-w-xl mb-10">
        Quality'Diag intervient aujourd'hui en Île-de-France. Laissez-nous votre demande : nous
        évaluons régulièrement notre périmètre d'intervention et reviendrons vers vous si nous
        pouvons vous accompagner.
      </p>

      <section className="border border-[var(--color-border)] bg-[var(--color-paper)] p-6 max-w-xl">
        <h2
          className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] mb-4"
          style={{ color: '#4A4A4A' }}
        >
          Nous contacter
        </h2>
        <p className="text-sm text-[var(--color-ink-muted)] mb-6">
          Le formulaire dédié hors zone sera activé prochainement. En attendant, utilisez notre
          page contact ou appelez-nous directement.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[var(--color-brand-red)] hover:bg-[var(--color-brand-red-hover)] text-white py-3 px-5 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em]"
          >
            Formulaire de contact
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[var(--color-border)] py-3 px-5 font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.16em] text-[var(--color-ink)] hover:bg-[var(--color-stone)]"
          >
            Retour à l'accueil
          </Link>
        </div>
      </section>
    </main>
  )
}
