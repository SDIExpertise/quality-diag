import Link from 'next/link'
import { Phone, MapPin, Clock, Mail } from 'lucide-react'
import { QualityDiagLogo } from '@/components/brand/QualityDiagLogo'
import { SDISignature } from '@/components/brand/SDISignature'
import { CookieResetLink } from '@/components/CookieResetLink'
import { MonoMarquee } from '@/components/architectural/MonoMarquee'

const diagnosticsCol = [
  { name: 'DPE', href: '/diagnostics/dpe' },
  { name: 'Audit énergétique', href: '/diagnostics/audit-energetique' },
  { name: 'Amiante', href: '/diagnostics/amiante' },
  { name: 'Plomb (CREP)', href: '/diagnostics/plomb' },
  { name: 'Électricité', href: '/diagnostics/electricite' },
  { name: 'Gaz', href: '/diagnostics/gaz' },
  { name: 'Termites', href: '/diagnostics/termites' },
  { name: 'ERP', href: '/diagnostics/erp' },
]

const interventionsCol = [
  { name: 'Avant vente', href: '/interventions/vente' },
  { name: 'Avant location', href: '/interventions/location' },
  { name: 'Avant travaux', href: '/interventions/travaux' },
  { name: 'Professionnels', href: '/interventions/professionnels' },
  { name: 'Simulateur de devis', href: '/devis' },
]

const cabinetCol = [
  { name: 'Quality’Diag', href: '/le-cabinet' },
  { name: 'Nos engagements', href: '/le-cabinet#engagements' },
  { name: 'SDI Expertise', href: '/le-cabinet#sdi' },
  { name: 'Conseils & actualités', href: '/conseils' },
  { name: 'Contact', href: '/contact' },
]

const legalCol = [
  { name: 'Mentions légales', href: '/mentions-legales' },
  { name: 'Politique de confidentialité', href: '/politique-confidentialite' },
  { name: 'Cookies', href: '/politique-confidentialite#cookies' },
]

const marqueeItems = [
  'DPE', 'AMIANTE', 'PLOMB', 'ÉLECTRICITÉ', 'GAZ', 'CARREZ',
  'TERMITES', 'ERP', 'AUDIT ÉNERGÉTIQUE', 'LOI BOUTIN', 'ASSAINISSEMENT',
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <>
      <MonoMarquee items={marqueeItems} />
      <footer className="bg-[var(--color-brand-blue)] text-[var(--color-paper)]">
        <div className="qd-container pt-20 pb-10">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Brand + coordonnées */}
            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-1">
                <QualityDiagLogo variant="paper" className="text-[32px]" />
                <SDISignature variant="paper" />
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[rgba(243,241,236,0.72)]">
                Cabinet de diagnostic immobilier en Seine-et-Marne. Nous intervenons pour les particuliers,
                les agences, les syndics et les gestionnaires immobiliers.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-[var(--color-brand-red)] mt-0.5 shrink-0" aria-hidden />
                  <span className="text-[rgba(243,241,236,0.82)]">
                    21 bd Robert Thiboust
                    <br />
                    77700 Serris
                  </span>
                </div>
                <a href="tel:0160434829" className="flex items-center gap-3 text-sm hover:text-white">
                  <Phone className="h-4 w-4 text-[var(--color-brand-red)] shrink-0" aria-hidden />
                  <span className="text-[rgba(243,241,236,0.82)]">01 60 43 48 29</span>
                </a>
                <a href="mailto:contact@qualitydiag.fr" className="flex items-center gap-3 text-sm hover:text-white">
                  <Mail className="h-4 w-4 text-[var(--color-brand-red)] shrink-0" aria-hidden />
                  <span className="text-[rgba(243,241,236,0.82)]">contact@qualitydiag.fr</span>
                </a>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-[var(--color-brand-red)] shrink-0" aria-hidden />
                  <span className="text-[rgba(243,241,236,0.82)]">Lun – Ven, 9h – 18h</span>
                </div>
              </div>
            </div>

            <FooterCol number="01" title="EXPERTISES" items={diagnosticsCol} className="lg:col-span-3" />
            <FooterCol number="02" title="INTERVENTIONS" items={interventionsCol} className="lg:col-span-3" />
            <FooterCol number="03" title="CABINET" items={cabinetCol} className="lg:col-span-2" />
          </div>

          <div className="mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[rgba(243,241,236,0.6)]">
              © {year} QUALITY&apos;DIAG — TOUS DROITS RÉSERVÉS
            </p>
            <nav className="flex flex-wrap gap-1">
              {legalCol.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[rgba(243,241,236,0.6)] hover:text-white hover:bg-white/10 transition-colors px-3 py-1.5"
                >
                  {item.name}
                </Link>
              ))}
              <CookieResetLink className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[rgba(243,241,236,0.6)] hover:text-white hover:bg-white/10 transition-colors px-3 py-1.5" />
            </nav>
          </div>
        </div>

        {/* Grand texte marque — façon Heron AI */}
        <div className="overflow-hidden border-t border-white/[0.06] pt-10 pb-2">
          <p
            aria-hidden
            className="select-none font-[family-name:var(--font-space-grotesk)] font-bold leading-[0.85] tracking-[-0.04em] uppercase whitespace-nowrap text-transparent px-6 lg:px-10"
            style={{
              fontSize: 'clamp(5rem, 16vw, 18rem)',
              WebkitTextStroke: '1px rgba(243,241,236,0.15)',
            }}
          >
            Quality&apos;Diag
          </p>
        </div>
      </footer>
    </>
  )
}

function FooterCol({
  number,
  title,
  items,
  className = '',
}: {
  number: string
  title: string
  items: { name: string; href: string }[]
  className?: string
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-3 mb-5">
        <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[var(--color-brand-red)]">
          [{number}]
        </span>
        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-white">
          {title}
        </span>
      </div>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-sm text-[rgba(243,241,236,0.72)] hover:text-white transition-colors"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
