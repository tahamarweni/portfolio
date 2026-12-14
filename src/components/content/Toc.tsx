'use client'
import { useEffect, useMemo, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/cn'
import { ZulfiqarTip } from '@/components/brand/Zulfiqar'

type Item = { title: string; url: string; items: Item[] }

const flat = (items: Item[], depth = 0): { title: string; url: string; depth: number }[] =>
  items.flatMap((i) => [{ title: i.title, url: i.url, depth }, ...flat(i.items, depth + 1)])

export function Toc({ toc }: { toc: Item[] }) {
  const items = useMemo(() => flat(toc), [toc])
  const [active, setActive] = useState<string>()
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
    <nav aria-label="Table of contents" className="text-sm">
      <div className="label mb-4">{'//'} contents</div>
      <ul className="space-y-1 border-l border-line">
        {items.map((i) => (
          <li key={i.url}>
            <a href={i.url} style={{ paddingLeft: `${0.9 + i.depth * 0.8}rem` }}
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

export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  const width = useTransform(p, (v) => `${v * 100}%`)
  // a blade that grows as you read, with Zulfiqar's forked tip at its head
  return (
    <motion.div style={{ width }} className="fixed left-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-transparent via-paper/60 to-paper/90 shadow-[0_0_10px_rgba(247,242,238,.4)]">
      <ZulfiqarTip className="absolute -right-[22px] -top-[3.5px] h-[10px] w-[24px]" />
    </motion.div>
  )
}
