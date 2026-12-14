'use client'

export function CookieResetLink({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          localStorage.removeItem('qd_cookie_consent_v1')
          window.dispatchEvent(new Event('qd:consent-reset'))
        } catch { /* noop */ }
      }}
      className={className}
    >
      Gérer mes cookies
    </button>
  )
}
