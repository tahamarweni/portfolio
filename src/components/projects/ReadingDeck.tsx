'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { motion, type PanInfo } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export type Reading = {
  url: string; title: string; summary: string
  /** "Part 03", "Related post", "Related writeup" */
  label: string
  date: string; minutes: number
  cover?: { src: string; blurDataURL?: string }
}

const ease = [0.16, 1, 0.3, 1] as const
const DEPTH = 3 // cards visible behind the top one
const STEP = 24 // px each card behind sits lower

/**
 * A project's reading as one stack: the top card in full, the rest behind it fading with depth. Swipe or drag
 * the top card, use the arrows or ←/→, click a card peeking out behind, or a dot.
 */
export function ReadingDeck({ items }: { items: Reading[] }) {
  const n = items.length
  const [at, setAt] = useState(0)
  const dragged = useRef(false)
  const go = (k: number) => setAt(((k % n) + n) % n)

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1) }
  }
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -400) go(at + 1)
    else if (info.offset.x > 70 || info.velocity.x > 400) go(at - 1)
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Reading deck" tabIndex={0} onKeyDown={onKey}
      className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 focus-visible:ring-offset-8 focus-visible:ring-offset-ink">
      <div className="relative h-[30rem] sm:h-[27rem]" style={{ marginBottom: Math.min(DEPTH, n - 1) * STEP }}>
        {items.map((r, i) => {
          const d = (i - at + n) % n // 0 = top, 1…DEPTH behind, the last one has just left
          const left = d === n - 1 && n > DEPTH + 1
          const shown = d <= DEPTH
          return (
            <motion.div key={r.url} aria-hidden={d !== 0}
              className={cn('absolute inset-0', d === 0 ? (n > 1 && 'cursor-grab active:cursor-grabbing') : shown && 'cursor-pointer')}
              style={{ zIndex: n - d }}
              initial={false}
              animate={left
                ? { x: '-18%', y: 0, scale: 0.94, opacity: 0, rotate: -5 }
                : { x: 0, y: Math.min(d, DEPTH + 1) * STEP, scale: 1 - Math.min(d, DEPTH + 1) * 0.035, opacity: shown ? 1 - d * 0.22 : 0, rotate: 0 }}
              transition={{ duration: 0.6, ease }}
              drag={d === 0 && n > 1 ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.55}
              onDragStart={() => { dragged.current = true }}
              onDragEnd={(e, info) => { onDragEnd(e, info); setTimeout(() => { dragged.current = false }, 0) }}
              onClick={() => { if (d !== 0 && shown) go(i) }}>
              <Card r={r} front={d === 0} guard={dragged} />
            </motion.div>
          )
        })}
      </div>

      {n > 1 && (
        <div className="flex items-center justify-between gap-4">
          <button onClick={() => go(at - 1)} aria-label="Previous reading"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-mute transition hover:border-[var(--accent)] hover:text-paper">
            <ArrowLeft className="size-4" />
          </button>
          <div className="min-w-0 text-center" aria-live="polite">
            <div className="font-mono text-xs text-dim"><span className="text-[var(--accent-hi)]">{String(at + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}</div>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {items.map((r, i) => (
                <button key={r.url} onClick={() => go(i)} aria-label={`Show ${r.title}`} aria-current={i === at} className="group grid h-6 place-items-center px-0.5">
                  <span className={cn('block h-1.5 rounded-full transition-all duration-500', i === at ? 'w-6 bg-[var(--accent)]' : 'w-1.5 bg-line-2 group-hover:bg-mute')} />
                </button>
              ))}
            </div>
            <span className="sr-only">{items[at].title}</span>
          </div>
          <button onClick={() => go(at + 1)} aria-label="Next reading"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-mute transition hover:border-[var(--accent)] hover:text-paper">
            <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

function Card({ r, front, guard }: { r: Reading; front: boolean; guard: RefObject<boolean> }) {
  return (
    <article className={cn('relative flex h-full select-none flex-col overflow-hidden rounded-2xl border bg-ink-1 transition-[border-color,box-shadow] duration-500 sm:flex-row',
      front ? 'border-[var(--accent)]/40 shadow-[0_40px_80px_-45px_var(--accent)]' : 'border-line')}>
      <div className="relative h-44 shrink-0 overflow-hidden border-b border-line bg-ink sm:h-auto sm:w-[52%] sm:border-b-0 sm:border-r">
        {r.cover ? (
          <>
            {/* the whole sheet, never cropped, over a blurred wash of itself */}
            <Image src={r.cover.src} alt="" aria-hidden fill draggable={false} sizes="12rem" className="scale-125 object-cover opacity-50 blur-2xl saturate-150" />
            <Image src={r.cover.src} alt="" fill draggable={false} sizes="(min-width: 640px) 24rem, 100vw"
              placeholder={r.cover.blurDataURL ? 'blur' : 'empty'} blurDataURL={r.cover.blurDataURL} className="object-contain p-4 drop-shadow-[0_10px_24px_rgba(0,0,0,0.25)]" />
          </>
        ) : (
          <span aria-hidden className="absolute inset-0 [background:radial-gradient(120%_90%_at_100%_0%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_60%),repeating-linear-gradient(135deg,transparent_0_11px,color-mix(in_oklab,var(--accent)_9%,transparent)_11px_12px)]" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-6 md:p-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.7rem] uppercase tracking-widest">
          <span className="text-[var(--accent-hi)]">{r.label}</span>
          <span className="normal-case tracking-normal text-dim">{r.date} · {r.minutes} min</span>
        </div>
        <h3 className="mt-3 line-clamp-3 text-balance text-xl font-medium leading-snug text-paper md:text-2xl">{r.title}</h3>
        {r.summary && <p className="mt-3 line-clamp-4 text-pretty text-mute">{r.summary}</p>}
        <div className="mt-auto pt-5">
          <Link href={r.url} draggable={false} tabIndex={front ? 0 : -1}
            onClick={(e) => { if (guard.current) e.preventDefault() }}
            className="cursor-target inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-medium text-ink transition hover:brightness-110">
            Read it <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
