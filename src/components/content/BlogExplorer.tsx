'use client'
import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/cn'

export type BlogTopic = { slug: string; title: string; summary: string; color: string; count: number }
export type BlogSeries = { slug: string; title: string; url: string; topic: string; color: string; parts: string[] }
export type BlogItem = { slug: string; topic: string; series?: string; text: string }

// selection lives in the URL hash: #<topic> or #series/<slug>, so filtered views are linkable
const subscribe = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }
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

export function BlogExplorer({ topics, series, items, cards }: {
  topics: BlogTopic[]; series: BlogSeries[]; items: BlogItem[]; cards: Record<string, ReactNode>
}) {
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

  const visibleTopics = activeTopic ? [activeTopic] : topics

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
        {/* current view heading */}
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={hash + (q ? '?' : '')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {(activeTopic || activeSeries) && (
              <div className="mb-10 border-b border-line pb-8">
                <div className="flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.2em]" style={{ color: activeTopic?.color }}>
                  <span className="h-px w-8" style={{ background: activeTopic?.color }} />
                  {activeSeries ? <>series <span className="text-dim">in</span> {activeTopic?.title}</> : 'topic'}
                </div>
                <h2 className="display mt-3 text-4xl text-paper md:text-5xl">{activeSeries?.title ?? activeTopic?.title}</h2>
                {!activeSeries && activeTopic?.summary && <p className="mt-3 max-w-2xl text-mute">{activeTopic.summary}</p>}
                {activeSeries && <Link href={activeSeries.url} className="mt-4 inline-block font-mono text-xs text-mute hover:text-paper">open the series page →</Link>}
              </div>
            )}

            {q || activeSeries ? (
              <div className="space-y-1">
                {(activeSeries ? activeSeries.parts.filter((slug) => matches.some((m) => m.slug === slug)) : matches.map((m) => m.slug))
                  .map((slug) => <div key={slug}>{cards[slug]}</div>)}
                {matches.length === 0 && <p className="py-16 text-center font-mono text-sm text-dim">No posts found. Try a broader search.</p>}
              </div>
            ) : (
              <div className="space-y-16">
                {visibleTopics.map((t) => {
                  const inTopic = items.filter((i) => i.topic === t.slug)
                  const topicSeries = series.filter((s) => s.topic === t.slug)
                  const singles = inTopic.filter((i) => !i.series || !topicSeries.some((s) => s.slug === i.series))
                  return (
                    <section key={t.slug}>
                      {!activeTopic && (
                        <button onClick={() => select(t.slug)} className="group mb-5 flex w-full items-end justify-between gap-4 border-b border-line pb-4 text-left">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="size-2 rounded-full" style={{ background: t.color, boxShadow: `0 0 12px ${t.color}` }} />
                              <h2 className="display text-3xl text-paper md:text-4xl">{t.title}</h2>
                            </div>
                            {t.summary && <p className="mt-2 text-sm text-mute">{t.summary}</p>}
                          </div>
                          <span className="shrink-0 font-mono text-xs text-dim transition group-hover:text-paper">{t.count} posts →</span>
                        </button>
                      )}
                      <div className="space-y-6">
                        {topicSeries.map((s) => (
                          <div key={s.slug} className="rounded-md border border-line bg-ink-1/50">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                              <div className="flex items-center gap-2.5 font-mono text-xs">
                                <span className="uppercase tracking-[0.2em]" style={{ color: s.color }}>series</span>
                                <span className="text-paper">{s.title}</span>
                                <span className="text-dim">· {s.parts.length} parts</span>
                              </div>
                              <button onClick={() => select(`series/${s.slug}`)} className="font-mono text-xs text-mute hover:text-paper">
                                {s.parts.length > 3 && !activeTopic ? `all ${s.parts.length} parts →` : 'focus →'}
                              </button>
                            </div>
                            <div className="p-1.5">{(activeTopic ? s.parts : s.parts.slice(0, 3)).map((slug) => <div key={slug}>{cards[slug]}</div>)}</div>
                          </div>
                        ))}
                        {singles.length > 0 && (
                          <div>
                            {topicSeries.length > 0 && <div className="label mb-2 px-3">{'//'} standalone</div>}
                            <div className="space-y-1">{singles.map((i) => <div key={i.slug}>{cards[i.slug]}</div>)}</div>
                          </div>
                        )}
                      </div>
                    </section>
                  )
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
