'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export type BlogPost = {
  slug: string; url: string; title: string; summary: string; date: string; iso: string; minutes: number
  topic: string; topicTitle: string; color: string; stance: string
  series?: string; seriesTitle?: string; part?: string
  cover?: { src: string; blur?: string }
  text: string
}
export type BlogSeries = { slug: string; title: string; url: string; summary: string; topic: string; topicTitle: string; color: string; parts: string[] }

function Cover({ p, sizes, priority, className }: { p: BlogPost; sizes: string; priority?: boolean; className?: string }) {
  return p.cover ? (
    <Image src={p.cover.src} alt="" fill sizes={sizes} priority={priority} placeholder={p.cover.blur ? 'blur' : 'empty'} blurDataURL={p.cover.blur}
      className={cn('object-cover', className)} />
  ) : <div className="grid h-full place-items-center font-mono text-xs text-dim">&gt;_</div>
}

const Dot = ({ color, glow }: { color: string; glow?: boolean }) => (
  <span className="size-2 shrink-0 rounded-full" style={{ background: color, boxShadow: glow ? `0 0 10px ${color}` : undefined }} />
)

/** section opener: a small mono kicker over an italic display title */
export function Opener({ kicker, title, color, aside }: { kicker: string; title: string; color?: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.2em] text-dim">
          <span className="h-px w-8" style={{ background: color ?? 'var(--color-line-2)' }} />{kicker}
        </div>
        <h2 className="display mt-2 text-3xl text-paper md:text-4xl">{title}</h2>
      </div>
      {aside}
    </div>
  )
}

/** the newest post, as the front-page story */
export function Lead({ p }: { p: BlogPost }) {
  return (
    <Link href={p.url} data-stance={p.stance} className="cursor-target group relative grid overflow-hidden rounded-xl border border-line bg-ink-1 transition-colors duration-500 hover:border-line-2 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ink-2 lg:aspect-auto lg:min-h-[19rem] lg:border-b-0 lg:border-r">
        {/* the whole sheet, never cropped: a blurred wash of it fills whatever height the text needs */}
        <div aria-hidden className="absolute inset-0 hidden scale-125 blur-2xl lg:block"><Cover p={p} sizes="8rem" /></div>
        <div className="absolute inset-0 lg:inset-y-0 lg:my-auto lg:h-auto lg:aspect-[16/9]">
          <Cover p={p} sizes="(min-width: 1024px) 34rem, 100vw" priority className="transition duration-[1.2s] group-hover:scale-[1.035]" />
        </div>
      </div>
      <div className="flex flex-col p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.75rem] uppercase tracking-[0.16em]">
          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full opacity-60" style={{ background: p.color }} /><span className="relative size-2 rounded-full" style={{ background: p.color }} /></span>
          <span className="text-paper">newest</span>
          <span className="text-dim">{p.topicTitle}</span>
        </div>
        {p.seriesTitle && (
          <div className="mt-5 font-mono text-[0.75rem] text-mute">
            <span style={{ color: p.color }}>part {p.part}</span> of {p.seriesTitle}
          </div>
        )}
        <h3 className="display mt-2 text-balance text-[1.85rem] leading-[1.1] text-paper md:text-[2.05rem]">{p.title}</h3>
        {p.summary && <p className="mt-4 line-clamp-4 text-pretty text-mute">{p.summary}</p>}
        <div className="mt-auto flex items-center justify-between gap-4 pt-7 font-mono text-[0.75rem] text-dim">
          <span><time dateTime={p.iso}>{p.date}</time> · {p.minutes} min</span>
          <span className="inline-flex items-center gap-1.5 text-paper">read it <ArrowUpRight className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: p.color }} /></span>
        </div>
      </div>
    </Link>
  )
}

