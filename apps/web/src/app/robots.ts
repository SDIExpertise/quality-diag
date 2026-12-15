import type { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.qualitydiag.fr'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Tous les crawlers — règle générale
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/', '/espace-client/'],
      },
      // Crawlers d'indexation IA (citation dans les réponses génératives)
      // OAI-SearchBot = ChatGPT Search, Claude-SearchBot = Claude.ai, PerplexityBot = Perplexity
      {
        userAgent: ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'DuckAssistBot', 'Applebot', 'meta-webindexer'],
        allow: '/',
        disallow: ['/api/', '/_next/', '/espace-client/'],
      },
      // Fetchers déclenchés par l'utilisateur (l'assistant lit la page à la demande)
      {
        userAgent: ['ChatGPT-User', 'Claude-User', 'Perplexity-User', 'meta-externalfetcher', 'MistralAI-User'],
        allow: '/',
      },
      // Crawlers d'entraînement — bloqués (contenu propriétaire Quality'Diag / SDI Expertise)
      {
        userAgent: ['GPTBot', 'ClaudeBot', 'CCBot', 'meta-externalagent', 'Amazonbot'],
        disallow: '/',
      },
      // Jetons d'exclusion entraînement Gemini / Apple Intelligence
      // (n'affecte ni le classement Google Search ni les AI Overviews)
      {
        userAgent: ['Google-Extended', 'Applebot-Extended'],
        disallow: '/',
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
