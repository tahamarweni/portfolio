'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ListTree, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export type MapItem = { id: string; label: string; sub?: boolean }

const ease = [0.22, 1, 0.36, 1] as const

/**
 * What's on this page, as a side bar in the same style as a writeup's contents. On wide screens it sits
 * open on the left; on laptop widths it folds to a column of ticks that opens when you reach for it; on a
 * phone it's a small "contents" button. The section in view is lit, and every entry jumps straight to it.
 */
export function PageMap({ items }: { items: MapItem[] }) {
  const [active, setActive] = useState(items[0]?.id)
  const [shown, setShown] = useState(false)
  const [sheet, setSheet] = useState(false)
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

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault(); setSheet(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }
  // a parent section stays lit while you're inside one of its entries
  const parentOf = (id: string) => { let p = ''; for (const i of items) { if (!i.sub) p = i.id; if (i.id === id) return p } return '' }
  const isOn = (i: MapItem) => active === i.id || (!i.sub && parentOf(active ?? '') === i.id)

  const list = (folded: boolean) => (
    <ul className="relative border-l border-line">
      {items.map((i) => {
        const on = isOn(i), here = active === i.id
        return (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={go(i.id)} aria-current={here ? 'location' : undefined}
              className={cn('-ml-px flex items-center gap-2.5 border-l py-1.5 text-sm leading-snug transition',
                i.sub ? 'pl-3' : 'pl-3',
                here ? 'border-paper text-paper' : on ? 'border-paper/30 text-paper/80' : 'border-transparent text-dim hover:text-mute')}>
              {/* a tick per entry: the folded rail reads as a ruler of the page */}
              <span aria-hidden className={cn('h-px shrink-0 transition-all duration-300', i.sub ? 'ml-2 w-1.5' : 'w-3', here ? 'w-4 bg-paper' : on ? 'bg-paper/50' : 'bg-paper/25')} />
              <span className={cn('whitespace-nowrap transition-opacity duration-300', i.sub && 'text-[0.8rem]', folded && 'opacity-0 group-hover/map:opacity-100 min-[1440px]:opacity-100')}>{i.label}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      {/* laptop and up: the side bar (folded to ticks below 1440, open above) */}
      <nav aria-label="On this page"
        className={cn('group/map fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block', 'transition-[opacity,transform] duration-500', shown ? 'opacity-100' : 'pointer-events-none -translate-x-3 opacity-0')}>
        <div className="w-12 overflow-hidden rounded-xl border border-transparent p-3 transition-[width,background-color,border-color] duration-500 group-hover/map:w-56 group-hover/map:border-line group-hover/map:bg-ink/85 group-hover/map:backdrop-blur-xl min-[1440px]:w-52 min-[1440px]:border-line min-[1440px]:bg-ink/60 min-[1440px]:backdrop-blur-xl">
          <div className="label mb-4 whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover/map:opacity-100 min-[1440px]:opacity-100">{'//'} on this page</div>
          {list(true)}
        </div>
      </nav>

      {/* phones and tablets: a contents button, and a sheet */}
      <div className={cn('fixed bottom-4 left-1/2 z-40 -translate-x-1/2 transition-opacity duration-500 lg:hidden', shown ? 'opacity-100' : 'pointer-events-none opacity-0')}>
        <AnimatePresence>
          {sheet && (
            <motion.nav aria-label="On this page" initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }} transition={{ duration: 0.3, ease }}
              className="absolute bottom-14 left-1/2 -ml-32 w-64 origin-bottom rounded-2xl border border-line bg-ink/95 p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,1)] backdrop-blur-xl">
              <div className="label mb-4">{'//'} on this page</div>
              {list(false)}
            </motion.nav>
          )}
        </AnimatePresence>
        <button type="button" onClick={() => setSheet((v) => !v)} aria-expanded={sheet} aria-label={sheet ? 'Close contents' : 'Open contents'}
          className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-ink/85 pl-3.5 pr-4 text-[0.8rem] text-paper/80 shadow-[0_12px_30px_-12px_rgba(0,0,0,1)] backdrop-blur-xl">
          {sheet ? <X className="size-4" strokeWidth={1.6} /> : <ListTree className="size-4" strokeWidth={1.6} />}
          contents
        </button>
      </div>
    </>
  )
}
