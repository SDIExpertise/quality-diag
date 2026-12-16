'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { Menu, X, Phone } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { BrandLockup } from '@/components/brand/BrandLockup'
import { CharWave } from '@/components/architectural/CharWave'

function useDitherHover() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number | undefined>(undefined)
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const startDither = useCallback(() => {
    if (clearTimerRef.current !== undefined) clearTimeout(clearTimerRef.current)
    if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current)
    window.dispatchEvent(new CustomEvent('qd:cursor:hide'))

    const canvas = canvasRef.current
    if (!canvas) return
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    if (!W || !H) return
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')!

    const PS = 3
    const cols = Math.ceil(W / PS)
    const rows = Math.ceil(H / PS)
    const pixels: { x: number; y: number; delay: number; gray: number }[] = []

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        pixels.push({
          x: c * PS,
          y: r * PS,
          delay: c * 2.8 + Math.random() * 14,
          gray: Math.round(28 + (c / Math.max(cols - 1, 1)) * 182),
        })
      }
    }

    const start = performance.now()
    const totalDuration = cols * 2.8 + 20

    const tick = (now: number) => {
      const elapsed = now - start
      ctx.clearRect(0, 0, W, H)
      for (const p of pixels) {
        if (elapsed > p.delay) {
          ctx.fillStyle = `rgb(${p.gray},${p.gray},${p.gray})`
          ctx.fillRect(p.x, p.y, PS, PS)
        }
      }
      if (elapsed < totalDuration) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const stopDither = useCallback(() => {
    if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current)
    window.dispatchEvent(new CustomEvent('qd:cursor:show'))
    clearTimerRef.current = setTimeout(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    }, 160)
  }, [])

  return { canvasRef, startDither, stopDither }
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
          <NavLink href="/contact" label="Contact" accent />
        </nav>

        {/* Right cluster */}
        <div className="hidden lg:flex items-stretch">
          <a
            href="tel:0160434829"
            className="qd-nav-cell gap-2"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            01 60 43 48 29
          </a>
          <Link
            href="/devis"
            className="qd-nav-cell gap-3 !bg-[var(--color-brand-red)] !text-[var(--color-paper)] hover:!bg-[var(--color-ink)] hover:!text-[var(--color-paper)] group"
          >
            Demander un devis
            <span className="text-base leading-none inline-block transition-transform duration-150 group-hover:translate-x-1" aria-hidden>→</span>
          </Link>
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
                  Demander un devis →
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

function NavLink({ href, label, accent = false }: { href: string; label: string; accent?: boolean }) {
  const { canvasRef, startDither, stopDither } = useDitherHover()

  return (
    <Link
      href={href}
      className={`qd-nav-cell ${accent ? '!text-[var(--color-brand-red)] hover:!text-[var(--color-paper)]' : ''}`}
      onMouseEnter={startDither}
      onMouseLeave={stopDither}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ zIndex: -1, pointerEvents: 'none' }} aria-hidden />
      {accent ? label : (
        <CharWave
          text={label}
          fromColor="var(--color-ink)"
          toColor="var(--color-brand-red)"
          waveColor="rgba(26,26,26,0.35)"
        />
      )}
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
  const { canvasRef, startDither, stopDither } = useDitherHover()

  const handleEnter = useCallback(() => {
    startDither()
    onEnter()
  }, [startDither, onEnter])

  return (
    <button
      onMouseEnter={handleEnter}
      onMouseLeave={stopDither}
      onFocus={onEnter}
      data-active={active || undefined}
      data-has-menu
      className="qd-nav-cell"
      aria-expanded={active}
      aria-haspopup="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ zIndex: -1, pointerEvents: 'none' }} aria-hidden />
      {label}
      {active && <span className="qd-nav-active-dot" aria-hidden />}
    </button>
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
            className="group flex items-start gap-3 px-3 py-3 hover:bg-[var(--color-stone)] transition-colors"
          >
            <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--color-brand-red)] mt-1 tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1">
              <span className="qd-nav-item block text-[var(--color-brand-blue)]">
                {d.name}
              </span>
              <span className="block text-xs text-[var(--color-ink-muted)] mt-1">{d.hint}</span>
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
            className="group flex flex-col gap-2 border border-[var(--color-border)] p-5 hover:border-[var(--color-brand-blue)] transition-colors"
          >
            <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--color-brand-red)] tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="qd-nav-item text-[var(--color-brand-blue)] text-sm">
              {i.name}
            </span>
            <span className="text-sm text-[var(--color-ink-muted)]">{i.hint}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
