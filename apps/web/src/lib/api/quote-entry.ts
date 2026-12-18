// Client-side API wrappers for the Hero quote-entry flow.
// Uses NEXT_PUBLIC_API_URL (browser-reachable) and credentials:'include' so the
// qd_quote_token cookie set by the API round-trips with the session.

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8080')

export interface CommuneSummary {
  id: string
  inseeCode: string
  name: string
  postalCodes: string[]
  department: { code: string; name: string }
}

export interface CoverageCheckResponse {
  covered: boolean
  reason: string
  commune: CommuneSummary | null
  message: string
}

export interface QuoteSessionResponse {
  id: string
  projectType: string
  status: string
  currentStep: string
  location: {
    communeId: string
    communeName: string
    departmentCode: string
    postalCode: string
  } | null
  createdAt: string
  expiresAt: string
}

export interface CreateQuoteSessionResponse {
  data: QuoteSessionResponse
  accessToken: string
}

export type ProjectType = 'SALE' | 'RENT' | 'RENOVATION' | 'PURCHASE' | 'OTHER'

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init.headers || {}),
    },
  })
  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try {
      const body = (await res.json()) as { error?: string; message?: string }
      msg = body.error || body.message || msg
    } catch {
      // ignore
    }
    throw new Error(msg)
  }
  return (await res.json()) as T
}

export function searchCommunes(query: string, signal?: AbortSignal): Promise<CommuneSummary[]> {
  const q = encodeURIComponent(query)
  return request<CommuneSummary[]>(`/api/v1/geography/communes/search?q=${q}&limit=8`, {
    method: 'GET',
    signal,
  })
}

export function checkCoverage(communeId: string): Promise<CoverageCheckResponse> {
  return request<CoverageCheckResponse>(`/api/v1/geography/coverage/check`, {
    method: 'POST',
    body: JSON.stringify({ communeId }),
  })
}

export function createQuoteSession(
  projectType: ProjectType,
  communeId: string,
  source?: string
): Promise<CreateQuoteSessionResponse> {
  return request<CreateQuoteSessionResponse>(`/api/v1/quote-sessions`, {
    method: 'POST',
    body: JSON.stringify({ projectType, communeId, source: source ?? null }),
  })
}
