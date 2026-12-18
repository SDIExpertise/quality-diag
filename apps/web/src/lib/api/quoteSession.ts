'use client'

const API = process.env.NEXT_PUBLIC_API_URL ?? ''

/* ─────────────────────────── Types ─────────────────────────── */

export interface CommuneSuggestion {
  id: string
  name: string
  postalCode: string
  inseeCode: string
}

export interface CoverageResult {
  covered: boolean
  reason: string
  commune: CommuneSuggestion
}

export interface EligibleDiagnostic {
  slug: string
  name: string
  shortDescription: string
  status: 'SELECTED_BY_DEFAULT' | 'APPLICABLE' | 'TO_CONFIRM'
  reason: string
}

export interface EstimateItem {
  slug: string
  name: string
  priceEurCents: number | null
  label: string
  isEstimate: boolean
}

export interface EstimateResult {
  items: EstimateItem[]
  subtotalEurCents: number
  totalEurCents: number
  isFirm: boolean
  caveats: string[]
}

/* ─────────────────────────── Helpers ─────────────────────────── */

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) {
    return res.json() as Promise<T>
  }
  let message = `Erreur HTTP ${res.status}`
  try {
    const body = await res.json()
    if (typeof body?.message === 'string') message = body.message
    else if (typeof body?.error === 'string') message = body.error
  } catch {
    // ignore parse errors
  }
  throw new Error(message)
}

/* ─────────────────────────── API functions ─────────────────────────── */

export async function searchCommunes(q: string): Promise<CommuneSuggestion[]> {
  const res = await fetch(
    `${API}/api/v1/geography/communes/search?q=${encodeURIComponent(q)}`,
    { credentials: 'include' },
  )
  return handleResponse<CommuneSuggestion[]>(res)
}

export async function checkCoverage(communeId: string): Promise<CoverageResult> {
  const res = await fetch(`${API}/api/v1/geography/coverage/check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ communeId }),
  })
  return handleResponse<CoverageResult>(res)
}

export async function createQuoteSession(
  projectType: string,
  communeId: string,
): Promise<void> {
  const res = await fetch(`${API}/api/v1/quote-sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ projectType, communeId, source: 'WEBSITE_FORM' }),
  })
  await handleResponse<unknown>(res)
}

export async function saveProperty(data: {
  propertyType: string
  surfaceSqm: number
  buildYear?: number
  notes?: string
}): Promise<void> {
  const res = await fetch(`${API}/api/v1/quote-sessions/current/property`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  })
  await handleResponse<unknown>(res)
}

export async function getEligibleDiagnostics(): Promise<EligibleDiagnostic[]> {
  const res = await fetch(`${API}/api/v1/quote-sessions/current/eligible-diagnostics`, {
    credentials: 'include',
  })
  return handleResponse<EligibleDiagnostic[]>(res)
}

export async function saveSelectedDiagnostics(slugs: string[]): Promise<void> {
  const res = await fetch(`${API}/api/v1/quote-sessions/current/diagnostics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ slugs }),
  })
  await handleResponse<unknown>(res)
}

export async function createEstimate(): Promise<EstimateResult> {
  const res = await fetch(`${API}/api/v1/quote-sessions/current/estimate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({}),
  })
  return handleResponse<EstimateResult>(res)
}

export async function saveContact(data: {
  firstName: string
  lastName: string
  email: string
  phone: string
  consent: boolean
}): Promise<void> {
  const res = await fetch(`${API}/api/v1/quote-sessions/current/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  })
  await handleResponse<unknown>(res)
}
