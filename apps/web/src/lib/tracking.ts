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
  // Tunnel v2 events
  CHECKOUT_STARTED: 'checkout_started',
  ADDRESS_SELECTED: 'address_selected',
  PACK_RECOMMENDED: 'pack_recommended',
  PACK_SELECTED: 'pack_selected',
  PACK_DESELECTED: 'pack_deselected',
  PAYMENT_MODE_SELECTED: 'payment_mode_selected',
  STEP_COMPLETED: 'step_completed',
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
