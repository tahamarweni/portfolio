'use client'
import Image from 'next/image'
import { useId, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { cn } from '@/lib/cn'
import { StackTags } from '@/components/ui/StackTags'

export type PathEntry = {
  period: string
  title: string
  subtitle: string
  stance: 'offense' | 'defense' | 'neutral'
  kind: 'education' | 'work'
  headline?: string
  points: string[]
  stack?: string[]
  image?: string
  links?: { label: string; href: string }[]
}

/**
 * The path, drawn as Dhu al-Fiqar standing upright in fine line: hilt at the start, light running
 * down the edge as you scroll, and the forked tip at the present, splitting into the two stances.
 */
export function BladeTimeline({ entries }: { entries: PathEntry[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] })
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <div ref={ref} className="relative pb-48">
      {/* hilt, line-drawn: ring, pommel, ringed grip, crescent guard swept toward the blade */}
      <svg viewBox="0 0 40 92" className="absolute left-[18px] top-0 w-[34px] -translate-x-1/2 overflow-visible md:left-1/2 md:w-[40px]" aria-hidden
        fill="none" stroke="var(--color-paper)" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="5" r="3.4" strokeWidth="0.9" opacity="0.45" />
        <path d="M16.4 18 C15 14.4 16.6 10.8 20 9.6 C23.4 10.8 25 14.4 23.6 18" strokeWidth="1" opacity="0.6" />
        <path d="M17.2 18 V62 M22.8 18 V62" strokeWidth="0.9" opacity="0.55" />
        {[26, 34, 42, 50, 58].map((y) => <path key={y} d={`M17.2 ${y} H22.8`} strokeWidth="0.6" opacity="0.28" />)}
        <path d="M1.5 75.5 C8 67.5 32 67.5 38.5 75.5" strokeWidth="1.3" opacity="0.8" />
        <path d="M6 72.5 C12 69 28 69 34 72.5" strokeWidth="0.6" opacity="0.3" />
        <path d="M20 65 L23.4 70 L20 75 L16.6 70 Z" strokeWidth="0.9" opacity="0.85" />
        <circle cx="20" cy="70" r="0.9" fill="var(--color-paper)" stroke="none" />
        <path d="M16 75.5 L20 84 L24 75.5" strokeWidth="0.8" opacity="0.5" />
      </svg>

      {/* blade: spine and edge as hairlines; light runs down the edge as you scroll */}
      <div className="absolute bottom-[110px] left-[18px] top-[70px] w-2 -translate-x-1/2 md:bottom-[120px] md:left-1/2 md:top-[82px]">
        <div className="absolute inset-0 bg-gradient-to-b from-paper/[0.03] to-paper/[0.07]" />
        <div className="absolute inset-y-0 left-0 w-px bg-paper/20" />
        <div className="absolute inset-y-0 right-0 w-px bg-paper/35" />
        <div className="absolute inset-y-0 left-[45%] w-px bg-paper/10" />
        <motion.div style={{ height: fill }} className="absolute inset-x-0 top-0">
          <div className="absolute inset-0 bg-gradient-to-b from-paper/0 to-paper/[0.12]" />
          <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-paper/40 to-paper shadow-[0_0_8px_color-mix(in_oklab,var(--color-paper)_60%,transparent)]" />
          <div className="absolute -bottom-1 right-[-3px] size-[7px] rounded-full bg-paper shadow-[0_0_14px_3px_color-mix(in_oklab,var(--color-paper)_55%,transparent)]" />
        </motion.div>
      </div>

      {/* the split tip at the present: the offense point runs longer than the defense point */}
      <ForkedTip className="absolute bottom-0 left-[18px] h-[110px] w-[120px] -translate-x-1/2 md:hidden" view="90 0 120 110" />
      <ForkedTip className="absolute bottom-0 left-1/2 hidden h-[120px] w-[300px] -translate-x-1/2 md:block" view="0 0 300 120" />

      <ol className="relative space-y-14 overflow-x-clip pt-32 md:space-y-20">
        {entries.map((e, i) => {
          const right = i % 2 === 1
          return (
            <li key={e.title} id={`path-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`} data-stance={e.stance} className="relative grid scroll-mt-32 md:grid-cols-2 md:gap-20">
              <span className="absolute left-[18px] top-6 z-10 grid size-4 -translate-x-1/2 rotate-45 place-items-center border border-[var(--accent)] bg-ink md:left-1/2">
                <span className="size-1 bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
              </span>
              <motion.article
                initial={{ opacity: 0, x: right ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={cn('ml-12 md:ml-0', right ? 'md:col-start-2' : 'md:text-right')}>
                <div className={cn('flex flex-wrap items-center gap-3 font-mono text-xs', !right && 'md:justify-end')}>
                  <span className="text-paper/80">{e.period}</span>
                  <span className="uppercase tracking-[0.2em] text-[var(--accent-hi)]">{e.kind === 'education' ? 'training' : e.stance === 'neutral' ? 'both edges' : e.stance}</span>
                </div>
                <h3 className="display mt-3 text-3xl leading-tight text-paper md:text-4xl">{e.title}</h3>
                <div className="mt-1 text-mute">{e.subtitle}</div>
                {e.headline && <p className="mt-4 text-lg text-[var(--accent-hi)]">{e.headline}</p>}
                {e.points.length > 0 && (
                  <ul className={cn('mt-5 max-w-xl space-y-3 text-left text-[0.92rem] leading-relaxed text-paper/70', !right && 'md:ml-auto')}>
                    {e.points.map((p) => (
                      <li key={p} className="relative pl-6">
                        <span aria-hidden className="absolute left-0.5 top-[0.6em] size-[7px] rotate-45 border border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_35%,transparent)]" />
                        <Marked text={p} />
                      </li>
                    ))}
                  </ul>
                )}
                {e.image && (
                  <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-md border border-line bg-ink-1">
                    <Image src={e.image} alt={e.title} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-contain p-3" />
                  </div>
                )}
                {!!e.stack?.length && <StackTags items={e.stack} align={right ? 'start' : 'end'} className="mt-5" />}
                {!!e.links?.length && (
                  <div className={cn('mt-3 flex flex-wrap gap-x-4 font-mono text-[0.75rem]', !right && 'md:justify-end')}>
                    {e.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="cursor-target text-[var(--accent-hi)] hover:underline">{l.label} ↗</a>)}
                  </div>
                )}
              </motion.article>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** `**lead**` reads as the line's headline; `==term==` gets a highlighter stroke in the entry's accent. */
function Marked({ text }: { text: string }) {
  const terms = (t: string, k: string) =>
    t.split(/==(.+?)==/g).map((part, i) =>
      i % 2 ? (
        <mark key={k + i} className="rounded-[2px] bg-transparent bg-[linear-gradient(transparent_58%,color-mix(in_oklab,var(--accent)_30%,transparent)_58%)] px-0.5 text-paper">{part}</mark>
      ) : part,
    )
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? <strong key={i} className="font-medium text-paper">{terms(part, `b${i}-`)}</strong> : terms(part, `t${i}-`),
      )}
    </>
  )
}

/**
 * The forked tip, in px units with the blade (8 wide) entering at x 146–154 on top. The left prong (offense)
 * is the longer, curving out to y 104; the right (defense) stops short at y 86. Steel shades from the spine
 * (left) to the polished edge (right), with a bevel line along the edge.
 */
function ForkedTip({ className, view }: { className?: string; view: string }) {
  const id = useId().replace(/[:«»]/g, '')
  const SHAPE = 'M146 0 C146 38 142 70 128 104 C137 88 145 72 149.2 58 C152 66 156 76 163 86 C158 66 154 40 154 0 Z'
  return (
    <svg viewBox={view} className={className} overflow="visible" aria-hidden>
      <defs>
        <linearGradient id={`st-${id}`} x1="0" y1="0" x2="1" y2="0" >
          <stop offset="0" stopColor="#2a3047" />
          <stop offset="0.55" stopColor="#58637f" />
          <stop offset="1" stopColor="#dfe5f4" />
        </linearGradient>
        <linearGradient id={`fade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`in-${id}`} x1="0" y1="0" x2="0" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`mk-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="130"><rect width="300" height="130" fill={`url(#in-${id})`} /></mask>
        <filter id={`gl-${id}`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {/* glow at both points */}
      <circle cx="128" cy="104" r="9" fill="var(--color-signal)" opacity="0.45" filter={`url(#gl-${id})`} />
      <circle cx="163" cy="86" r="8" fill="var(--color-mint)" opacity="0.45" filter={`url(#gl-${id})`} />
      {/* steel */}
      <g mask={`url(#mk-${id})`}>
        <path d={SHAPE} fill={`url(#st-${id})`} opacity="0.55" />
        <path d={SHAPE} fill={`url(#fade-${id})`} />
      </g>
      {/* bevel: the polished edge catches light along each prong */}
      <path d="M152.6 0 C152.6 36 150 56 149.4 60" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.7" />
      <path d="M151.4 64 C154 72 157.4 78 161 83.5" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="0.7" />
      <path d="M147.2 60 C143 74 137 88 130.4 100.6" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.6" />
      {/* outline */}
      <path d={SHAPE.replace(' Z', '')} fill="none" stroke="var(--color-paper)" strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
      {/* the two edges */}
      <path d="M144.6 46 C143 66 138 84 128 104" fill="none" stroke="var(--color-signal)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M155 50 C156.6 64 159 75 163 86" fill="none" stroke="var(--color-mint)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
