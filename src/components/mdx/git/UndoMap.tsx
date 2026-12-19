'use client'
import { useState } from 'react'
import { Frame } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { UNDO, type Area, type Danger } from '@/lib/course/undo'

const AREAS: Area[] = ['working directory', 'staging area', 'branch', 'remote']
const DANGER: Record<Danger, { label: string; cls: string; step: number }> = {
  safe: { label: 'safe', cls: 'text-[var(--accent-hi)] border-[var(--accent)]/60', step: 1 },
  careful: { label: 'careful', cls: 'text-amber border-amber/60', step: 2 },
  destructive: { label: 'destructive', cls: 'text-signal-hi border-signal/70', step: 3 },
}

/** Port of Git session 2, slide 20: what went wrong → the least dangerous fix. */
export function UndoMap({ fig }: { fig?: string }) {
  const [id, setId] = useState('pushed')
  const a = UNDO.find((x) => x.id === id)!
  const d = DANGER[a.danger]

  return (
    <Frame fig={fig} label="Interactive: the undo map" caption={<>Pick what went wrong. The answer is the least dangerous command that fixes it.</>} onReset={() => setId('pushed')}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div role="radiogroup" aria-label="What went wrong" className="flex flex-col gap-1">
          {UNDO.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={x.id === id} onClick={() => setId(x.id)}
              className={cn('rounded-md border px-3 py-1.5 text-left text-[0.85rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                x.id === id ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-paper' : 'border-transparent text-mute hover:border-line-2 hover:text-paper')}>
              {x.situation}
            </button>
          ))}
        </div>

        <div className="min-w-0" aria-live="polite">
          <div className="overflow-hidden rounded-md bg-[#060607] font-mono text-[0.78rem] leading-relaxed text-[#f7f2ee]">
            <div className="overflow-x-auto px-3 py-2">
              {a.commands.map((c) => <div key={c} className="whitespace-pre"><span className="text-[#a9c3e8]">$</span> {c}</div>)}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.78rem]">
            <span className={cn('rounded-full border px-2 py-0.5 font-medium', d.cls)}>
              <span aria-hidden className="mr-1 tracking-[-0.1em]">{'●'.repeat(d.step)}{'○'.repeat(3 - d.step)}</span>{d.label}
            </span>
            <span className={cn('rounded-full border px-2 py-0.5', a.rewrites ? 'border-signal/60 text-signal-hi' : 'border-line-2 text-mute')}>
              {a.rewrites ? 'rewrites history' : 'history untouched'}
            </span>
            <span className={cn('rounded-full border px-2 py-0.5', a.pushedOk ? 'border-line-2 text-mute' : 'border-amber/60 text-amber')}>
              {a.pushedOk ? 'ok after pushing' : 'only before pushing'}
            </span>
          </div>

          <p className="mt-3 text-[0.9rem] leading-relaxed text-paper/90">{a.why}</p>

          <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em]" aria-label={`Changes: ${a.touches.join(', ')}`}>
            {AREAS.map((ar) => (
              <span key={ar} className={cn('rounded-sm px-1.5 py-0.5', a.touches.includes(ar) ? 'bg-[var(--accent)]/15 text-[var(--accent-hi)]' : 'text-dim')}>{ar}</span>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  )
}
