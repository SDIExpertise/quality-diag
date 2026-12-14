import { NextResponse } from 'next/server'
import { quoteSchema } from '@/lib/schemas'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const ip = getClientIp(req.headers)
  const rl = rateLimit({ key: `quote:${ip}`, limit: 5, windowMs: 60_000 })
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Trop de requêtes' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    )
  }

  let payload: unknown
  try {
    payload = await req.json()
  } catch {
    return NextResponse.json({ error: 'JSON invalide' }, { status: 400 })
  }

  const parsed = quoteSchema.safeParse(payload)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
      { status: 422 },
    )
  }

  // TODO : forwarder vers l'API Spring Boot ou le CRM.
  // Pour l'instant, on logue côté serveur et on renvoie une réponse 201.
  const { consentement: _c, ...safe } = parsed.data
  console.info('[quote]', safe)

  return NextResponse.json({ ok: true }, { status: 201 })
}
