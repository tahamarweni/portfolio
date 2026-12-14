'use client'
import { useEffect, useRef } from 'react'

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789/<>_#$%'

/** a label that decrypts itself while `run` turns on; an invisible copy holds the width, so nothing shifts */
export function Scramble({ text, run, ms = 380 }: { text: string; run: boolean; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !run || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const t0 = performance.now()
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      const fixed = Math.floor(p * text.length)
      el.textContent = text.split('').map((c, i) => (i < fixed || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
      if (p < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); el.textContent = text }
  }, [run, text, ms])
  return (
    <span className="inline-grid">
      <span aria-hidden className="invisible col-start-1 row-start-1">{text}</span>
      <span ref={ref} className="col-start-1 row-start-1">{text}</span>
    </span>
  )
}
