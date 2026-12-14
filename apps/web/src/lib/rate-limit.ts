// Rate limiting en mémoire (par IP). Simple, suffisant pour une
// application mono-instance. Pour un déploiement multi-pod, il faudra
// un backend partagé (Redis).

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

export type RateLimitOptions = {
  key: string
  limit: number
  windowMs: number
}

export function rateLimit({ key, limit, windowMs }: RateLimitOptions):
  | { ok: true; remaining: number }
  | { ok: false; retryAfter: number } {
  const now = Date.now()
  const b = buckets.get(key)

  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, remaining: limit - 1 }
  }

  if (b.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) }
  }

  b.count += 1
  return { ok: true, remaining: limit - b.count }
}

export function getClientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-real-ip') ??
    'unknown'
  )
}
