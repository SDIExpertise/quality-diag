'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X, Phone, ChevronDown } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { BrandLockup } from '@/components/brand/BrandLockup'
import { QualityDiagLogo } from '@/components/brand/QualityDiagLogo'
import { SDISignature } from '@/components/brand/SDISignature'

const diagnosticsLinks = [
  { name: 'DPE', slug: 'dpe', hint: 'Performance énergétique' },
  { name: 'Audit énergétique', slug: 'audit-energetique', hint: 'Scénarios de rénovation' },
  { name: 'Amiante', slug: 'amiante', hint: 'Avant 1er juillet 1997' },
  { name: 'Plomb (CREP)', slug: 'plomb', hint: 'Avant 1949' },
  { name: 'Électricité', slug: 'electricite', hint: 'Installations > 15 ans' },
  { name: 'Gaz', slug: 'gaz', hint: 'Installations > 15 ans' },
  { name: 'Termites', slug: 'termites', hint: 'Zones réglementées' },
  { name: 'ERP', slug: 'erp', hint: 'Risques & pollutions' },
  { name: 'Loi Carrez', slug: 'loi-carrez', hint: 'Mesurage copropriété' },
  { name: 'Loi Boutin', slug: 'loi-boutin', hint: 'Surface habitable' },
  { name: 'Amiante avant travaux', slug: 'amiante-avant-travaux', hint: 'Chantier rénovation' },
  { name: 'Assainissement', slug: 'assainissement', hint: 'Installation autonome' },
]

