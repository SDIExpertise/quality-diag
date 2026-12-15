import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Legacy URL redirections (301)
 * Full list loaded from DB at runtime in production via /api/redirects
 * Static fallbacks embedded here for the most common legacy patterns
 */
const STATIC_REDIRECTS: Record<string, string> = {
  '/mentions-legales.html': '/mentions-legales',
  '/qui-sommes-nous.html': '/qui-sommes-nous',
  '/politique-confidentialite.html': '/politique-confidentialite',
}

const LEGACY_PATTERNS: Array<[RegExp, string]> = [
  // /dpe-[city]-[cp].html → /diagnostics/dpe
  [/^\/(dpe)-([\w-]+)-(\d{5})\.html$/, '/diagnostics/dpe'],
  // /amiante-avant-travaux-[city]-[cp].html → /diagnostics/amiante-avant-travaux
  [/^\/(amiante-avant-travaux)-([\w-]+)-(\d{5})\.html$/, '/diagnostics/amiante-avant-travaux'],
  // /diagnostic-immobilier-[city]-[cp].html → /diagnostics (city page)
  [/^\/diagnostic-immobilier-([\w-]+)-(\d{5})\.html$/, '/nos-diagnostics'],
  // /diagnostic-vente-[city]-[cp].html → /diagnostics/diagnostic-vente
  [/^\/diagnostic-vente-([\w-]+)-(\d{5})\.html$/, '/nos-diagnostics'],
  // /diagnostic-location-[city]-[cp].html
  [/^\/diagnostic-location-([\w-]+)-(\d{5})\.html$/, '/nos-diagnostics'],
  // /dpe-appartement-[city]-[cp].html
  [/^\/dpe-appartement-([\w-]+)-(\d{5})\.html$/, '/diagnostics/dpe'],
  // /dpe-maison-[city]-[cp].html
  [/^\/dpe-maison-([\w-]+)-(\d{5})\.html$/, '/diagnostics/dpe'],
  // /audit-energetique-[city]-[cp].html
  [/^\/audit-energetique-([\w-]+)-(\d{5})\.html$/, '/diagnostics/audit-energetique'],
  // /dtg-[city]-[cp].html
  [/^\/dtg-([\w-]+)-(\d{5})\.html$/, '/diagnostics/dtg'],
  // /diagnostiqueur-[city]-[cp].html
  [/^\/diagnostiqueur-([\w-]+)-(\d{5})\.html$/, '/nos-diagnostics'],
  // /[anything]-i[number].html (old article URLs)
  [/^\/[\w-]+-i\d+\.html$/, '/conseils'],
  // any remaining .html
  [/^\/[\w-]+\.html$/, '/'],
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip API, static files, Next.js internals
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    !pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Static exact redirects
  const exactTarget = STATIC_REDIRECTS[pathname]
  if (exactTarget) {
    return NextResponse.redirect(new URL(exactTarget, request.url), { status: 301 })
  }

  // Pattern-based redirects for legacy .html URLs
  if (pathname.endsWith('.html')) {
    for (const [pattern, target] of LEGACY_PATTERNS) {
      if (pattern.test(pathname)) {
        return NextResponse.redirect(new URL(target, request.url), { status: 301 })
      }
    }
    // Fallback for any unmatched .html
    return NextResponse.redirect(new URL('/', request.url), { status: 301 })
  }

  return NextResponse.next()
}

export const config = {
  // N'exécute le middleware QUE sur les pages HTML — jamais sur les assets statiques.
  // Les fichiers du dossier public (images, webp, svg, fonts…) sont servis directement
  // par Next.js sans passer ici, ce qui évite le bug "received text/html" de l'optimiseur.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:ico|png|jpg|jpeg|gif|svg|webp|woff|woff2|ttf|eot|css|js|map|json)$).*)',
  ],
}
