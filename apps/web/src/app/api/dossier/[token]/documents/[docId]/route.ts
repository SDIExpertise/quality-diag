import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string; docId: string }> }
) {
  const { token, docId } = await params
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

  const upstream = await fetch(`${apiUrl}/api/public/dossier/${token}/documents/${docId}`, {
    cache: 'no-store',
  })

  if (!upstream.ok) {
    return new NextResponse('Document introuvable', { status: upstream.status })
  }

  const contentDisposition = upstream.headers.get('content-disposition') ?? 'attachment; filename="document.pdf"'
  const contentType = upstream.headers.get('content-type') ?? 'application/pdf'

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': contentDisposition,
    },
  })
}
