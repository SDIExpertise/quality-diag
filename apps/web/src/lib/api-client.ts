const API_BASE = process.env.INTERNAL_API_URL ?? 'http://localhost:8080'

export async function apiPost<T = unknown>(path: string, body: unknown): Promise<{ ok: boolean; data?: T; status: number }> {
  const url = `${API_BASE}${path}`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8_000),
    })
    const data = await res.json().catch(() => null)
    return { ok: res.ok, data, status: res.status }
  } catch (err) {
    console.error(`[api-client] POST ${path} failed:`, err)
    return { ok: false, status: 503 }
  }
}

export async function apiGet<T = unknown>(path: string): Promise<{ ok: boolean; data?: T; status: number }> {
  const url = `${API_BASE}${path}`
  try {
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: 3600 },
    })
    const data = await res.json().catch(() => null)
    return { ok: res.ok, data, status: res.status }
  } catch (err) {
    console.error(`[api-client] GET ${path} failed:`, err)
    return { ok: false, status: 503 }
  }
}
