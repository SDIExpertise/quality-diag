/**
 * Server-side helpers for the content API (diagnostics, interventions, FAQs, reviews).
 * Uses INTERNAL_API_URL — SSR only, never in browser.
 */

const API_BASE = process.env.INTERNAL_API_URL ?? 'http://localhost:8080'

async function get<T>(path: string, revalidate = 3600): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate },
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

// ── Types ─────────────────────────────────────────────────────────

export interface FaqItem {
  question: string
  answer: string
}

export interface DiagnosticSummary {
  id: string
  slug: string
  name: string
  category: string
  shortDescription: string
  duration: string | null
  validity: string | null
  illustrationPath: string | null
  illustrationAlt: string | null
  displayOrder: number
}

export interface DiagnosticDetail extends DiagnosticSummary {
  fullDescription: string
  useCases: string[]
  requiredDocuments: string[]
  faqs: FaqItem[]
  seoTitle: string | null
  seoDescription: string | null
}

export interface InterventionSummary {
  id: string
  slug: string
  num: string
  name: string
  title: string
  subTitle: string | null
  intro: string | null
  displayOrder: number
}

export interface InterventionDetail extends InterventionSummary {
  diagnosticSlugs: string[]
  etapes: { num: string; titre: string; desc: string }[]
  documents: string[]
  bonASavoir: string | null
  seoTitle: string | null
  seoDescription: string | null
}

export interface FaqEntry {
  id: string
  context: string
  question: string
  answer: string
  displayOrder: number
}

export interface ReviewEntry {
  id: string
  authorName: string
  city: string | null
  rating: number
  comment: string
  source: string | null
  reviewDate: string | null
}

// ── Diagnostics ───────────────────────────────────────────────────

export async function fetchDiagnostics(): Promise<DiagnosticSummary[]> {
  return (await get<DiagnosticSummary[]>('/api/v1/content/diagnostics')) ?? []
}

export async function fetchDiagnosticSlugs(): Promise<string[]> {
  return (await get<string[]>('/api/v1/content/diagnostics/slugs')) ?? []
}

export async function fetchDiagnostic(slug: string): Promise<DiagnosticDetail | null> {
  return get<DiagnosticDetail>(`/api/v1/content/diagnostics/${slug}`)
}

// ── Interventions ─────────────────────────────────────────────────

export async function fetchInterventions(): Promise<InterventionSummary[]> {
  return (await get<InterventionSummary[]>('/api/v1/content/interventions')) ?? []
}

export async function fetchInterventionSlugs(): Promise<string[]> {
  return (await get<string[]>('/api/v1/content/interventions/slugs')) ?? []
}

export async function fetchIntervention(slug: string): Promise<InterventionDetail | null> {
  return get<InterventionDetail>(`/api/v1/content/interventions/${slug}`)
}

// ── Articles ──────────────────────────────────────────────────────

export interface ArticleSummary {
  id: string
  slug: string
  title: string
  excerpt: string | null
  coverImageUrl: string | null
  category: string | null
  status: string
  publishedAt: string | null
}

export interface ArticleDetail extends ArticleSummary {
  content: string | null
}

export async function fetchArticles(): Promise<ArticleSummary[]> {
  const data = await get<{ data: ArticleSummary[] }>('/api/cms/articles', 3600)
  return data?.data ?? []
}

export async function fetchArticleSlugs(): Promise<string[]> {
  const articles = await fetchArticles()
  return articles.map((a) => a.slug)
}

export async function fetchArticle(slug: string): Promise<ArticleDetail | null> {
  const data = await get<{ data: ArticleDetail }>(`/api/cms/articles/${slug}`, 3600)
  return data?.data ?? null
}

// ── FAQs ──────────────────────────────────────────────────────────

export async function fetchFaqs(context = 'homepage'): Promise<FaqEntry[]> {
  return (await get<FaqEntry[]>(`/api/v1/content/faqs?context=${context}`)) ?? []
}

// ── Reviews ───────────────────────────────────────────────────────

export async function fetchReviews(): Promise<ReviewEntry[]> {
  return (await get<ReviewEntry[]>('/api/v1/content/reviews')) ?? []
}

// ── Geography ─────────────────────────────────────────────────────

export interface DepartmentInfo {
  code: string
  name: string
  communeCount: number
}

export async function fetchDepartments(): Promise<DepartmentInfo[]> {
  return (await get<DepartmentInfo[]>('/api/v1/geography/departments')) ?? []
}
