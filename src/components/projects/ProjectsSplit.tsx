'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Milestone, Stance } from '@/lib/site'
import { cn } from '@/lib/cn'

export type BuildCard = {
  slug: string; op: string; name: string; codename?: string; summary: string; stack: string[]
  status: 'active' | 'shipped' | 'classified'; stance: Stance; period?: string; image?: string; cover?: string; repo?: string; reads: number
}

const ease = [0.16, 1, 0.3, 1] as const
const KIND = { finding: 'Finding', research: 'Research', ranking: 'Ranking' } as const

/**
 * Two sides of the work, split by the site's copper-to-steel spine: what I found and achieved on the left
 * what I built and shared on the right. On a phone, a switch flips between them.
 */
export function ProjectsSplit({ milestones, builds }: { milestones: Milestone[]; builds: BuildCard[] }) {
  const [side, setSide] = useState<'milestones' | 'builds'>('milestones')
  const top = useRef<HTMLDivElement>(null)
  const flip = () => { setSide('builds'); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const tabs = [
    { key: 'milestones', label: 'Milestones & findings', n: milestones.length },
    { key: 'builds', label: 'Open source', n: builds.length },
  ] as const

  return (
    <div ref={top} className="scroll-mt-24">
      {/* phone: one side at a time */}
      <div role="tablist" aria-label="Projects side" className="sticky top-20 z-20 mx-auto mb-10 flex w-full max-w-md rounded-full border border-line bg-ink/85 p-1 backdrop-blur-md lg:hidden">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={side === t.key} onClick={() => setSide(t.key)}
            className={cn('relative min-h-11 flex-1 rounded-full px-3 text-sm font-medium transition', side === t.key ? 'text-ink' : 'text-mute')}>
            {side === t.key && <motion.span layoutId="side-pill" transition={{ duration: 0.45, ease }} className={cn('absolute inset-0 rounded-full', t.key === 'milestones' ? 'bg-signal' : 'bg-mint')} />}
            <span className="relative">{t.label.split(' & ')[0]} <span className="font-mono text-xs opacity-70">{t.n}</span></span>
          </button>
        ))}
      </div>

      <div className="relative grid gap-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        {/* the spine between the two sides */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[calc((100%_-_5rem)*0.425_+_2.5rem_-_0.5px)] hidden w-px bg-gradient-to-b from-signal/80 via-paper/15 to-mint/80 lg:block" />

        <section aria-labelledby="ms-title" data-stance="offense" className={cn(side !== 'milestones' && 'hidden', 'lg:block')}>
          <div>
            <SideHead id="ms-title" kicker="the record" title="Milestones & findings" n={milestones.length} />
            <ol className="relative mt-10 space-y-11 pl-8">
              <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-gradient-to-b from-[var(--accent)] via-line-2 to-transparent" />
              {milestones.map((m, i) => <Dispatch key={m.title} m={m} i={i} />)}
            </ol>
            <button onClick={flip} className="mt-12 inline-flex min-h-11 items-center gap-2 rounded-full border border-mint/50 bg-mint/[0.08] px-5 text-sm font-medium text-paper lg:hidden">
              Now the open source <span className="font-mono text-xs text-mint-hi">{builds.length}</span> <ArrowRight className="size-4 text-mint-hi" />
            </button>
          </div>
        </section>

        <section aria-labelledby="bd-title" data-stance="defense" className={cn(side !== 'builds' && 'hidden', 'lg:block')}>
          <SideHead id="bd-title" kicker="the workshop" title="Open Source Contributions" n={builds.length} align="right" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {builds.map((b, i) => <Build key={b.slug} b={b} i={i} />)}
          </div>
        </section>
      </div>
    </div>
  )
}

function SideHead({ id, kicker, title, n, align }: { id: string; kicker: string; title: string; n: number; align?: 'right' }) {
  return (
    <div className={cn(align === 'right' && 'lg:text-right')}>
      <div className={cn('label flex items-center gap-3', align === 'right' && 'lg:flex-row-reverse')}>
        <span className="h-px w-8 bg-[var(--accent)]" />{kicker}<span className="text-[var(--accent-hi)]">{String(n).padStart(2, '0')}</span>
      </div>
      <h2 id={id} data-nav-skip className="display mt-4 text-4xl leading-[1.02] text-paper xl:text-[2.75rem]">{title}</h2>
    </div>
  )
}

