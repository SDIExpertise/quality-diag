// Stubs analytics — remplacés par une vraie intégration GA4/GTM en Sprint 6.
// En Sprint 1 on logge simplement en console (no-op en prod).

export type AnalyticsEvent =
  | 'homepage_viewed'
  | 'hero_viewed'
  | 'project_selected'
  | 'location_search_started'
  | 'location_selected'
  | 'coverage_check_completed'
  | 'coverage_check_failed'
  | 'quote_started'
  | 'professional_cta_clicked'
  | 'phone_clicked'

export function track(event: AnalyticsEvent, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.debug('[analytics]', event, properties ?? {})
  }
  // Sprint 6 : window.dataLayer?.push({ event, ...properties })
}
