'use client'

import { useEffect } from 'react'

/**
 * Observe tous les éléments portant l'attribut data-reveal dans la page
 * et leur applique la classe .is-in dès qu'ils entrent dans le viewport.
 * Les styles correspondants sont définis dans globals.css (.qd-reveal).
 * Respecte prefers-reduced-motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')

    if (reduce) {
      targets.forEach((el) => el.classList.add('is-in'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    )

    targets.forEach((el) => {
      el.classList.add('qd-reveal')
      io.observe(el)
    })

    return () => io.disconnect()
  }, [])

  return null
}