/** one entry on the record: a lit marker on the spine, the kind and when, the headline, one line */
function Dispatch({ m, i }: { m: Milestone; i: number }) {
  const body = (
    <>
      <div className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.16em]">
        <span className="text-[var(--accent-hi)]">{KIND[m.kind]}</span>
        <span className="text-dim">{m.when}</span>
        {m.latest && <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[0.62rem] text-ink">latest</span>}
      </div>
      <h3 className={cn('display mt-2 text-balance leading-[1.1] text-paper transition', m.latest ? 'text-[2.1rem] md:text-[2.5rem]' : 'text-2xl md:text-[1.75rem]', m.href && 'group-hover:text-[var(--accent-hi)]')}>{m.title}</h3>
      <p className="mt-2 max-w-md text-pretty text-mute">{m.line}</p>
      {m.href && <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-hi)]">{m.cta ?? 'open'} <ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></span>}
    </>
  )
  return (
    <motion.li initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.8, delay: i * 0.08, ease }} className="relative">
      <motion.span aria-hidden initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, duration: 0.5, ease }}
        className="absolute -left-8 top-1 grid size-[11px] place-items-center">
        {m.latest && <span className="absolute inset-0 animate-ping rounded-full bg-[var(--accent)] opacity-60" />}
        <span className={cn('relative size-[11px] rounded-full border-2 border-[var(--accent)]', m.latest ? 'bg-[var(--accent)] shadow-[0_0_14px_var(--accent)]' : 'bg-ink')} />
      </motion.span>
      {m.href ? <Link href={m.href} className="cursor-target group block">{body}</Link> : <div>{body}</div>}
    </motion.li>
  )
}

/** a build: a card whose glow follows the pointer, in its own side's colour */
function Build({ b, i }: { b: BuildCard; i: number }) {
  const glow = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.div data-stance={b.stance}
      initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.8, delay: (i % 2) * 0.08, ease }}>
      <Link href={`/projects/${b.slug}`} onPointerMove={glow}
        className="cursor-target group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-ink-1 transition duration-500 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-[0_30px_60px_-35px_var(--accent)]">
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-0 transition duration-500 group-hover:opacity-100 [background:radial-gradient(22rem_circle_at_var(--mx,50%)_var(--my,0%),color-mix(in_oklab,var(--accent)_16%,transparent),transparent_65%)]" />

        <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ink">
          {b.cover ? (
            <Image src={b.cover} alt="" fill sizes="(min-width: 1024px) 20rem, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
          ) : b.image ? (
            <Image src={b.image} alt="" fill sizes="(min-width: 1024px) 20rem, 100vw" className="object-contain p-5 opacity-85 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100" />
          ) : (
            <>
              <span aria-hidden className="absolute inset-0 [background:radial-gradient(120%_90%_at_100%_0%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_60%),repeating-linear-gradient(135deg,transparent_0_11px,color-mix(in_oklab,var(--accent)_9%,transparent)_11px_12px)]" />
              <span aria-hidden className="display absolute -bottom-5 right-3 text-[6.5rem] leading-none text-[var(--accent)] opacity-25 transition duration-700 group-hover:-translate-y-2 group-hover:opacity-40">{b.op.slice(3)}</span>
              {b.codename && <span className="absolute left-5 top-4 font-mono text-xs text-[var(--accent-hi)]">{b.codename}</span>}
            </>
          )}
        </div>

        <div className="relative flex flex-1 flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.7rem] uppercase tracking-widest">
            <span className="text-dim">{b.op}</span>
            <span className={cn('flex items-center gap-1.5', b.status === 'active' ? 'text-mint-hi' : 'text-mute')}>
              <span className={cn('size-1.5 rounded-full', b.status === 'active' ? 'animate-pulse bg-mint-hi' : 'bg-mute')} />{b.status}
            </span>
            <span className="text-[var(--accent-hi)]">{b.stance}</span>
            {b.repo && <span className="rounded-full border border-[var(--accent)]/60 px-2 py-0.5 normal-case tracking-normal text-[var(--accent-hi)]">open source ↗</span>}
          </div>
          {(b.image || b.cover) && b.codename && <div className="mt-3 font-mono text-xs text-[var(--accent-hi)]">{b.codename}</div>}
          <h3 className={cn('display text-balance text-[1.55rem] leading-[1.12] text-paper transition group-hover:text-[var(--accent-hi)]', (b.image || b.cover) && b.codename ? 'mt-1' : 'mt-3')}>{b.name}</h3>
          <p className="mt-2 line-clamp-3 text-pretty text-[0.95rem] text-mute">{b.summary}</p>
          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <span className="flex flex-wrap gap-1.5 font-mono text-[0.7rem] text-mute">
              {b.stack.slice(0, 3).map((s) => <span key={s} className="rounded-full bg-paper/[0.06] px-2 py-0.5">{s}</span>)}
              {b.reads > 0 && <span className="px-1 py-0.5 text-[var(--accent-hi)]">{b.reads} {b.reads === 1 ? 'read' : 'reads'}</span>}
            </span>
            <ArrowUpRight aria-hidden strokeWidth={1.75} className="size-5 shrink-0 text-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-hi)]" />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