const interventions = [
  { name: 'Avant vente', href: '/interventions/vente', hint: 'Constitution du DDT' },
  { name: 'Avant location', href: '/interventions/location', hint: 'DDT locatif' },
  { name: 'Avant travaux', href: '/interventions/travaux', hint: 'Amiante & plomb' },
  { name: 'Professionnels', href: '/interventions/professionnels', hint: 'Agences, syndics, gestionnaires' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [openMenu, setOpenMenu] = useState<null | 'diag' | 'interv'>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--color-paper)]/95 backdrop-blur border-b border-[var(--color-border)]'
          : 'bg-[var(--color-paper)] border-b border-transparent'
      }`}
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="qd-container flex items-center justify-between py-4">
        {/* Logo lockup */}
        <Link href="/" className="flex items-center shrink-0" aria-label="Quality'Diag — Accueil">
          <BrandLockup size="md" stacked />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
          <NavButton
            label="Expertises"
            active={openMenu === 'diag'}
            onEnter={() => setOpenMenu('diag')}
          />
          <NavButton
            label="Nos interventions"
            active={openMenu === 'interv'}
            onEnter={() => setOpenMenu('interv')}
          />
          <NavLink href="/le-cabinet">Le cabinet</NavLink>
          <NavLink href="/conseils">Conseils</NavLink>
          <NavLink href="/contact">Contact</NavLink>
        </nav>

        {/* Right cluster */}
        <div className="hidden lg:flex items-center gap-5">
          <a
            href="tel:0160434829"
            className="flex items-center gap-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] transition-colors"
          >
            <Phone className="h-4 w-4" />
            01 60 43 48 29
          </a>
          <Link
            href="/devis"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-brand-red)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-brand-red-hover)]"
          >
            Demander un devis
          </Link>
        </div>

        {/* Mobile trigger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <button
              aria-label="Ouvrir le menu"
              className="p-2 rounded-md text-[var(--color-ink)] hover:bg-[var(--color-stone)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[22rem] p-0 bg-[var(--color-paper)]">
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-[var(--color-border)]">
                <BrandLockup size="md" stacked />
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
                <div>
                  <p className="qd-tech-label mb-3">Expertises</p>
                  <ul className="space-y-1">
                    {diagnosticsLinks.map((d) => (
                      <li key={d.slug}>
                        <Link
                          href={`/diagnostics/${d.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-sm text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
                        >
                          {d.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="qd-tech-label mb-3">Nos interventions</p>
                  <ul className="space-y-1">
                    {interventions.map((i) => (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-sm text-[var(--color-ink)] hover:text-[var(--color-brand-blue)]"
                        >
                          {i.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1 pt-2 border-t border-[var(--color-border)]">
                  <Link href="/le-cabinet" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm">
                    Le cabinet
                  </Link>
                  <Link href="/conseils" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm">
                    Conseils
                  </Link>
                  <Link href="/contact" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm">
                    Contact
                  </Link>
                </div>
              </nav>
              <div className="p-6 border-t border-[var(--color-border)] space-y-3">
                <a
                  href="tel:0160434829"
                  className="flex items-center justify-center gap-2 w-full rounded-md border border-[var(--color-brand-blue)] px-4 py-2.5 text-sm font-medium text-[var(--color-brand-blue)]"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
                <Link
                  href="/devis"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center w-full rounded-md bg-[var(--color-brand-red)] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Demander un devis
                </Link>
                <div className="pt-2 text-center">
                  <SDISignature />
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Mega-menus */}
      {openMenu && (
        <div
          className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--color-paper)] border-y border-[var(--color-border)] shadow-[0_20px_40px_-20px_rgba(36,73,106,0.15)]"
          onMouseEnter={() => setOpenMenu(openMenu)}
        >
          <div className="qd-container py-10">
            {openMenu === 'diag' ? (
              <MegaDiag />
            ) : (
              <MegaInterventions />
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="px-3 py-2 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] transition-colors"
    >
      {children}
    </Link>
  )
}

function NavButton({
  label,
  active,
  onEnter,
}: {
  label: string
  active: boolean
  onEnter: () => void
}) {
  return (
    <button
      onMouseEnter={onEnter}
      onFocus={onEnter}
      className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'text-[var(--color-brand-blue)]' : 'text-[var(--color-ink)]'
      } hover:text-[var(--color-brand-blue)]`}
      aria-expanded={active}
      aria-haspopup="true"
    >
      {label}
      <ChevronDown className={`h-4 w-4 transition-transform ${active ? 'rotate-180' : ''}`} />
    </button>
  )
}

function MegaDiag() {
  return (
    <div className="grid grid-cols-12 gap-8">
      <div className="col-span-3 flex flex-col justify-between">
        <div>
          <p className="qd-tech-label">01 / Expertises</p>
          <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl leading-tight text-[var(--color-brand-blue)]">
            Les diagnostics
            <br />
            immobiliers.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            L'ensemble des diagnostics réglementaires réalisés par Quality'Diag, pour vendre, louer et rénover.
          </p>
        </div>
        <Link
          href="/diagnostics"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
        >
          Voir toutes les expertises →
        </Link>
      </div>
      <div className="col-span-9 grid grid-cols-3 gap-x-6 gap-y-2">
        {diagnosticsLinks.map((d, i) => (
          <Link
            key={d.slug}
            href={`/diagnostics/${d.slug}`}
            className="group flex items-start gap-3 rounded-md px-3 py-3 hover:bg-[var(--color-stone)] transition-colors"
          >
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-red)] mt-1 tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1">
              <span className="block font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-blue)]">
                {d.name}
              </span>
              <span className="block text-xs text-[var(--color-ink-muted)] mt-0.5">{d.hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

function MegaInterventions() {
  return (
    <div className="grid grid-cols-12 gap-8">
      <div className="col-span-3">
        <p className="qd-tech-label">02 / Interventions</p>
        <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl leading-tight text-[var(--color-brand-blue)]">
          À chaque projet,
          <br />
          son diagnostic.
        </h3>
      </div>
      <div className="col-span-9 grid grid-cols-2 gap-4">
        {interventions.map((i, idx) => (
          <Link
            key={i.href}
            href={i.href}
            className="group flex flex-col gap-2 rounded-md border border-[var(--color-border)] p-5 hover:border-[var(--color-brand-blue)] transition-colors"
          >
            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-red)] tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[var(--color-brand-blue)]">
              {i.name}
            </span>
            <span className="text-sm text-[var(--color-ink-muted)]">{i.hint}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
