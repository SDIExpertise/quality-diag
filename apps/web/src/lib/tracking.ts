export const EVENTS = {
  HERO_VIEWED: 'hero_viewed',
  PROJECT_SELECTED: 'project_selected',
  LOCATION_SELECTED: 'location_selected',
  COVERAGE_CHECK_COMPLETED: 'coverage_check_completed',
  COVERAGE_CHECK_FAILED: 'coverage_check_failed',
  QUOTE_STARTED: 'quote_started',
  PROPERTY_COMPLETED: 'property_completed',
  DIAGNOSTICS_SELECTED: 'diagnostics_selected',
  ESTIMATE_GENERATED: 'estimate_generated',
  BOOKING_STARTED: 'booking_started',
  SLOT_SELECTED: 'slot_selected',
  BOOKING_CONFIRMED: 'booking_confirmed',
  PROFESSIONAL_LEAD_SUBMITTED: 'professional_lead_submitted',
  PHONE_CLICKED: 'phone_clicked',
} as const

export function track(event: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  try {
    const dl = (window as Window & { dataLayer?: unknown[] }).dataLayer
    if (dl) {
      dl.push({ event, ...params })
    }
  } catch { /* noop */ }
}
