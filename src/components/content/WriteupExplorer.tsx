'use client'
import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/cn'

export type ExplorerItem = { slug: string; platform: string; kind: string; difficulty?: string; os?: string; text: string }

type Facet = 'platform' | 'kind' | 'difficulty' | 'os'
const order = ['very-easy', 'easy', 'medium', 'hard', 'insane']

/** Client-side filtering over server-rendered cards (passed in as a slug → node map). */
export function WriteupExplorer({ items, cards }: { items: ExplorerItem[]; cards: Record<string, ReactNode> }) {
  const [q, setQ] = useState('')
  const [f, setF] = useState<Partial<Record<Facet, string>>>({})

  const facets = useMemo(() => {
    const out = {} as Record<Facet, [string, number][]>
    for (const k of ['platform', 'kind', 'difficulty', 'os'] as Facet[]) {
      const m = new Map<string, number>()
      for (const i of items) if (i[k]) m.set(i[k]!, (m.get(i[k]!) ?? 0) + 1)
      out[k] = [...m.entries()].sort((a, b) => (k === 'difficulty' ? order.indexOf(a[0]) - order.indexOf(b[0]) : b[1] - a[1]))
    }
    return out
  }, [items])

  const shown = items.filter((i) =>
    (Object.entries(f) as [Facet, string][]).every(([k, v]) => !v || i[k] === v) &&
    q.toLowerCase().split(/\s+/).every((t) => i.text.includes(t)))

  return (
    <div>
      <div className="lg:sticky lg:top-20 z-30 -mx-2 mb-10 rounded-md border border-line bg-ink/85 p-3 backdrop-blur-xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex flex-1 items-center gap-2 rounded-sm border border-line bg-ink-1 px-3 font-mono text-sm focus-within:border-[var(--accent)]">
            <span className="whitespace-nowrap text-[var(--accent)]">Search</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="adcs, mssql, cve-2024…"
              className="h-11 min-w-0 flex-1 bg-transparent text-paper outline-none placeholder:text-dim" />
            <span className="text-xs text-dim">{shown.length}/{items.length}</span>
          </label>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {(Object.keys(facets) as Facet[]).map((k) => facets[k].length > 1 && (
              <div key={k} className="flex flex-wrap items-center gap-1">
                <span className="mr-1 font-mono text-[0.75rem] uppercase tracking-widest text-dim">{k}</span>
                {facets[k].map(([v, n]) => (
                  <button key={v} onClick={() => setF((s) => ({ ...s, [k]: s[k] === v ? undefined : v }))}
                    className={cn('min-h-11 min-w-11 rounded-sm border px-2 py-1 font-mono text-[0.75rem] transition',
                      f[k] === v ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-paper' : 'border-line text-mute hover:border-line-2 hover:text-paper')}>
                    {v}<span className="ml-1 text-dim">{n}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div layout className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((i) => (
            <motion.div key={i.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}>
              {cards[i.slug]}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {shown.length === 0 && <p className="py-20 text-center font-mono text-sm text-dim">No matches. Remove a filter or try a broader search.</p>}
    </div>
  )
}
