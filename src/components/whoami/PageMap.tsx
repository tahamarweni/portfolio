'use client'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ListTree, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export type MapItem = { id: string; label: string; sub?: boolean }

const ease = [0.22, 1, 0.36, 1] as const
/** the page's text column (Container: max-w-6xl with 24px inner padding) */
const COLUMN = 1152, PAD = 24

// how much empty margin there is to the left of the text column; decides how the index is shown
const onResize = (f: () => void) => { addEventListener('resize', f); return () => removeEventListener('resize', f) }
const gutter = () => Math.max(0, (innerWidth - COLUMN) / 2) + PAD
const useGutter = () => useSyncExternalStore(onResize, gutter, () => 0)

/**
 * The page index. Where the margin is wide, a quiet typographic index: a hairline with a node per
 * section, the line filling down to where you are, experiences as smaller nodes under "path". Where
 * the margin is narrow, just the line and its nodes; the labels float out when you reach for it. It is
 * placed by measuring the margin, so it never sits on the text. On phones, a contents button.
 */
export function PageMap({ items }: { items: MapItem[] }) {
  const [active, setActive] = useState(items[0]?.id)
  const [shown, setShown] = useState(false)
  const [sheet, setSheet] = useState(false)
  const g = useGutter()
  const mode = g >= 212 ? 'full' : g >= 48 ? 'rail' : 'none'
  const list = useRef<HTMLOListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (vis) setActive(vis.target.id)
      },
      { rootMargin: '-30% 0px -55% 0px' },
    )
    els.forEach((e) => obs.observe(e))
    const onScroll = () => setShown(window.scrollY > 320)
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    return () => { obs.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [items])

  // the line fills down to the current node
  useEffect(() => {
    const ol = list.current, f = fill.current
    const node = ol?.querySelector<HTMLElement>(`[data-node="${active}"]`)
    if (!ol || !f || !node) return
    const top = ol.getBoundingClientRect().top
    const r = node.getBoundingClientRect()
    f.style.height = `${r.top + r.height / 2 - top}px`
  }, [active, mode])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault(); setSheet(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }
  const at = items.findIndex((i) => i.id === active)

  const index = (rail: boolean) => (
    <ol ref={rail || mode === 'full' ? list : undefined} className="relative">
      {/* the hairline, and its fill */}
      <span aria-hidden className="absolute bottom-2 left-[3.5px] top-2 w-px bg-paper/[0.12]" />
      <span aria-hidden ref={rail || mode === 'full' ? fill : undefined} className="absolute left-[3.5px] top-2 w-px bg-gradient-to-b from-paper/20 to-paper/80 transition-[height] duration-700 ease-out" />
      {items.map((i, k) => {
        const here = k === at, past = k < at
        return (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={go(i.id)} aria-current={here ? 'location' : undefined} className="group/item relative flex items-center gap-3.5 py-[7px]">
              <span data-node={i.id} aria-hidden className="relative grid w-2 shrink-0 place-items-center">
                <span className={cn('rounded-full transition-all duration-500',
                  i.sub ? 'size-[5px]' : 'size-[8px]',
                  here ? 'bg-paper shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-paper)_8%,transparent),0_0_14px_color-mix(in_oklab,var(--color-paper)_55%,transparent)]'
                    : past ? 'bg-paper/55' : 'border border-paper/30 bg-ink group-hover/item:border-paper/70')} />
              </span>
              <span className={cn('whitespace-nowrap transition-all duration-300',
                i.sub ? 'text-[0.72rem]' : 'text-[0.8rem] tracking-[-0.005em]',
                here ? 'text-paper' : past ? 'text-paper/55' : 'text-paper/35 group-hover/item:text-paper/80',
                rail && 'pointer-events-none -translate-x-1 opacity-0 group-hover/rail:pointer-events-auto group-hover/rail:translate-x-0 group-hover/rail:opacity-100')}>
                {i.label}
              </span>
            </a>
          </li>
        )
      })}
    </ol>
  )

  return (
    <>
      {mode !== 'none' && (
        <nav aria-label="On this page"
          style={{ left: mode === 'full' ? Math.min(40, g - 196) : Math.max(12, g / 2 - 12) }}
          className={cn('group/rail fixed top-1/2 z-40 -translate-y-1/2 transition-[opacity,transform] duration-700', shown ? 'opacity-100' : 'pointer-events-none -translate-x-2 opacity-0')}>
          {mode === 'full' && (
            <div className="mb-5 flex items-baseline gap-3 pl-[1px] font-mono text-[0.75rem] uppercase tracking-[0.3em] text-paper/35">
              index <span className="tabular-nums tracking-normal text-paper/25">{String(Math.max(0, at) + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}</span>
            </div>
          )}
          {/* on a narrow margin the labels open over the page: one quiet panel behind them keeps the text readable */}
          {mode === 'rail' && <span aria-hidden className="pointer-events-none absolute -inset-x-4 -inset-y-3 -z-10 rounded-2xl border border-paper/[0.06] bg-ink/[0.9] opacity-0 shadow-[0_24px_60px_-20px_var(--shade)] backdrop-blur-xl transition-opacity duration-300 group-hover/rail:opacity-100" />}
          {index(mode === 'rail')}
        </nav>
      )}

      {/* phones and narrow windows: a contents button, and a sheet */}
      {mode === 'none' && (
        <div className={cn('fixed bottom-4 left-1/2 z-40 -translate-x-1/2 transition-opacity duration-500', shown ? 'opacity-100' : 'pointer-events-none opacity-0')}>
          <AnimatePresence>
            {sheet && (
              <motion.nav aria-label="On this page" initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }} transition={{ duration: 0.3, ease }}
                className="absolute bottom-14 left-1/2 -ml-32 w-64 origin-bottom rounded-2xl border border-paper/[0.08] bg-ink/[0.94] p-5 shadow-[0_24px_60px_-20px_var(--shade)] backdrop-blur-xl">
                <div className="mb-4 font-mono text-[0.75rem] uppercase tracking-[0.3em] text-paper/35">index</div>
                {index(false)}
              </motion.nav>
            )}
          </AnimatePresence>
          <button type="button" onClick={() => setSheet((v) => !v)} aria-expanded={sheet} aria-label={sheet ? 'Close contents' : 'Open contents'}
            className="flex h-11 items-center gap-2 rounded-full border border-paper/10 bg-ink/[0.85] pl-3.5 pr-4 text-[0.8rem] text-paper/80 shadow-[0_12px_30px_-12px_var(--shade)] backdrop-blur-xl">
            {sheet ? <X className="size-4" strokeWidth={1.6} /> : <ListTree className="size-4" strokeWidth={1.6} />}
            contents
          </button>
        </div>
      )}
    </>
  )
}
