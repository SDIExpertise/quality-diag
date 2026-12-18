import type { Metadata } from 'next'
import { ReservationPageClient } from './ReservationPageClient'

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Ma réservation — Quality'Diag" }
}

export default function ReservationPage({ params }: { params: { reference: string } }) {
  return <ReservationPageClient reference={params.reference} />
}
