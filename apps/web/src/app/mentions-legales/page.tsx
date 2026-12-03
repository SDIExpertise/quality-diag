import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: "Mentions légales de Quality'Diag, diagnostiqueur immobilier en Seine-et-Marne.",
}

export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-14" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-4xl px-6">
          <nav className="flex items-center gap-2 text-sm text-blue-300 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">Mentions légales</span>
          </nav>
          <h1
            className="text-4xl font-bold text-white"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Mentions légales
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-6">
          <div className="prose prose-gray max-w-none">
            <div className="space-y-10 text-sm leading-relaxed text-gray-700">

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  1. Éditeur du site
                </h2>
                <p>
                  Le site <strong>qualitydiag.fr</strong> est édité par la société <strong>Quality&apos;Diag</strong>, dont le siège social est situé :
                </p>
                <address className="not-italic mt-2 pl-4 border-l-2 border-gray-200">
                  Quality&apos;Diag<br />
                  21 boulevard Robert Thiboust<br />
                  77700 Serris<br />
                  France
                </address>
                <p className="mt-3">
                  <strong>Téléphone :</strong> 01 60 43 48 29<br />
                  <strong>Email :</strong> contact@qualitydiag.fr<br />
                  <strong>SIRET :</strong> [à compléter]<br />
                  <strong>N° de certification :</strong> [à compléter]
                </p>
                <p className="mt-3 text-xs text-gray-400 italic">
                  [À compléter par l&apos;avocat / le responsable légal avant mise en ligne]
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  2. Directeur de la publication
                </h2>
                <p>
                  Le directeur de la publication est [nom du responsable], en qualité de [titre].
                </p>
                <p className="mt-2 text-xs text-gray-400 italic">[À compléter]</p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  3. Hébergement
                </h2>
                <p>
                  Le site est hébergé par :<br />
                  <strong>Vercel Inc.</strong><br />
                  440 N Barranca Ave #4133<br />
                  Covina, CA 91723, États-Unis<br />
                  <a href="https://vercel.com" className="text-[#1769AA] hover:underline">vercel.com</a>
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  4. Propriété intellectuelle
                </h2>
                <p>
                  L&apos;ensemble des contenus présents sur le site qualitydiag.fr (textes, images, logos, structure) est la propriété exclusive de Quality&apos;Diag ou de ses partenaires, et est protégé par les lois françaises et internationales relatives à la propriété intellectuelle.
                </p>
                <p className="mt-2">
                  Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie du site, sans accord préalable de Quality&apos;Diag, est strictement interdite.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  5. Limitation de responsabilité
                </h2>
                <p>
                  Les informations contenues sur ce site sont fournies à titre indicatif et général. Quality&apos;Diag s&apos;efforce d&apos;assurer l&apos;exactitude et la mise à jour des informations diffusées, mais ne peut garantir l&apos;exhaustivité ou l&apos;absence d&apos;erreurs.
                </p>
                <p className="mt-2">
                  Quality&apos;Diag décline toute responsabilité quant aux décisions prises sur la base des informations contenues sur ce site, sans consultation préalable d&apos;un professionnel qualifié.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  6. Protection des données personnelles
                </h2>
                <p>
                  Quality&apos;Diag s&apos;engage à protéger les données personnelles de ses utilisateurs conformément au Règlement Général sur la Protection des Données (RGPD). Pour plus d&apos;informations, consultez notre{' '}
                  <Link href="/politique-confidentialite" className="text-[#1769AA] hover:underline">
                    politique de confidentialité
                  </Link>.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  7. Droit applicable
                </h2>
                <p>
                  Les présentes mentions légales sont soumises au droit français. En cas de litige, et à défaut de résolution amiable, les tribunaux français seront seuls compétents.
                </p>
              </div>

              <p className="text-xs text-gray-400 border-t border-gray-100 pt-6">
                Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
