import type { Agence } from '@/data/agences'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'
const ORG_NAME = "Quality'Diag"
const ORG_LEGAL = "Quality'Diag by SDI Expertise"

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function organization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#organization`,
    name: ORG_NAME,
    legalName: ORG_LEGAL,
    url: SITE,
    telephone: '+33160434829',
    email: 'contact@qualitydiag.fr',
    areaServed: 'Seine-et-Marne',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '21 bd Robert Thiboust',
      postalCode: '77700',
      addressLocality: 'Serris',
      addressCountry: 'FR',
    },
    parentOrganization: {
      '@type': 'Organization',
      name: 'SDI Expertise',
    },
  }
}

export function localBusiness(a: Agence) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE}/agences/${a.slug}#localbusiness`,
    name: `${ORG_NAME} — ${a.nom}`,
    url: `${SITE}/agences/${a.slug}`,
    telephone: `+33${a.tel.replace(/\D/g, '').slice(1)}`,
    email: a.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.adresse,
      postalCode: a.codePostal,
      addressLocality: a.ville,
      addressCountry: 'FR',
    },
    areaServed: a.communes.map((c) => ({ '@type': 'City', name: c })),
    openingHours: 'Mo-Fr 09:00-18:00',
  }
}

export function breadcrumb(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${SITE}${it.url}`,
    })),
  }
}

export function faqPage(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

interface ArticleLdInput {
  slug: string
  titre: string
  extrait: string
  dateIso: string
  categorie: string
  image?: string
  [key: string]: unknown
}

export function article(c: ArticleLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: c.titre,
    description: c.extrait,
    datePublished: c.dateIso,
    dateModified: c.dateIso,
    author: { '@type': 'Organization', name: ORG_NAME },
    publisher: {
      '@type': 'Organization',
      name: ORG_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE}/brand-qualitydiag-logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/conseils/${c.slug}` },
    articleSection: c.categorie,
  }
}

export function serviceOffering(opts: {
  name: string
  description: string
  url: string
  areaServed?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE}${opts.url}#service`,
    name: opts.name,
    description: opts.description,
    url: `${SITE}${opts.url}`,
    provider: { '@id': `${SITE}/#organization` },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: opts.areaServed ?? 'Seine-et-Marne',
    },
  }
}

export function webSite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: ORG_NAME,
    url: SITE,
    publisher: { '@id': `${SITE}/#organization` },
    inLanguage: 'fr-FR',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/conseils?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}
