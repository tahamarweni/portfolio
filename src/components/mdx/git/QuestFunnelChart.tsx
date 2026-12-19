'use client'
import { useState } from 'react'
import { Frame } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import funnel from '../../../../content/data/quest-funnel.json'

const NAMES = {
  session1: ['Enlist', 'Identity', 'Ghost in the History', 'Precision Strike', 'Teammate in the Cloud', 'Branch Out', 'Intel from HQ', 'Wake the Machine', 'Report to HQ', 'Go Live (bonus)'],
  session2: ['Enlist', 'Clean Room', 'Keymaster', 'Hotfix', 'Squash', 'Surgical Pick', 'Ship v1.0.0'],
  raid: ['Assemble', 'Everyone Ships', 'Review for Real', 'Collision Course', 'Ship It', 'Gatekeeper (bonus)'],
}
type Key = keyof typeof NAMES
const TABS: { key: Key; label: string; unit: string }[] = [
  { key: 'session1', label: 'session 1 · solo', unit: 'agents' },
  { key: 'session2', label: 'session 2 · solo', unit: 'agents' },
  { key: 'raid', label: 'session 2 · raid', unit: 'teams' },
]

/** How many agents (or teams) the bot verified at each level, from the public labels. Aggregates only. */
export function QuestFunnelChart({ fig }: { fig?: string }) {
  const [tab, setTab] = useState<Key>('session1')
  const [hover, setHover] = useState<number | null>(null)
  const t = TABS.find((x) => x.key === tab)!
  const data = funnel[tab]
  const rows = data.reached.map((r, i) => ({ name: NAMES[tab][i], n: 'level' in r ? `L${r.level}` : `S${r.stage}`, count: r.count }))
  const max = data.started

  return (
    <Frame
      fig={fig}
      label="Interactive chart: the Git Quest funnel"
      caption={<>Each bar: {t.unit} the bot verified at that {tab === 'raid' ? 'stage' : 'level'}, out of the {data.started} {tab === 'raid' ? 'raid issues' : 'who opened a quest issue'}. Pulled {funnel.pulled} from the public issue labels; the organiser&apos;s own test accounts are excluded.</>}
      toolbar={
        <div role="tablist" aria-label="Which quest" className="flex flex-wrap gap-1">
          {TABS.map((x) => (
            <button key={x.key} role="tab" type="button" aria-selected={x.key === tab} onClick={() => { setTab(x.key); setHover(null) }}
              className={cn('rounded-sm px-2 py-1 font-mono text-[0.7rem] uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                x.key === tab ? 'bg-[var(--accent)]/15 text-[var(--accent-hi)]' : 'text-mute hover:text-paper')}>{x.label}</button>
          ))}
        </div>
      }
    >
      <div className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">
        {data.started} {t.unit} started · {data.finished} finished{tab === 'session1' && ' (level 8)'}{tab === 'raid' && ' (stages 1–5)'}
      </div>
      <ol className="mt-3 space-y-[2px]" aria-label={`${t.label}: ${rows.map((r) => `${r.name} ${r.count}`).join(', ')}`}>
        {rows.map((r, i) => {
          const pct = max ? (r.count / max) * 100 : 0
          const prev = i ? rows[i - 1].count : max
          const lost = prev - r.count
          return (
            <li key={r.n} className="grid grid-cols-[minmax(7.5rem,11rem)_minmax(0,1fr)] items-center gap-3 py-0.5 sm:grid-cols-[13rem_minmax(0,1fr)]"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <span className={cn('truncate text-[0.8rem]', hover === i ? 'text-paper' : 'text-paper/80')}><span className="font-mono text-dim">{r.n}</span> {r.name}</span>
              <span className="relative flex h-5 items-center">
                <span className={cn('h-3 rounded-r-[4px] bg-[var(--accent)] transition-opacity', hover !== null && hover !== i && 'opacity-40')} style={{ width: `max(calc((100% - 2.5rem) * ${pct / 100}), 2px)` }} />
                <span className="ml-2 shrink-0 font-mono text-[0.72rem] text-paper">{r.count}</span>
                {hover === i && (
                  <span role="tooltip" className="absolute right-0 top-full z-10 mt-1 w-max max-w-[13rem] rounded-sm border border-line-2 bg-ink-2 px-2 py-1 text-[0.72rem] text-paper shadow">
                    {r.count} of {max} ({Math.round(pct)}%){i > 0 || lost ? ` · ${lost} stopped before this ${tab === 'raid' ? 'stage' : 'level'}` : ''}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
      <details className="mt-4 text-[0.8rem] text-mute">
        <summary className="cursor-pointer font-mono text-[0.7rem] uppercase tracking-[0.12em]">the numbers as text</summary>
        <p className="mt-2 leading-relaxed">
          {t.label}: {data.started} started; {rows.map((r) => `${r.name} ${r.count}`).join('; ')}; {data.finished} finished.
        </p>
      </details>
    </Frame>
  )
}
