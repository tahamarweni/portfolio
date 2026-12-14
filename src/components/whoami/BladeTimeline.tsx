'use client'
import Image from 'next/image'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { cn } from '@/lib/cn'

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
 * The path, drawn as Dhu al-Fiqar standing upright: hilt at the start, light travelling
 * down the blade as you scroll, and the forked tip at the present, splitting into the two stances.
 */
export function BladeTimeline({ entries }: { entries: PathEntry[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] })
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <div ref={ref} className="relative pb-40">
      {/* hilt */}
      <svg viewBox="0 0 64 96" className="absolute left-[3px] top-0 w-[44px] md:left-1/2 md:-translate-x-1/2 md:w-[64px]" aria-hidden>
        <circle cx="32" cy="10" r="7" fill="#2a2724" stroke="#bdb6ae" strokeWidth="1.5" />
        <rect x="27" y="17" width="10" height="58" rx="2" fill="#1c1a19" stroke="#6f6a65" />
        {[24, 34, 44, 54, 64].map((y) => <path key={y} d={`M27 ${y} L37 ${y + 6}`} stroke="#6f6a65" strokeWidth="1.2" />)}
        <path fill="#bdb6ae" d="M32 75 C14 79 8 87 5 94 L9 96 C13 90 21 86 32 86 C43 86 51 90 55 96 L59 94 C56 87 50 79 32 75 Z" />
      </svg>

      {/* blade */}
      <div className="absolute bottom-[5rem] left-[18px] top-[62px] w-[14px] -translate-x-1/2 md:left-1/2 md:top-[90px]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#5d5954] via-[#ece6df] to-[#5d5954] opacity-60" />
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#6f6a65]" />
        <motion.div style={{ height: fill }} className="absolute inset-x-0 top-0 bg-gradient-to-b from-transparent via-paper to-paper shadow-[0_0_24px_rgba(247,242,238,.55)]" />
      </div>

      {/* forked tip at the present */}
      <svg viewBox="0 0 32 80" className="absolute bottom-0 left-[3px] h-[5.2rem] w-[30px] md:left-1/2 md:-translate-x-1/2" aria-hidden>
        <path fill="var(--color-signal)" d="M8.5 0 L16 0 L16 30 L1 79 Z" />
        <path fill="var(--color-mint)" d="M16 0 L23.5 0 L31 79 L16 30 Z" />
      </svg>
      <div className="absolute bottom-6 left-14 flex gap-6 font-mono text-[0.65rem] uppercase tracking-[0.25em] md:left-1/2 md:-translate-x-1/2 md:gap-28">
        <span className="text-signal-hi md:-translate-x-6">← offense</span>
        <span className="text-mint-hi">defense →</span>
      </div>

      <ol className="relative space-y-14 pt-32 md:space-y-20">
        {entries.map((e, i) => {
          const right = i % 2 === 1
          return (
            <li key={e.title} data-stance={e.stance} className="relative grid md:grid-cols-2 md:gap-20">
              <span className="absolute left-[18px] top-6 z-10 grid size-5 -translate-x-1/2 place-items-center rounded-full border border-[var(--accent)] bg-ink md:left-1/2">
                <span className="size-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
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
                  <ul className={cn('mt-4 space-y-2 text-sm leading-relaxed text-paper/75', !right && 'md:ml-auto')}>
                    {e.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                )}
                {e.image && (
                  <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-md border border-line bg-ink-1">
                    <Image src={e.image} alt={e.title} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-contain p-3" />
                  </div>
                )}
                {(e.stack?.length || e.links?.length) && (
                  <div className={cn('mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.7rem] text-dim', !right && 'md:justify-end')}>
                    {e.stack?.map((s) => <span key={s}>{s}</span>)}
                    {e.links?.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-[var(--accent-hi)] hover:underline">{l.label} ↗</a>)}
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
