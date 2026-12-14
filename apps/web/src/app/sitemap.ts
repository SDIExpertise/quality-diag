import type { MetadataRoute } from 'next'
import { diagnostics } from '@/data/diagnostics'
import { interventions } from '@/data/interventions'
import { agences } from '@/data/agences'
import { conseils } from '@/data/conseils'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/diagnostics`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/interventions`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/agences`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/conseils`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/le-cabinet`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/devis`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/mentions-legales`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/politique-confidentialite`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const diagnosticPages: MetadataRoute.Sitemap = diagnostics.map((d) => ({
    url: `${BASE_URL}/diagnostics/${d.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const interventionPages: MetadataRoute.Sitemap = interventions.map((i) => ({
    url: `${BASE_URL}/interventions/${i.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const agencePages: MetadataRoute.Sitemap = agences.map((a) => ({
    url: `${BASE_URL}/agences/${a.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  const conseilPages: MetadataRoute.Sitemap = conseils.map((c) => ({
    url: `${BASE_URL}/conseils/${c.slug}`,
    lastModified: new Date(c.dateIso),
    changeFrequency: 'yearly' as const,
    priority: 0.5,
  }))

  return [...staticPages, ...diagnosticPages, ...interventionPages, ...agencePages, ...conseilPages]
}
