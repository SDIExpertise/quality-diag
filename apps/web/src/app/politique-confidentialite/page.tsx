import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description: "Politique de confidentialité et cookies de Quality'Diag.",
}

export default function PolitiqueConfidentialitePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-14" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-4xl px-6">
          <nav className="flex items-center gap-2 text-sm text-blue-300 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">Politique de confidentialité</span>
          </nav>
          <h1
            className="text-4xl font-bold text-white"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Politique de confidentialité
          </h1>
          <p className="mt-4 text-blue-200">
            Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-6">
          <div className="space-y-10 text-sm leading-relaxed text-gray-700">

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                1. Responsable du traitement
              </h2>
              <p>
                Le responsable du traitement des données personnelles collectées sur le site qualitydiag.fr est la société Quality&apos;Diag, 21 boulevard Robert Thiboust, 77700 Serris.
              </p>
              <p className="mt-2">
                Pour toute question relative à la protection de vos données, vous pouvez nous contacter à l&apos;adresse : <a href="mailto:contact@qualitydiag.fr" className="text-[#1769AA] hover:underline">contact@qualitydiag.fr</a>
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                2. Données collectées
              </h2>
              <p>Nous collectons les données personnelles suivantes :</p>
              <ul className="mt-3 space-y-2 pl-5 list-disc">
                <li><strong>Données d&apos;identification :</strong> nom, prénom, adresse email, numéro de téléphone</li>
                <li><strong>Données relatives au bien :</strong> adresse, type de bien, surface, année de construction</li>
                <li><strong>Données de navigation :</strong> adresse IP, pages visitées, durée de visite (via cookies techniques)</li>
              </ul>
              <p className="mt-3">Ces données sont collectées uniquement lorsque vous remplissez nos formulaires de contact ou de demande de devis.</p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                3. Finalités du traitement
              </h2>
              <p>Vos données personnelles sont utilisées pour :</p>
              <ul className="mt-3 space-y-2 pl-5 list-disc">
                <li>Répondre à vos demandes de devis et de contact</li>
                <li>Établir et transmettre vos rapports de diagnostic</li>
                <li>Améliorer nos services et notre site web</li>
                <li>Respecter nos obligations légales et réglementaires</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                4. Base légale
              </h2>
              <p>
                Le traitement de vos données repose sur les bases légales suivantes :
              </p>
              <ul className="mt-3 space-y-2 pl-5 list-disc">
                <li><strong>Exécution d&apos;un contrat :</strong> pour les données nécessaires à la réalisation de vos diagnostics</li>
                <li><strong>Consentement :</strong> pour les communications commerciales éventuelles</li>
                <li><strong>Intérêt légitime :</strong> pour améliorer nos services et prévenir les fraudes</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                5. Durée de conservation
              </h2>
              <p>
                Vos données sont conservées pendant la durée nécessaire aux finalités pour lesquelles elles ont été collectées, et au maximum :
              </p>
              <ul className="mt-3 space-y-2 pl-5 list-disc">
                <li>Données de contact et de devis : 3 ans à compter du dernier contact</li>
                <li>Données relatives aux diagnostics réalisés : 10 ans (obligation légale)</li>
                <li>Données de navigation : 13 mois</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                6. Vos droits
              </h2>
              <p>
                Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles :
              </p>
              <ul className="mt-3 space-y-2 pl-5 list-disc">
                <li><strong>Droit d&apos;accès :</strong> obtenir une copie des données que nous détenons sur vous</li>
                <li><strong>Droit de rectification :</strong> corriger des données inexactes ou incomplètes</li>
                <li><strong>Droit à l&apos;effacement :</strong> demander la suppression de vos données</li>
                <li><strong>Droit à la portabilité :</strong> recevoir vos données dans un format structuré</li>
                <li><strong>Droit d&apos;opposition :</strong> vous opposer au traitement de vos données</li>
              </ul>
              <p className="mt-3">
                Pour exercer ces droits, contactez-nous à : <a href="mailto:contact@qualitydiag.fr" className="text-[#1769AA] hover:underline">contact@qualitydiag.fr</a>
              </p>
              <p className="mt-2">
                Vous avez également le droit d&apos;introduire une réclamation auprès de la CNIL (www.cnil.fr).
              </p>
            </div>

            <div id="cookies">
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                7. Cookies
              </h2>
              <p>
                Notre site utilise des cookies et traceurs pour assurer son bon fonctionnement et améliorer votre expérience de navigation.
              </p>
              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-gray-100 p-4">
                  <p className="font-semibold text-[#10243A] text-sm mb-1">Cookies techniques (essentiels)</p>
                  <p className="text-xs text-gray-500">Nécessaires au fonctionnement du site. Pas de consentement requis.</p>
                </div>
                <div className="rounded-lg border border-gray-100 p-4">
                  <p className="font-semibold text-[#10243A] text-sm mb-1">Cookies analytiques</p>
                  <p className="text-xs text-gray-500">Mesure d&apos;audience anonymisée. Soumis à votre consentement.</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-gray-400 italic">
                [Un bandeau de gestion des cookies sera intégré prochainement conformément aux recommandations de la CNIL.]
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                8. Sécurité
              </h2>
              <p>
                Quality&apos;Diag met en œuvre les mesures techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, perte, altération ou divulgation.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#10243A] mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                9. Modifications
              </h2>
              <p>
                Quality&apos;Diag se réserve le droit de modifier la présente politique de confidentialité à tout moment. Toute modification sera publiée sur cette page avec la date de mise à jour.
              </p>
            </div>

            <p className="text-xs text-gray-400 border-t border-gray-100 pt-6">
              Contenu à compléter et validé par un avocat ou délégué à la protection des données (DPO) avant mise en production.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
