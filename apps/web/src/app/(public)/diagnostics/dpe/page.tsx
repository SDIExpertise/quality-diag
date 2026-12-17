import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight, ArrowRight, ArrowUpRight, Phone } from 'lucide-react'
import { diagnostics } from '@/data/diagnostics'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { BuildingIllustration } from '@/components/architectural/BuildingIllustration'
import { PartnersStrip } from '@/components/architectural/PartnersStrip'
import { DiagnosticFaq } from '@/components/DiagnosticFaq'
import { DpePriceEstimator } from '@/components/diagnostic-dpe/DpePriceEstimator'
import { DpeSocialProofToast } from '@/components/diagnostic-dpe/DpeSocialProofToast'
import { JsonLd, breadcrumb, faqPage } from '@/lib/jsonld'

export const metadata: Metadata = {
  title: 'DPE Seine-et-Marne — Diagnostic de Performance Énergétique',
  description:
    'Diagnostic de Performance Énergétique (DPE) en Seine-et-Marne par des diagnostiqueurs certifiés COFRAC. Devis immédiat, intervention sous 48 h, rapport opposable.',
  alternates: { canonical: '/diagnostics/dpe' },
}

const BANDEAU_ITEMS = [
  { value: '24–48H', label: 'Délai rapport' },
  { value: '296', label: 'Communes du 77' },
  { value: 'COFRAC', label: 'Certifié' },
  { value: '5 M€', label: 'RC Pro' },
]

const DPE_STEPS = [
  {
    num: '01',
    title: 'Devis immédiat en ligne',
    desc: 'Obtenez votre tarif exact en 30 secondes — nous qualifions votre bien sans vous déplacer.',
  },
  {
    num: '02',
    title: 'Intervention sur site',
    desc: 'Un diagnostiqueur certifié intervient selon vos disponibilités, généralement sous 48 h.',
  },
  {
    num: '03',
    title: 'Dossier DDT transmis',
    desc: 'Votre rapport opposable est livré dans votre espace personnel, prêt pour le notaire.',
  },
]

const DPE_SCALE = [
  { letter: 'A', width: '38%', color: '#2E7D32', label: 'Très économe' },
  { letter: 'B', width: '48%', color: '#558B2F', label: '' },
  { letter: 'C', width: '58%', color: '#9E9D24', label: '' },
  { letter: 'D', width: '68%', color: '#F9A825', label: '' },
  { letter: 'E', width: '78%', color: '#EF6C00', label: '' },
  { letter: 'F', width: '88%', color: '#D84315', label: '' },
  { letter: 'G', width: '98%', color: '#B71C1C', label: 'Passoire énergétique' },
]

const REASSURANCE_POINTS = [
  'Certifié COFRAC — accréditation officielle',
  'Rapport opposable remis sous 48 h',
  'Prix ferme annoncé avant toute intervention',
  'Couvert à 5 M€ en responsabilité civile professionnelle',
]

const RELATED_SLUGS = ['audit-energetique', 'amiante', 'gaz', 'electricite']

const categoryLabels: Record<string, string> = {
  vente: 'Vente',
  location: 'Location',
  travaux: 'Travaux',
  energie: 'Performance énergétique',
  technique: 'Technique',
}

