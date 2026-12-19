'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { EVENTS, run, type EventId, type StepState } from '@/lib/course/workflow'

const RM = '(prefers-reduced-motion: reduce)'
const subscribeRM = (f: () => void) => { const m = matchMedia(RM); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
const useReducedMotion = () => useSyncExternalStore(subscribeRM, () => matchMedia(RM).matches, () => false)

const ICON: Record<StepState | 'pending', string> = { success: '✓', failure: '✕', skipped: '⊘', pending: '○' }

/** Port of Git session 1, slide 33: an event fires, the workflow's job runs its steps in order. */
export function WorkflowRunViewer({ fig }: { fig?: string }) {
  const [ev, setEv] = useState<EventId>('push')
  const [broken, setBroken] = useState(false)
  const [shown, setShown] = useState(99)
  const [open, setOpen] = useState<number | null>(null)
  const reduced = useReducedMotion()
  const r = run(ev, broken)

  useEffect(() => {
    if (shown >= r.steps.length) return
    const id = setTimeout(() => setShown((n) => n + 1), 550)
    return () => clearTimeout(id)
  }, [shown, r.steps.length])

  const fire = (id: EventId, b = broken) => {
    setEv(id); setBroken(b)
    const steps = run(id, b).steps
    setOpen(Math.max(0, steps.findIndex((s) => s.state === 'failure')) || steps.length - 2)
    setShown(reduced ? 99 : 0)
  }
  const done = shown >= r.steps.length

  return (
    <Frame
      fig={fig}
      label="Interactive: a GitHub Actions run, step by step"
      caption={<>Pick an event. Break the agent file and push again: the inspect step fails, and the step after it never runs. Then comment something that isn&apos;t <code>/check</code>.</>}
      onReset={() => fire('push', false)}
      toolbar={
        <label className="flex items-center gap-2 text-[0.8rem] text-paper">
          <input type="checkbox" checked={broken} onChange={(e) => fire(ev === 'push' || ev === 'dispatch' ? ev : 'push', e.target.checked)} className="accent-[var(--accent)]" />
          agent file without <code>motto:</code>
        </label>
      }
    >
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Events">
        {EVENTS.map((e) => <button key={e.id} type="button" className={btn(e.id === ev)} onClick={() => fire(e.id)}>{e.label}</button>)}
      </div>

      <div className="mt-4 rounded-md border border-line bg-ink" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-3 py-2">
          <span className="text-[0.9rem] text-paper">{r.workflow} <span className="font-mono text-[0.72rem] text-dim">{r.file}</span></span>
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">on: {r.event}</span>
        </div>
        <p className="px-3 pt-2 text-[0.8rem] text-mute">{r.why.split('`').map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))}</p>
        <div className="px-3 pb-3 pt-2">
          <div className="font-mono text-[0.72rem] text-paper">
            job <b>{r.job}</b>{' '}
            <span className={cn(!r.jobRan ? 'text-dim' : !done ? 'text-mute' : r.conclusion === 'success' ? 'text-[var(--accent-hi)]' : 'text-signal-hi')}>
              {!r.jobRan ? '⊘ skipped' : !done ? '◌ in progress' : r.conclusion === 'success' ? '✓ success' : '✕ failure'}
            </span>
          </div>
          {r.jobRan && (
            <ol className="mt-2 space-y-1">
              {r.steps.map((s, i) => {
                const st = i < shown ? s.state : 'pending'
                return (
                  <li key={s.name}>
                    <button type="button" disabled={st === 'pending' || !s.log.length} onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
                      className={cn('flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-[0.82rem] hover:bg-ink-2 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                        st === 'failure' ? 'text-signal-hi' : st === 'success' ? 'text-paper' : 'text-dim')}>
                      <span aria-hidden className={cn('w-4 text-center', st === 'success' && 'text-[var(--accent-hi)]')}>{ICON[st]}</span>
                      <span className="flex-1">{s.name}</span>
                      <span className="sr-only">{st}</span>
                    </button>
                    {open === i && i < shown && s.log.length > 0 && (
                      <pre className="mx-2 mb-1 overflow-x-auto whitespace-pre-wrap break-words rounded-sm bg-[#060607] px-3 py-2 font-mono text-[0.72rem] leading-relaxed text-[#f7f2ee]/80">
                        {s.log.map((l, k) => <div key={k} className={cn(/Error|❌|🔴/.test(l) && 'text-[#ecb487]')}>{l || '\u00a0'}</div>)}
                      </pre>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>
    </Frame>
  )
}
