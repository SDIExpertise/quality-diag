import Link from 'next/link'
import { Phone, MapPin, Clock } from 'lucide-react'

const diagnosticsCol = [
  { name: 'DPE', href: '/diagnostics/dpe' },
  { name: 'Amiante', href: '/diagnostics/amiante' },
  { name: 'Plomb (CREP)', href: '/diagnostics/plomb' },
  { name: 'Termites', href: '/diagnostics/termites' },
  { name: 'Gaz', href: '/diagnostics/gaz' },
  { name: 'Électricité', href: '/diagnostics/electricite' },
  { name: 'Loi Carrez', href: '/diagnostics/loi-carrez' },
  { name: 'Audit énergétique', href: '/diagnostics/audit-energetique' },
]

const servicesCol = [
  { name: 'Diagnostic vente', href: '/diagnostics?cat=vente' },
  { name: 'Diagnostic location', href: '/diagnostics?cat=location' },
  { name: 'Diagnostic travaux', href: '/diagnostics?cat=travaux' },
  { name: 'Simulateur de devis', href: '/devis' },
  { name: 'Tous les diagnostics', href: '/diagnostics' },
]

const entrepriseCol = [
  { name: 'Qui sommes-nous', href: '#qui-sommes-nous' },
  { name: 'Nos zones d\'intervention', href: '/#zones' },
  { name: 'Témoignages', href: '/#temoignages' },
  { name: 'Contact', href: '/contact' },
]

const legalCol = [
  { name: 'Mentions légales', href: '/mentions-legales' },
  { name: 'Politique de confidentialité', href: '/politique-confidentialite' },
  { name: 'Cookies', href: '/politique-confidentialite#cookies' },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer style={{ backgroundColor: '#10243A' }} className="text-white">
      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-4">
              <span
                className="text-2xl font-bold"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Quality<span style={{ color: '#21B8A8' }}>&apos;</span>Diag
              </span>
            </Link>
            <p className="text-sm text-blue-200 leading-relaxed max-w-xs mb-6">
              Votre expert en diagnostic immobilier en Seine-et-Marne. Certifié et assuré, nous vous accompagnons pour vos projets de vente, location et travaux.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#21B8A8] mt-0.5 shrink-0" />
                <span className="text-sm text-blue-200">
                  21 bd Robert Thiboust<br />
                  77700 Serris
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#21B8A8] shrink-0" />
                <a
                  href="tel:0160434829"
                  className="text-sm text-blue-200 hover:text-white transition-colors"
                >
                  01 60 43 48 29
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[#21B8A8] shrink-0" />
                <span className="text-sm text-blue-200">Lun – Ven, 9h – 18h</span>
              </div>
            </div>
          </div>

          {/* Diagnostics */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-wider text-white mb-4"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Diagnostics
            </h3>
            <ul className="space-y-2">
              {diagnosticsCol.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-blue-200 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-wider text-white mb-4"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Services
            </h3>
            <ul className="space-y-2">
              {servicesCol.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-blue-200 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Entreprise */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-wider text-white mb-4"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Entreprise
            </h3>
            <ul className="space-y-2">
              {entrepriseCol.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-blue-200 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="border-t"
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-blue-300">
            © {year} Quality&apos;Diag — Tous droits réservés
          </p>
          <nav className="flex flex-wrap justify-center gap-5">
            {legalCol.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs text-blue-300 hover:text-white transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
