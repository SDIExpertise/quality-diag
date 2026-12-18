'use client'

const API = process.env.NEXT_PUBLIC_API_URL ?? ''

/* ─────────────────────────── Types ─────────────────────────── */

export interface SlotInfo {
  start: string
  end: string
  available: boolean
}

export interface DayAvailability {
  date: string
  slots: SlotInfo[]
}

export interface HoldResult {
  holdId: string
  expiresAt: string
  slot: { date: string; start: string; end: string }
}

export interface BookingResult {
  bookingId: string
  reference: string
  confirmedAt: string
  slot: { date: string; start: string; end: string }
  diagnostics: unknown[]
  totalEurCents: number
}

export interface BookingDetail {
  bookingId: string
  reference: string
  status: string
  slot: { date: string; start: string; end: string }
  snapshotCustomer: Record<string, unknown>
  snapshotDiagnostics: unknown[]
  totalEurCents: number
  confirmedAt: string
}

/* ─────────────────────────── Helpers ─────────────────────────── */

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) {
    if (res.status === 204) return undefined as T
    return res.json() as Promise<T>
  }
  let message = `Erreur HTTP ${res.status}`
  try {
    const body = (await res.json()) as Record<string, unknown>
    if (typeof body?.message === 'string') message = body.message
    else if (typeof body?.error === 'string') message = body.error
  } catch {
    // ignore parse errors
  }
  throw new Error(message)
}

/* ─────────────────────────── API functions ─────────────────────────── */

export async function getAvailability(from: string, to: string): Promise<DayAvailability[]> {
  const res = await fetch(`${API}/api/v1/availability?from=${from}&to=${to}`, {
    credentials: 'include',
  })
  return handleResponse<DayAvailability[]>(res)
}

export async function holdSlot(slotDate: string, slotStart: string, slotEnd: string): Promise<HoldResult> {
  const res = await fetch(`${API}/api/v1/bookings/hold`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotDate, slotStart, slotEnd }),
  })
  return handleResponse<HoldResult>(res)
}

export async function releaseHold(holdId: string): Promise<void> {
  const res = await fetch(`${API}/api/v1/bookings/hold/${holdId}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return handleResponse<void>(res)
}

export async function confirmBooking(holdId: string): Promise<BookingResult> {
  const res = await fetch(`${API}/api/v1/bookings/confirm`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ holdId }),
  })
  return handleResponse<BookingResult>(res)
}

export async function getBooking(reference: string): Promise<BookingDetail> {
  const res = await fetch(`${API}/api/v1/bookings/${reference}`, {
    credentials: 'include',
  })
  return handleResponse<BookingDetail>(res)
}
