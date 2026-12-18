export interface ConsentState {
  version: 2
  necessary: true
  analytics: boolean
  marketing: boolean
  savedAt: string
}

const KEY = 'qd_cookie_consent_v2'
const LEGACY_KEY = 'qd_cookie_consent_v1'

export function getConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ConsentState
      if (parsed.version === 2) return parsed
    }
    // Legacy migration
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy === 'accepted') {
      const migrated: ConsentState = {
        version: 2,
        necessary: true,
        analytics: true,
        marketing: true,
        savedAt: new Date().toISOString(),
      }
      localStorage.setItem(KEY, JSON.stringify(migrated))
      return migrated
    }
  } catch { /* noop */ }
  return null
}

export function hasAnalyticsConsent(): boolean {
  return getConsent()?.analytics ?? false
}

export function saveConsent(analytics: boolean, marketing: boolean): void {
  const state: ConsentState = {
    version: 2,
    necessary: true,
    analytics,
    marketing,
    savedAt: new Date().toISOString(),
  }
  localStorage.setItem(KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('qd:consent-update', { detail: state }))
}
