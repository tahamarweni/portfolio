'use client'
import { useState } from 'react'
import { Frame } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { EDGES, NODES } from '@/lib/course/lighthouse/platform'

const COLS = ['your side', 'edge', 'AWS · eu-north-1 · own VPC']
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))

/** Tap a box for what it does and what it talks to. */
export function ArchitectureDiagram({ fig }: { fig?: string }) {
  const [sel, setSel] = useState('lab')
  const node = byId[sel]
  const links = EDGES.filter((e) => e.from === sel || e.to === sel)
  return (
    <Frame
      fig={fig}
      label="Interactive diagram: the platform, one scoreboard and two lab servers"
      caption={<>Tap a box. No addresses: the real ones stay private.</>}
      onReset={() => setSel('lab')}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1.4fr] md:items-center">
        {COLS.map((title, c) => (
          <div key={title} className={cn('contents')}>
            {c > 0 && <div aria-hidden className="hidden text-center font-mono text-mute md:block">→</div>}
            <div className={cn('rounded-lg border border-dashed p-2', c === 2 ? 'border-[var(--accent)]/40' : 'border-line')}>
              <div className="mb-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-dim">{title}</div>
              <div className="space-y-1.5">
                {NODES.filter((n) => n.col === c).map((n, i, arr) => (
                  <div key={n.id}>
                    <button type="button" aria-pressed={sel === n.id} onClick={() => setSel(n.id)}
                      className={cn('w-full rounded-md border px-2.5 py-1.5 text-left transition-colors', sel === n.id ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-line bg-ink-2 hover:border-[var(--accent)]/50')}>
                      <div className="text-[0.82rem] text-paper">{n.title}</div>
                      <div className="font-mono text-[0.64rem] text-mute">{n.sub}</div>
                    </button>
                    {i < arr.length - 1 && <div aria-hidden className="py-0.5 text-center font-mono text-[0.7rem] text-mute">↓</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4" aria-live="polite">
        <div className="text-[0.9rem] font-medium text-paper">{node.title}</div>
        <p className="mt-1 text-[0.88rem] leading-relaxed text-paper/85">{node.detail}</p>
        <ul className="mt-2 space-y-0.5 font-mono text-[0.7rem] text-mute">
          {links.map((e) => <li key={e.from + e.to}>{byId[e.from].title} → {byId[e.to].title}: {e.label}</li>)}
        </ul>
      </div>
    </Frame>
  )
}
