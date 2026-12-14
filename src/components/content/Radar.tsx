'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Radar as RadarData } from '@/lib/radar'

const PERIOD = 16 // seconds per sweep: slow enough to sit in the corner of the eye
const S = 400, C = S / 2

/**
 * A slow radar: a soft sweep turns once every 16s, each dot brightens as it passes and settles again,
 * and one caption line names what it just found. Hovering a dot names it; clicking opens it.
 * In focus mode or with reduced motion it holds still.
 */
export function Radar({ data }: { data: RadarData }) {
  const router = useRouter()
  const sweep = useRef<HTMLDivElement>(null)
  const n = data.items.length
  const rings = Math.max(1, data.rings.length)
  const radius = (ring: number) => C * (0.42 + (0.48 * (ring + 0.5)) / rings)
  const angle = (i: number) => (i / Math.max(1, n)) * 360
  const [found, setFound] = useState(n - 1)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = sweep.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      const t = el.getAnimations()[0]?.currentTime
      if (typeof t !== 'number') return
      const a = ((t / 1000) % PERIOD) / PERIOD * 360
      let k = n - 1
      for (let i = 0; i < n; i++) if (angle(i) <= a) k = i
      setFound(k)
    }, 250)
    return () => clearInterval(id)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n])

  const shown = data.items[hover ?? found]
  const ringStep = (C * 0.48) / rings

  return (
    <div className="radar mx-auto w-full max-w-[19rem] md:max-w-[25rem]" style={{ ['--period' as string]: `${PERIOD}s` }}>
      <div className="relative aspect-square">
        {/* the sweep: a soft wedge of the page accent, turning */}
        <div ref={sweep} aria-hidden className="radar-sweep absolute inset-[5%] rounded-full"
          style={{ background: 'conic-gradient(from 0deg, transparent 0deg 290deg, color-mix(in oklab, var(--accent) 13%, transparent) 360deg)' }} />
        <svg viewBox={`0 0 ${S} ${S}`} className="absolute inset-0 size-full overflow-visible">
          {/* rings and a cross, all hairline */}
          {Array.from({ length: rings + 1 }, (_, r) => (
            <circle key={r} cx={C} cy={C} r={C * 0.42 + r * ringStep} fill="none" stroke="currentColor" className="text-paper/[0.07]" />
          ))}
          <path d={`M${C} ${C * 0.1}V${C * 0.58}M${C} ${S - C * 0.1}V${S - C * 0.58}M${C * 0.1} ${C}H${C * 0.58}M${S - C * 0.1} ${C}H${S - C * 0.58}`} stroke="currentColor" className="text-paper/[0.05]" />
          {data.items.map((it, i) => {
            const a = (angle(i) - 90) * (Math.PI / 180), r = radius(it.ring)
            const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r
            const delay = `${(angle(i) / 360) * PERIOD - PERIOD}s`
            const on = hover === i
            return (
              <a key={it.href + i} href={it.href} aria-label={it.title}
                onClick={(e) => { e.preventDefault(); router.push(it.href) }}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                className="cursor-target outline-none">
                <circle cx={x} cy={y} r={14} fill="transparent" />
                <circle cx={x} cy={y} r={on ? 11 : 9} fill={it.color} className="radar-halo" style={{ animationDelay: delay, opacity: on ? 0.3 : undefined }} />
                <circle cx={x} cy={y} r={on ? 4.5 : 3.2} fill={it.color} className="radar-dot transition-[r] duration-300" style={{ animationDelay: delay, opacity: on ? 1 : undefined }} />
              </a>
            )
          })}
        </svg>
        {/* the count, in the eye of it */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="display text-6xl leading-none text-paper md:text-7xl">{data.count}</div>
            <div className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-dim">{data.noun}</div>
          </div>
        </div>
      </div>
      {/* one line: what the sweep (or the cursor) is on */}
      <div className="mt-2 h-10 text-center" aria-live="off">
        {shown && (
          <div key={hover ?? found} className="radar-caption">
            <div className="truncate text-sm text-paper/85">{shown.title}</div>
            <div className="mt-0.5 font-mono text-[0.62rem] uppercase tracking-[0.18em]" style={{ color: shown.color }}>{shown.meta}</div>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
        <span className="text-paper/25">rings</span>
        {data.rings.map((r) => <span key={r.label} className="flex items-center gap-1.5"><span className="size-1 rounded-full" style={{ background: r.color }} />{r.label}</span>)}
      </div>
    </div>
  )
}
