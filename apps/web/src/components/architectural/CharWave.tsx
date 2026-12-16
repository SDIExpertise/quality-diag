'use client'

import { useRef } from 'react'

interface CharWaveProps {
  text: string
  fromColor: string
  toColor: string
  waveColor?: string
  className?: string
}

export function CharWave({
  text,
  fromColor,
  toColor,
  waveColor = 'rgba(100,100,100,0.6)',
  className,
}: CharWaveProps) {
  const spansRef = useRef<(HTMLSpanElement | null)[]>([])
  const timerIds = useRef<ReturnType<typeof setTimeout>[]>([])
  const chars = Array.from(text)

  function clear() {
    timerIds.current.forEach(clearTimeout)
    timerIds.current = []
  }

  function handleEnter() {
    window.dispatchEvent(new CustomEvent('qd:cursor:hide'))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clear()
    spansRef.current.forEach((span, i) => {
      if (!span) return
      if (reduced) {
        span.style.color = toColor
        return
      }
      timerIds.current.push(
        setTimeout(() => { span.style.color = waveColor }, i * 25),
        setTimeout(() => { span.style.color = toColor }, i * 25 + 90),
      )
    })
  }

  function handleLeave() {
    window.dispatchEvent(new CustomEvent('qd:cursor:show'))
    clear()
    spansRef.current.forEach((span, i) => {
      if (!span) return
      timerIds.current.push(
        setTimeout(() => { span.style.color = fromColor }, i * 18),
      )
    })
  }

  return (
    <span
      aria-label={text}
      className={className}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {chars.map((char, i) => (
        <span
          key={i}
          ref={el => { spansRef.current[i] = el }}
          aria-hidden="true"
          style={{ transition: 'color 55ms ease' }}
        >
          {char === ' ' ? ' ' : char}
        </span>
      ))}
    </span>
  )
}
