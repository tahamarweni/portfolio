'use client'
import { useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { Lead, Opener, Path, Tile, Volume, type BlogPost, type BlogSeries } from './BlogFront'

export type BlogTopic = { slug: string; title: string; summary: string; color: string; count: number }
export type { BlogSeries, BlogPost }

// selection lives in the URL hash: #<topic> or #series/<slug>, so filtered views are linkable
const subscribe = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }
const scrollUp = () => document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const readHash = () => decodeURIComponent(window.location.hash.slice(1))
function select(h: string) {
  if (h) window.location.hash = h
  else { history.pushState(null, '', window.location.pathname); window.dispatchEvent(new HashChangeEvent('hashchange')) }
}

function Side({ h, hash, onPick, color, label, count, sub }: { h: string; hash: string; onPick: () => void; color?: string; label: string; count: number; sub?: boolean }) {
  const on = hash === h || (!h && !hash)
  return (
    <button onClick={() => { select(h); onPick() }}
      className={cn('group flex min-h-11 shrink-0 items-center lg:w-full gap-2.5 rounded-sm px-2.5 py-1.5 text-left text-sm transition lg:shrink',
        on ? 'bg-ink-3 text-paper' : 'text-mute hover:bg-ink-2 hover:text-paper', sub && 'lg:pl-6')}>
      <span className={cn('shrink-0 rounded-full', sub ? 'size-1.5' : 'size-2')} style={{ background: color ?? 'var(--color-paper)', boxShadow: on ? `0 0 10px ${color ?? '#fff'}` : undefined }} />
      <span className="flex-1 whitespace-nowrap lg:truncate">{label}</span>
      <span className="font-mono text-[0.75rem] text-dim">{count}</span>
    </button>
  )
}

export function BlogExplorer({ topics, series, items }: { topics: BlogTopic[]; series: BlogSeries[]; items: BlogPost[] }) {
  const hash = useSyncExternalStore(subscribe, readHash, () => '')
  const [q, setQ] = useState('')
  const activeSeries = hash.startsWith('series/') ? series.find((s) => s.slug === hash.slice(7)) : undefined
  const activeTopic = activeSeries ? topics.find((t) => t.slug === activeSeries.topic) : topics.find((t) => t.slug === hash)
  const total = items.length

  const matches = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return items.filter((i) =>
      (!activeSeries || i.series === activeSeries.slug) &&
      (!activeTopic || i.topic === activeTopic.slug) &&
      terms.every((t) => i.text.includes(t)))
  }, [items, q, activeSeries, activeTopic])

  const byslug = useMemo(() => Object.fromEntries(items.map((p) => [p.slug, p])), [items])
  const lead = items[0]
  // newest activity first: a series ranks by its most recent part
  const latest = (s: BlogSeries) => Math.max(...s.parts.map((slug) => +new Date(byslug[slug]?.iso ?? 0)))
  const shownSeries = series.filter((s) => !activeTopic || s.topic === activeTopic.slug).sort((a, b) => latest(b) - latest(a))
  const singles = items.filter((p) => (!p.series || !series.some((s) => s.slug === p.series)) && (!activeTopic || p.topic === activeTopic.slug))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
      {/* sidebar: sticky column on desktop, scrollable chip row on mobile */}
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <label className="mb-5 flex items-center gap-2 rounded-sm border border-line bg-ink-1 px-3 font-mono text-sm focus-within:border-[var(--accent)]">
          <span className="text-[var(--accent)]">/</span>
          <input aria-label="Search posts" value={q} onChange={(e) => setQ(e.target.value)} placeholder="search posts" className="h-11 min-w-0 flex-1 bg-transparent text-paper outline-none placeholder:text-dim" />
        </label>
        <div className="label mb-2 hidden lg:block">{'//'} topics</div>
        <nav className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          <Side hash={hash} onPick={() => setQ('')} h="" label="All posts" count={total} />
          {topics.map((t) => (
            <div key={t.slug} className="contents lg:block">
              <Side hash={hash} onPick={() => setQ('')} h={t.slug} color={t.color} label={t.title} count={t.count} />
              {series.filter((s) => s.topic === t.slug).map((s) => (
                <Side key={s.slug} hash={hash} onPick={() => setQ('')} h={`series/${s.slug}`} color={s.color} label={s.title} count={s.parts.length} sub />
              ))}
            </div>
          ))}
        </nav>
        <div className="mt-8 hidden border-t border-line pt-5 font-mono text-[0.75rem] leading-relaxed text-dim lg:block">
          Topics come from <span className="text-mute">topic:</span> in a post&apos;s front matter, or from its series.
        </div>
      </aside>

      <div className="min-w-0">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={hash + (q ? '?' : '')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {(activeTopic || activeSeries) && !q && (
              <div className="mb-12">
                <div className="flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.2em]" style={{ color: activeTopic?.color }}>
                  <span className="h-px w-8" style={{ background: activeTopic?.color }} />
                  {activeSeries ? <>series <span className="text-dim">in</span> {activeTopic?.title}</> : 'topic'}
                </div>
                <h2 className="display mt-3 text-4xl text-paper md:text-5xl">{activeSeries?.title ?? activeTopic?.title}</h2>
                {(activeSeries?.summary || activeTopic?.summary) && <p className="mt-3 max-w-2xl text-pretty text-mute">{activeSeries?.summary || activeTopic?.summary}</p>}
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
                  <button onClick={() => select('')} className="text-mute hover:text-paper">← every note</button>
                  {activeSeries && <Link href={activeSeries.url} className="text-mute hover:text-paper">the series page ↗</Link>}
                </div>
              </div>
            )}

            {q ? (
              <section>
                <Opener kicker={`${matches.length} found`} title={`“${q.trim()}”`} />
                {matches.length > 0
                  ? <div className="grid gap-5 sm:grid-cols-2">{matches.map((p) => <Tile key={p.slug} p={p} />)}</div>
                  : <p className="py-16 text-center font-mono text-sm text-dim">Nothing matches. Try a broader word.</p>}
              </section>
            ) : activeSeries ? (
              <Path s={activeSeries} byslug={byslug} slugs={activeSeries.parts} />
            ) : (
              <div className="space-y-20">
                {!activeTopic && lead && (
                  <section><Opener kicker="the latest" title="Fresh off the desk" color={lead.color} /><Lead p={lead} /></section>
                )}
                {activeTopic ? shownSeries.map((s) => (
                  <section key={s.slug}>
                    <Opener kicker={`series · ${s.parts.length} ${s.parts.length === 1 ? 'part' : 'parts'}`} title={s.title} color={s.color}
                      aside={<button onClick={() => { select(`series/${s.slug}`); scrollUp() }} className="shrink-0 font-mono text-xs text-mute hover:text-paper">focus →</button>} />
                    <Path s={s} byslug={byslug} slugs={s.parts} />
                  </section>
                )) : shownSeries.length > 0 && (
                  <section>
                    <Opener kicker={`${shownSeries.length} series · read in order`} title="Series" />
                    <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
                      {shownSeries.map((s) => <Volume key={s.slug} s={s} byslug={byslug} onFocus={() => { select(`series/${s.slug}`); scrollUp() }} />)}
                    </div>
                  </section>
                )}
                {singles.length > 0 && (
                  <section>
                    <Opener kicker="one-offs" title={activeTopic && !shownSeries.length ? 'Notes' : 'Standalone notes'} />
                    <div className={cn('grid gap-5', singles.length > 1 && 'sm:grid-cols-2')}>
                      {singles.map((p) => <Tile key={p.slug} p={p} wide={singles.length === 1} />)}
                    </div>
                  </section>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
