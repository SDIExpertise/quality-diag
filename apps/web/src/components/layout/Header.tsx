'use client'

import { useState, useEffect, useMemo, type CSSProperties } from 'react'
import Link from 'next/link'
import { Menu, X, Phone } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { BrandLockup } from '@/components/brand/BrandLockup'

// 10×4 grid of pixel tiles with randomised stagger delays (0–250 ms)
function PixelGrid({ variant = 'dark' }: { variant?: 'dark' | 'red' }) {
  const delays = useMemo(
    () => Array.from({ length: 40 }, () => Math.floor(Math.random() * 251)),
    [],
  )
  return (
    <div className="qd-nav-pixel-grid" aria-hidden>
      {delays.map((d, i) => (
        <div
          key={i}
          className={variant === 'red' ? 'qd-nav-pixel qd-nav-pixel--red' : 'qd-nav-pixel'}
          style={{ '--nav-pixel-delay': `${d}ms` } as CSSProperties}
        />
      ))}
    </div>
  )
}

// Vertical text roll: ink top slides up, paper bottom enters from below
function TextSwap({ label }: { label: string }) {
  return (
    <span className="qd-nav-text-wrap">
      <span className="qd-nav-text-top">{label}</span>
      <span className="qd-nav-text-bot" aria-hidden>{label}</span>
    </span>
  )
}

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
      <div className="qd-container flex items-stretch justify-between">
        {/* Logo lockup */}
        <Link href="/" className="flex items-center shrink-0 py-2 pr-6" aria-label="Quality'Diag — Accueil">
          <BrandLockup size="xl" className="!text-[64px]" />
        </Link>

        {/* Desktop nav cell-based */}
        <nav className="hidden lg:flex items-stretch" aria-label="Navigation principale">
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
          <NavLink href="/le-cabinet" label="Le cabinet" />
          <NavLink href="/conseils" label="Conseils" />
          <NavLink href="/contact" label="Contact" />
        </nav>

        {/* Right cluster */}
        <div className="hidden lg:flex items-stretch">
          <a href="tel:0160434829" className="qd-nav-cell items-center gap-2">
            <PixelGrid />
            <span className="relative z-[1] flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" aria-hidden />
              01 60 43 48 29
            </span>
          </a>
          <NavCtaButton />
        </div>

        {/* Mobile trigger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <button
              aria-label="Ouvrir le menu"
              className="p-2 text-[var(--color-ink)] hover:bg-[var(--color-stone)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[22rem] p-0 bg-[var(--color-paper)]">
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-[var(--color-border)]">
                <BrandLockup size="md" stacked />
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                <div>
                  <p className="qd-nav-item opacity-70 mb-3">[01] Expertises</p>
                  <ul className="space-y-1">
                    {diagnosticsLinks.map((d) => (
                      <li key={d.slug}>
                        <Link
                          href={`/diagnostics/${d.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="qd-nav-item block py-1.5 hover:text-[var(--color-brand-blue)]"
                        >
                          {d.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="qd-nav-item opacity-70 mb-3">[02] Nos interventions</p>
                  <ul className="space-y-1">
                    {interventions.map((i) => (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          onClick={() => setMobileOpen(false)}
                          className="qd-nav-item block py-1.5 hover:text-[var(--color-brand-blue)]"
                        >
                          {i.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1 pt-2 border-t border-[var(--color-border)]">
                  <Link href="/le-cabinet" onClick={() => setMobileOpen(false)} className="qd-nav-item block py-1.5">
                    Le cabinet
                  </Link>
                  <Link href="/conseils" onClick={() => setMobileOpen(false)} className="qd-nav-item block py-1.5">
                    Conseils
                  </Link>
                  <Link href="/contact" onClick={() => setMobileOpen(false)} className="qd-nav-item block py-1.5">
                    Contact
                  </Link>
                </div>
              </nav>
              <div className="p-6 border-t border-[var(--color-border)] space-y-3">
                <a
                  href="tel:0160434829"
                  className="qd-nav-item flex items-center justify-center gap-2 w-full border border-[var(--color-brand-blue)] px-4 py-3 text-[var(--color-brand-blue)]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden />
                  01 60 43 48 29
                </a>
                <Link
                  href="/devis"
                  onClick={() => setMobileOpen(false)}
                  className="qd-nav-item flex items-center justify-center w-full bg-[var(--color-brand-red)] px-4 py-3 text-white"
                >
                  Demander un devis
                </Link>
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
            {openMenu === 'diag' ? <MegaDiag /> : <MegaInterventions />}
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="qd-nav-cell">
      <PixelGrid />
      <TextSwap label={label} />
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
      data-active={active || undefined}
      data-has-menu
      className="qd-nav-cell"
      aria-expanded={active}
      aria-haspopup="true"
    >
      <PixelGrid />
      <TextSwap label={label} />
    </button>
  )
}

function NavCtaButton() {
  return (
    <Link
      href="/devis"
      className="qd-nav-cell"
      style={{ color: 'var(--color-brand-red)' }}
    >
      <PixelGrid variant="red" />
      <TextSwap label="Demander un devis" />
    </Link>
  )
}

function MegaDiag() {
  return (
    <div className="grid grid-cols-12 gap-8">
      <div className="col-span-3 flex flex-col justify-between">
        <div>
          <p className="qd-nav-item opacity-70">[01] / EXPERTISES</p>
          <h3 className="qd-display-l mt-4" style={{ fontSize: 'clamp(1.75rem, 2.2vw, 2.5rem)' }}>
            Les diagnostics<br />immobiliers.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            L&apos;ensemble des diagnostics réglementaires réalisés par Quality&apos;Diag, pour vendre, louer et rénover.
          </p>
        </div>
        <Link
          href="/diagnostics"
          className="qd-nav-item mt-6 inline-flex items-center gap-2 text-[var(--color-brand-red)] hover:text-[var(--color-brand-red-hover)]"
        >
          Voir toutes les expertises →
        </Link>
      </div>
      <div className="col-span-9 grid grid-cols-3 gap-x-6 gap-y-2">
        {diagnosticsLinks.map((d, i) => (
          <Link
            key={d.slug}
            href={`/diagnostics/${d.slug}`}
            className="qd-mega-cell group flex items-start gap-3 px-3 py-3"
          >
            <PixelGrid />
            <span className="relative z-[1] flex items-start gap-3 w-full">
              <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--color-brand-red)] mt-1 tabular-nums transition-colors duration-150 group-hover:text-[var(--color-paper)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="flex-1">
                <span className="qd-nav-item block text-[var(--color-brand-blue)] transition-colors duration-150 group-hover:text-[var(--color-paper)]">
                  {d.name}
                </span>
                <span className="block text-xs text-[var(--color-ink-muted)] mt-1 transition-colors duration-150 group-hover:text-[var(--color-paper)]/70">
                  {d.hint}
                </span>
              </span>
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
        <p className="qd-nav-item opacity-70">[02] / INTERVENTIONS</p>
        <h3 className="qd-display-l mt-4" style={{ fontSize: 'clamp(1.75rem, 2.2vw, 2.5rem)' }}>
          À chaque projet,<br />son <em>diagnostic</em>.
        </h3>
      </div>
      <div className="col-span-9 grid grid-cols-2 gap-4">
        {interventions.map((i, idx) => (
          <Link
            key={i.href}
            href={i.href}
            className="qd-mega-cell group flex flex-col gap-2 border border-[var(--color-border)] p-5"
          >
            <PixelGrid />
            <span className="relative z-[1] flex flex-col gap-2">
              <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--color-brand-red)] tabular-nums transition-colors duration-150 group-hover:text-[var(--color-paper)]">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="qd-nav-item text-[var(--color-brand-blue)] text-sm transition-colors duration-150 group-hover:text-[var(--color-paper)]">
                {i.name}
              </span>
              <span className="text-sm text-[var(--color-ink-muted)] transition-colors duration-150 group-hover:text-[var(--color-paper)]/70">
                {i.hint}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
