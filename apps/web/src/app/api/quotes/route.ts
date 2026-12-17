import { NextResponse } from 'next/server'
import { quoteSchema } from '@/lib/schemas'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { apiPost } from '@/lib/api-client'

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

  const { consentement: _c, prenom, nom, email, telephone, projet, bien, surface, anneeConstruction, adresse, codePostal, ville, precisions, message } = parsed.data

  const noteLines = [
    `Projet : ${projet}`,
    `Bien : ${bien}`,
    `Surface : ${surface} m²`,
    anneeConstruction ? `Année de construction : ${anneeConstruction}` : null,
    `Adresse : ${adresse}, ${codePostal} ${ville}`,
    precisions ? `Précisions : ${precisions}` : null,
    message ? `\nMessage : ${message}` : null,
  ].filter(Boolean).join('\n')

  await apiPost('/api/prospects', {
    firstName: prenom,
    lastName: nom,
    email,
    phone: telephone,
    source: 'WEBSITE_FORM',
    notes: noteLines,
  })

  return NextResponse.json({ ok: true }, { status: 201 })
}
