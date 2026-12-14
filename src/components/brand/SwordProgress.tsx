'use client'
import { useEffect, useId, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'

/** a small Dhu al-Fiqar, line-drawn, hilt at 0 and forked tip at 40 (viewBox 0 0 40 12) */
const HILT = 'M3.6 6a1.6 1.6 0 1 1-3.2 0a1.6 1.6 0 1 1 3.2 0M4.4 4.9h9.2M4.4 7.1h9.2M15 0.8C13.6 2.6 13.4 4.4 13.6 6C13.4 7.6 13.6 9.4 15 11.2'
const BLADE = 'M15.4 4.7L30 4.5C34 4.1 37 2.6 39.6 0.4L35.2 4.9L38.6 7.3C35 8.1 31 8.2 15.4 7.5Z'

/**
 * Reading progress as a small badge at the side: a ring that closes as you scroll (red to mint), and
 * Dhu al-Fiqar inside it lighting up from hilt to tip. Hover shows the percentage; click goes back up.
 */
export function SwordProgress() {
  const id = useId().replace(/[:«»]/g, '')
  const { scrollYProgress, scrollY } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 32, restDelta: 0.0005 })
  const dash = useTransform(p, (v) => `${v * 125.66} 125.66`)
  const lit = useTransform(p, (v) => 14 + v * 26)
  const [pct, setPct] = useState(0)
  const [show, setShow] = useState(false)
  const [scrolls, setScrolls] = useState(false)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPct(Math.round(v * 100)))
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 240))
  useEffect(() => {
    const check = () => setScrolls(document.documentElement.scrollHeight > innerHeight + 240)
    check()
    const ro = new ResizeObserver(check); ro.observe(document.body)
    return () => ro.disconnect()
  }, [])
  if (!scrolls) return null
  return (
    <motion.button
      type="button" aria-label={`${pct}% read, back to top`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 12, pointerEvents: show ? 'auto' : 'none' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group fixed bottom-5 right-5 z-[55] grid size-12 place-items-center rounded-full border border-line bg-ink/70 backdrop-blur-md transition-colors hover:border-paper/30 md:bottom-7 md:right-7 md:size-14">
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <defs>
          <linearGradient id={`ring-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-signal)" />
            <stop offset="1" stopColor="var(--color-mint)" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-paper)" strokeOpacity="0.08" strokeWidth="1.5" />
        <motion.circle cx="24" cy="24" r="20" fill="none" stroke={`url(#ring-${id})`} strokeWidth="1.5" strokeLinecap="round" style={{ strokeDasharray: dash }} />
      </svg>
      {/* the sword, pointing up and to the right; lit up to the reading position */}
      <svg viewBox="0 0 40 12" className="relative w-[62%] -rotate-45 overflow-visible" aria-hidden>
        <defs>
          <clipPath id={`lit-${id}`}><motion.rect x="0" y="-2" height="16" style={{ width: lit }} /></clipPath>
        </defs>
        <g fill="none" stroke="var(--color-paper)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.3">
          <path d={HILT} /><path d={BLADE} />
        </g>
        <g clipPath={`url(#lit-${id})`}>
          <path d={BLADE} fill="var(--color-paper)" fillOpacity="0.16" />
          <g fill="none" stroke="var(--color-paper)" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
            <path d={BLADE} />
          </g>
          <path d="M31 4.3C34.4 3.8 37.2 2.4 39.6 0.4" fill="none" stroke="var(--color-signal)" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M31 7.9C34 7.9 36.6 7.6 38.6 7.3" fill="none" stroke="var(--color-mint)" strokeWidth="1.1" strokeLinecap="round" />
        </g>
        <path d={HILT} fill="none" stroke="var(--color-paper)" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
      </svg>
      <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded border border-line bg-ink/80 px-2 py-1 font-mono text-[0.65rem] text-mute opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        {pct}% · top ↑
      </span>
    </motion.button>
  )
}
