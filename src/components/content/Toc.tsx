'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

type Item = { title: string; url: string; items: Item[] }

const flat = (items: Item[], depth = 0): { title: string; url: string; depth: number }[] =>
  items.flatMap((i) => [{ title: i.title, url: i.url, depth }, ...flat(i.items, depth + 1)])

export function Toc({ toc }: { toc: Item[] }) {
  const items = useMemo(() => flat(toc), [toc])
  const [active, setActive] = useState<string>()
  const ref = useRef<HTMLElement>(null)
  // keep the current section in view inside the side bar's own scroll area (never scrolls the page)
  useEffect(() => {
    const nav = ref.current, box = nav?.closest<HTMLElement>('[data-toc-scroll]')
    const link = nav?.querySelector<HTMLElement>(`a[data-url="${CSS.escape(active ?? '')}"]`)
    if (!box || !link) return
    const top = box.scrollTop + link.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * 0.35
    box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }, [active])
  useEffect(() => {
    const els = items.map((i) => document.getElementById(decodeURIComponent(i.url.slice(1)))).filter((e): e is HTMLElement => !!e)
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (vis) setActive(`#${vis.target.id}`)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    els.forEach((e) => obs.observe(e))
    return () => obs.disconnect()
  }, [items])
  if (!items.length) return null
  return (
    <nav ref={ref} aria-label="Table of contents" className="text-sm">
      <div className="label mb-4">{'//'} contents</div>
      <ul className="space-y-1 border-l border-line">
        {items.map((i) => (
          <li key={i.url}>
            <a href={i.url} data-url={i.url} style={{ paddingLeft: `${0.9 + i.depth * 0.8}rem` }}
              className={cn('-ml-px block border-l py-1 pr-2 leading-snug transition',
                active === i.url ? 'border-[var(--accent)] text-paper' : 'border-transparent text-dim hover:text-mute')}>
              {i.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