export default function DpePage() {
  const diag = diagnostics.find((d) => d.slug === 'dpe')!
  const related = RELATED_SLUGS.map((s) => diagnostics.find((d) => d.slug === s)!).filter(Boolean)

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Expertises', url: '/diagnostics' },
          { name: 'DPE', url: '/diagnostics/dpe' },
        ])}
      />
      <JsonLd data={faqPage(diag.faqs)} />

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden qd-bg-paper">
        <div className="qd-blueprint-grid absolute inset-0 opacity-50 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-20 lg:pt-12 lg:pb-24">
          {/* Breadcrumbs */}
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">Accueil</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/diagnostics" className="hover:text-[var(--color-brand-blue)]">Expertises</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)]">DPE</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 mt-10 lg:mt-14 items-center">
            {/* Copy */}
            <div className="lg:col-span-7">
              <SectionLabel number="DPE">Performance énergétique</SectionLabel>
              <h1 className="qd-editorial-title mt-8">
                Diagnostic de<br />
                Performance<br />
                <em>Énergétique.</em>
              </h1>
              <p className="qd-editorial-lead mt-8">
                Certifié COFRAC, rapport opposable sous 48 h, prix ferme
                annoncé avant toute intervention.
              </p>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  href="/devis?diag=dpe"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Demander un devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:0160434829"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
              </div>
            </div>

            {/* Visual */}
            <div className="lg:col-span-5">
              <div className="group relative" style={{ aspectRatio: '4/3' }}>
                <div className="relative w-full h-full overflow-hidden border border-[var(--color-border)] group-hover:border-[var(--color-brand-blue)] transition-colors duration-300 flex items-center justify-center bg-[var(--color-stone)]">
                  <BuildingIllustration className="w-4/5 h-auto" />
                  {(['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'] as const).map((pos) => (
                    <span
                      key={pos}
                      aria-hidden
                      className={`absolute ${pos} flex items-center justify-center w-5 h-5 font-[family-name:var(--font-plex-mono)] text-white text-sm font-extralight leading-none select-none opacity-30 group-hover:opacity-100 transition-opacity duration-200`}
                    >
                      +
                    </span>
                  ))}
                  <span
                    aria-hidden
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[var(--color-brand-red)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Bandeau chiffres ─── */}
      <div className="bg-[var(--color-brand-blue)]">
        <div className="qd-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1A1A1A]">
            {BANDEAU_ITEMS.map((item) => (
              <div
                key={item.value}
                className="bg-[var(--color-brand-blue)] px-6 py-5 flex flex-col gap-1.5"
              >
                <span className="font-[family-name:var(--font-plex-mono)] text-2xl font-bold text-[var(--color-paper)] tabular-nums tracking-tight">
                  {item.value}
                </span>
                <span className="inline-block h-px w-8 bg-[rgba(243,241,236,0.25)]" aria-hidden />
                <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[rgba(243,241,236,0.60)]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Parcours 3 étapes ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <SectionLabel number="02">Déroulement</SectionLabel>
          <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Trois étapes, zéro prise de tête.
          </h2>

          <div className="mt-12 border border-[#1A1A1A]">
            <div className="grid lg:grid-cols-3 gap-px bg-[#1A1A1A]">
              {DPE_STEPS.map((step) => (
                <div key={step.num} className="bg-[var(--color-paper)] p-8">
                  <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-brand-red)]">
                    {step.num}
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pédagogie + Échelle DPE ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-14">
            {/* Gauche — présentation */}
            <div className="lg:col-span-7 space-y-10">
              <div>
                <SectionLabel number="01">Présentation</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  À quoi sert ce diagnostic ?
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-[var(--color-ink)]">
                  {diag.fullDescription}
                </p>
              </div>

              {/* Situations */}
              <div>
                <SectionLabel number="03">Situations</SectionLabel>
                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[var(--color-brand-blue)] leading-tight">
                  Dans quels cas est-il nécessaire ?
                </h2>
                <ul className="mt-6 border-t border-[var(--color-border)]">
                  {diag.useCases.map((uc, i) => (
                    <li key={uc} className="grid grid-cols-12 gap-4 py-4 border-b border-[var(--color-border)]">
                      <span className="col-span-1 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums pt-0.5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="col-span-11 text-[15px] leading-relaxed text-[var(--color-ink)]">
                        {uc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Note réglementaire */}
              <div className="border border-[var(--color-sdi-purple)]/40 bg-[var(--color-sdi-purple-soft)] rounded-md p-8">
                <SectionLabel number="04">Note réglementaire</SectionLabel>
                <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-ink)] max-w-2xl">
                  Les obligations liées au DPE évoluent régulièrement. Les informations publiées
                  sur cette page sont vérifiées par un diagnostiqueur certifié et révisées
                  périodiquement. En cas de doute sur votre situation, nous vous recommandons
                  de nous contacter pour une analyse personnalisée.
                </p>
              </div>
            </div>

            {/* Droite — Échelle DPE + sidebar */}
            <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28 self-start">
              {/* Échelle A→G */}
              <div>
                <SectionLabel number="E">Échelle de performance</SectionLabel>
                <div className="mt-5 border border-[#1A1A1A] flex flex-col gap-px bg-[#1A1A1A] overflow-hidden">
                  {DPE_SCALE.map((row) => (
                    <div key={row.letter} className="flex items-stretch bg-[var(--color-paper)]">
                      {/* Letter badge */}
                      <span
                        className="w-10 flex items-center justify-center shrink-0 font-[family-name:var(--font-plex-mono)] text-sm font-bold text-white border-r border-[#1A1A1A] self-stretch"
                        style={{ backgroundColor: row.color }}
                      >
                        {row.letter}
                      </span>
                      {/* Bar */}
                      <span
                        className="h-10 border-r border-[#1A1A1A]"
                        style={{ width: row.width, backgroundColor: row.color, opacity: 0.75 }}
                      />
                      {/* Label */}
                      {row.label && (
                        <span className="ml-3 self-center font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                          {row.label}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Repères */}
              <div className="border border-[var(--color-border)] bg-[var(--color-paper)] p-6">
                <SectionLabel number="A">Repères</SectionLabel>
                <dl className="mt-5 space-y-5">
                  <div>
                    <dt className="qd-tech-label">Durée</dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink)]">{diag.duration}</dd>
                  </div>
                  <div>
                    <dt className="qd-tech-label">Validité</dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink)]">{diag.validity}</dd>
                  </div>
                  <div>
                    <dt className="qd-tech-label">Documents utiles</dt>
                    <ul className="mt-2 space-y-2">
                      {diag.requiredDocuments.map((doc, i) => (
                        <li key={doc} className="flex items-start gap-2 text-sm">
                          <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums pt-0.5 shrink-0">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="text-[var(--color-ink)]">{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </dl>
              </div>

              {/* CTA sidebar */}
              <div className="rounded-md bg-[var(--color-brand-blue)] text-[var(--color-paper)] p-6">
                <SectionLabel number="C" variant="paper">Devis</SectionLabel>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-white">
                  Un DPE à prévoir ?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[rgba(243,241,236,0.78)]">
                  Décrivez votre bien — nous vous recontactons rapidement avec une proposition adaptée.
                </p>
                <Link
                  href="/devis?diag=dpe"
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-md bg-[var(--color-brand-red)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Demander un devis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:0160434829"
                  className="mt-3 inline-flex items-center justify-center gap-2 w-full rounded-md border border-[rgba(243,241,236,0.3)] px-4 py-3 text-sm font-medium text-[var(--color-paper)] hover:border-[var(--color-paper)]"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Simulateur de prix ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <SectionLabel number="04">Simulateur</SectionLabel>
          <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Votre prix DPE, calculé en direct.
          </h2>
          <p className="mt-4 qd-editorial-lead max-w-xl">
            Indiquez la surface de votre bien — le tarif s'ajuste en direct.
          </p>
          <div className="mt-10 max-w-2xl">
            <DpePriceEstimator />
          </div>
        </div>
      </section>

      {/* ─── Références (PartnersStrip) ─── */}
      <div>
        <div className="qd-container pt-14 pb-0">
          <SectionLabel number="05">Références</SectionLabel>
          <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Utilisé par les professionnels de l'immobilier.
          </h2>
        </div>
        <PartnersStrip />
      </div>

      {/* ─── CTA conversion 2 colonnes ─── */}
      <section className="border-t border-[#1A1A1A]">
        <div className="qd-container">
          <div className="grid lg:grid-cols-12 gap-px bg-[#1A1A1A]">
            {/* Gauche — réassurance */}
            <div className="lg:col-span-5 bg-[var(--color-brand-blue)] p-10 lg:p-14 flex flex-col gap-8">
              <SectionLabel number="06" variant="paper">Votre devis</SectionLabel>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-white leading-tight">
                Un DPE à prévoir en<br />Seine-et-Marne&nbsp;?
              </h2>
              <ul className="space-y-4">
                {REASSURANCE_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 mt-2 shrink-0 bg-[var(--color-brand-red)]" aria-hidden />
                    <span className="text-sm leading-relaxed text-[rgba(243,241,236,0.80)]">{p}</span>
                  </li>
                ))}
              </ul>
              <a
                href="tel:0160434829"
                className="mt-auto inline-flex items-center gap-3 text-white/80 hover:text-white transition-colors"
              >
                <Phone className="h-5 w-5" />
                <span className="font-[family-name:var(--font-plex-mono)] text-xl font-medium tracking-tight tabular-nums">
                  01 60 43 48 29
                </span>
              </a>
            </div>

            {/* Droite — CTA */}
            <div className="lg:col-span-7 bg-[var(--color-paper)] p-10 lg:p-14 flex flex-col items-start justify-center gap-6">
              <p className="text-[17px] leading-relaxed text-[var(--color-ink)] max-w-prose">
                Devis immédiat en 30 secondes. Tarif ferme, sans surprise,
                rapport livré sous 48&nbsp;h directement dans votre espace.
              </p>
              <Link
                href="/devis?diag=dpe"
                className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-8 py-4 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
              >
                RECEVOIR MON DEVIS
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Réponse sous 2&nbsp;h · Certifié COFRAC · 5&nbsp;M€ RC Pro
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20 lg:py-24">
          <SectionLabel number="07">Questions fréquentes</SectionLabel>
          <h2 className="mt-5 mb-8 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            Les réponses aux questions courantes.
          </h2>
          <DiagnosticFaq faqs={diag.faqs} />
        </div>
      </section>

      {/* ─── Diagnostics associés ─── */}
      <section className="qd-bg-paper border-t border-[var(--color-border)]">
        <div className="qd-container py-20">
          <SectionLabel number="08">Diagnostics associés</SectionLabel>
          <h2 className="mt-5 mb-10 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight">
            D'autres expertises susceptibles de concerner votre bien.
          </h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/diagnostics/${r.slug}`}
                  className="group block rounded-md border border-[var(--color-border)] p-5 h-full hover:border-[var(--color-brand-blue)] transition-colors"
                >
                  <span className="qd-tech-label text-[var(--color-brand-red)]">
                    {categoryLabels[r.category]}
                  </span>
                  <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
                    {r.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)] line-clamp-2">
                    {r.shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-2 transition-all">
                    Voir le diagnostic
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Toast social proof */}
      <DpeSocialProofToast />
    </div>
  )
}
