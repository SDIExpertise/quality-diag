'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X, Phone, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

const diagnosticsLinks = [
  { name: 'DPE', href: '/diagnostics/dpe' },
  { name: 'Amiante', href: '/diagnostics/amiante' },
  { name: 'Plomb (CREP)', href: '/diagnostics/plomb' },
  { name: 'Termites', href: '/diagnostics/termites' },
  { name: 'Gaz', href: '/diagnostics/gaz' },
  { name: 'Électricité', href: '/diagnostics/electricite' },
  { name: 'Loi Carrez', href: '/diagnostics/loi-carrez' },
  { name: 'Loi Boutin', href: '/diagnostics/loi-boutin' },
  { name: 'ERP', href: '/diagnostics/erp' },
  { name: 'Audit énergétique', href: '/diagnostics/audit-energetique' },
  { name: 'DTG / PPPT', href: '/diagnostics/dtg' },
  { name: 'Amiante avant travaux', href: '/diagnostics/amiante-avant-travaux' },
]

const navLinks = [
  { name: 'Accueil', href: '/' },
  { name: 'Professionnels', href: '/diagnostics' },
  { name: 'Qui sommes-nous', href: '#qui-sommes-nous' },
  { name: 'Contact', href: '/contact' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white shadow-md border-b border-gray-100'
          : 'bg-white border-b border-gray-100'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span
            className="text-xl font-bold tracking-tight"
            style={{ color: '#10243A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Quality<span style={{ color: '#21B8A8' }}>&apos;</span>Diag
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
          >
            Accueil
          </Link>

          {/* Diagnostics dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              className="flex items-center gap-1 text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
            >
              Nos diagnostics
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-1 w-80 rounded-xl bg-white shadow-xl ring-1 ring-gray-100 p-4 z-50">
                <div className="grid grid-cols-2 gap-1">
                  {diagnosticsLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="rounded-lg px-3 py-2 text-sm text-[#263445] hover:bg-[#F4F6F8] hover:text-[#1769AA] transition-colors"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <Link
                    href="/diagnostics"
                    className="text-sm font-semibold text-[#1769AA] hover:text-[#10243A] transition-colors"
                  >
                    Voir tous nos diagnostics →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/diagnostics"
            className="text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
          >
            Professionnels
          </Link>

          <Link
            href="#qui-sommes-nous"
            className="text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
          >
            Qui sommes-nous
          </Link>

          <Link
            href="/contact"
            className="text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
          >
            Contact
          </Link>
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href="tel:0160434829"
            className="flex items-center gap-2 text-sm font-medium text-[#263445] hover:text-[#1769AA] transition-colors"
          >
            <Phone className="h-4 w-4" />
            01 60 43 48 29
          </a>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-[#1769AA] text-[#1769AA] hover:bg-[#1769AA] hover:text-white"
          >
            <Link href="/contact">Espace client</Link>
          </Button>
          <Button
            size="sm"
            asChild
            className="bg-[#1769AA] hover:bg-[#10243A] text-white"
          >
            <Link href="/devis">Obtenir un devis</Link>
          </Button>
        </div>

        {/* Mobile menu */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <button className="p-2 rounded-md text-[#263445] hover:bg-gray-100">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 p-0">
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-gray-100">
                <span
                  className="text-xl font-bold"
                  style={{ color: '#10243A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Quality<span style={{ color: '#21B8A8' }}>&apos;</span>Diag
                </span>
              </div>
              <nav className="flex-1 overflow-y-auto p-6 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#263445] hover:bg-[#F4F6F8] hover:text-[#1769AA] transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-2 pb-1">
                  <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Nos diagnostics
                  </p>
                </div>
                {diagnosticsLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#263445] hover:bg-[#F4F6F8] hover:text-[#1769AA] transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
              <div className="p-6 border-t border-gray-100 space-y-3">
                <a
                  href="tel:0160434829"
                  className="flex items-center justify-center gap-2 w-full rounded-lg border border-[#1769AA] px-4 py-2.5 text-sm font-medium text-[#1769AA] hover:bg-[#1769AA] hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  01 60 43 48 29
                </a>
                <Link
                  href="/devis"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center w-full rounded-lg bg-[#1769AA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10243A] transition-colors"
                >
                  Obtenir un devis
                </Link>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