/** a series as a volume: its covers stacked like sheets; hover a part number and that sheet comes to the front */
export function Volume({ s, byslug, onFocus }: { s: BlogSeries; byslug: Record<string, BlogPost>; onFocus: () => void }) {
  const parts = s.parts.map((slug) => byslug[slug]).filter(Boolean)
  const [front, setFront] = useState(0)
  const n = parts.length
  const cur = parts[front]
  const ghosts = Math.max(0, 3 - n)

  return (
    <article className="group/vol relative flex min-w-0 flex-col">
      <button type="button" onClick={onFocus} aria-label={`Show the ${s.title} series`} className="relative block w-full pt-7 text-left">
        {/* blank sheets behind short series, so every volume has the same depth */}
        {Array.from({ length: ghosts }, (_, g) => {
          const d = n + g
          return <span key={g} aria-hidden className="absolute inset-x-0 bottom-0 aspect-[16/9] rounded-lg border border-line bg-ink-1 transition-transform duration-500"
            style={{ transform: `translateY(${-d * 12}px) scale(${1 - d * 0.045})`, opacity: 0.9 - d * 0.2, zIndex: 10 - d }} />
        })}
        <div className="relative aspect-[16/9]">
          {parts.map((p, i) => {
            const d = (i - front + n) % n
            return (
              <motion.div key={p.slug} aria-hidden={d !== 0} className="absolute inset-0 overflow-hidden rounded-lg border border-line bg-ink-2 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)]"
                initial={false}
                animate={{ y: d > 2 ? -36 : -d * 12, scale: 1 - Math.min(d, 3) * 0.045, opacity: d > 2 ? 0 : 1 - d * 0.18 }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                style={{ zIndex: 20 - d, transformOrigin: '50% 0%' }}>
                <Cover p={p} sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" className="transition duration-700 group-hover/vol:scale-[1.02]" />
                {d !== 0 && <span className="absolute inset-0 bg-ink/25" />}
              </motion.div>
            )
          })}
          <span className="absolute left-3 top-3 z-30 rounded-sm bg-ink/85 px-2 py-1 font-mono text-[0.75rem] uppercase tracking-widest text-paper backdrop-blur">
            {n} {n === 1 ? 'part' : 'parts'}
          </span>
        </div>
      </button>

      <div className="mt-5 flex items-center gap-2.5 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-dim">
        <Dot color={s.color} />{s.topicTitle}
      </div>
      <h3 className="display mt-1.5 text-[1.7rem] leading-tight text-paper">
        <button type="button" onClick={onFocus} className="text-left transition hover:text-[var(--accent-hi)]" data-stance={cur?.stance}>{s.title}</button>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm text-mute">{s.summary}</p>

      {/* the spine: one stop per part; hovering one brings its sheet forward, clicking opens it */}
      <div className="mt-5" onMouseLeave={() => setFront(0)}>
        <div className="flex flex-wrap gap-1.5">
          {parts.map((p, i) => (
            <Link key={p.slug} href={p.url} onMouseEnter={() => setFront(i)} onFocus={() => setFront(i)} aria-label={`Part ${p.part}: ${p.title}`}
              className={cn('grid h-8 min-w-10 place-items-center rounded-full border px-2.5 font-mono text-[0.75rem] transition',
                i === front ? 'border-transparent text-ink' : 'border-line text-mute hover:text-paper')}
              style={i === front ? { background: s.color } : undefined}>
              {p.part}
            </Link>
          ))}
        </div>
        <div className="mt-3 min-h-[2.75rem] text-sm leading-snug">
          {cur && (
            <motion.div key={cur.slug} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <span className="text-paper">{cur.title}</span>
              <span className="ml-2 font-mono text-[0.75rem] text-dim">{cur.minutes} min</span>
            </motion.div>
          )}
        </div>
      </div>
    </article>
  )
}

/** a single post as a cover card; `wide` lays it out side by side */
export function Tile({ p, wide, inSeries }: { p: BlogPost; wide?: boolean; inSeries?: boolean }) {
  return (
    <Link href={p.url} data-stance={p.stance}
      className={cn('cursor-target group flex min-w-0 overflow-hidden rounded-lg border border-line bg-ink-1 transition-colors duration-500 hover:border-line-2',
        wide ? 'flex-col sm:flex-row' : 'flex-col')}>
      <div className={cn('relative aspect-[16/9] shrink-0 overflow-hidden bg-ink-2', wide ? 'border-b border-line sm:w-[46%] sm:border-b-0 sm:border-r' : 'border-b border-line')}>
        <Cover p={p} sizes={wide ? '(min-width: 640px) 26rem, 100vw' : '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw'} className="transition duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-dim">
          {inSeries ? <span style={{ color: p.color }}>part {p.part}</span>
            : <><span className="inline-flex items-center gap-2"><Dot color={p.color} />{p.topicTitle}</span>
              {p.part && <span style={{ color: p.color }}>part {p.part}</span>}</>}
        </div>
        <h3 className="mt-2.5 text-pretty text-lg font-medium leading-snug text-paper transition group-hover:text-[var(--accent-hi)]">{p.title}</h3>
        {p.summary && <p className="mt-1.5 line-clamp-2 text-sm text-mute">{p.summary}</p>}
        <div className="mt-auto pt-4 font-mono text-[0.75rem] text-dim"><time dateTime={p.iso}>{p.date}</time> · {p.minutes} min</div>
      </div>
    </Link>
  )
}

/** a series opened up: its parts in order along a rail */
export function Path({ s, byslug, slugs }: { s: BlogSeries; byslug: Record<string, BlogPost>; slugs: string[] }) {
  const parts = slugs.map((slug) => byslug[slug]).filter(Boolean)
  return (
    <ol className="relative">
      <span aria-hidden className="absolute bottom-6 left-[1.2rem] top-6 w-px" style={{ background: `linear-gradient(${s.color}, color-mix(in srgb, ${s.color} 10%, transparent))` }} />
      {parts.map((p, i) => (
        <motion.li key={p.slug} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.4, delay: Math.min(i, 4) * 0.04 }}
          className="relative grid grid-cols-[2.4rem_minmax(0,1fr)] gap-4 pb-6 last:pb-0 sm:gap-6">
          <span className="relative z-10 mt-4 grid size-10 place-items-center rounded-full border bg-ink font-mono text-[0.75rem] text-paper" style={{ borderColor: s.color }}>{p.part}</span>
          <Tile p={p} wide inSeries />
        </motion.li>
      ))}
    </ol>
  )
}
