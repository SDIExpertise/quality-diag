'use client'

export function CookieResetLink({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.tarteaucitron?.userInterface?.openPanel()}
      className={className}
    >
      Gérer mes cookies
    </button>
  )
}
