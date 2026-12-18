'use client'

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8080')

export interface SimulateResponse {
  diagnosticSlug: string
  priceEurCents: number | null
  label: string
  isEstimate: boolean
  caveat: string
}

export async function simulatePrice(
  diagnosticSlug: string,
  surfaceSqm?: number,
  signal?: AbortSignal,
): Promise<SimulateResponse> {
  const res = await fetch(`${API_BASE}/api/v1/pricing/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ diagnosticSlug, surfaceSqm: surfaceSqm ?? null }),
    signal,
  })
  if (!res.ok) throw new Error('Erreur lors de la simulation de prix')
  return res.json() as Promise<SimulateResponse>
}

export async function submitProfessionalLead(data: {
  contactName: string
  companyName?: string
  email: string
  phone?: string
  message?: string
  source?: string
}): Promise<{ id: string; message: string }> {
  const res = await fetch(`${API_BASE}/api/v1/leads/professional`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { message?: string }).message ?? 'Erreur lors de l\'envoi')
  }
  return res.json() as Promise<{ id: string; message: string }>
}
