'use client'
import { useEffect, useRef } from 'react'

/**
 * Fixed backdrop for every page, so scrolling never lands on flat black:
 * slow-moving glows (mint, signal red, raven-eye violet) that drift with scroll,
 * plus a fine film grain. Pure CSS gradients, no canvas.
 */
export function Ambient() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        ref.current?.style.setProperty('--p', String(window.scrollY / max))
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div ref={ref} aria-hidden className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="ambient-glow ambient-a" />
      <div className="ambient-glow ambient-b" />
      <div className="ambient-glow ambient-c" />
      <div className="ambient-grain" />
    </div>
  )
}
