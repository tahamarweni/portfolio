'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { STEPS, requirements, stateAt, tryMerge, tryPush } from '@/lib/course/pr'

type Attempt = { kind: 'merge' | 'push'; ok: boolean; lines: string[] } | null

/** Port of Git session 2, slide 28: one pull request, a ruleset, and the shortcuts it refuses. */
export function PrLifecycleStepper({ fig }: { fig?: string }) {
  const [k, setK] = useState(1)
  const [rules, setRules] = useState(true)
  const [attempt, setAttempt] = useState<Attempt>(null)
  const s = stateAt(k)
  const req = requirements(s)
  const canMerge = tryMerge(s, rules).ok
  const done = s.merged
  const last = STEPS[k - 1]

  const next = () => { if (k < STEPS.length) { setK(k + 1); setAttempt(null) } }
  const merge = () => {
    const r = tryMerge(s, rules)
    if (r.ok) { setK(STEPS.length); setAttempt({ kind: 'merge', ok: true, lines: [rules ? 'Merged: every rule was met.' : 'Merged. Nobody had to approve, and nothing had to pass.'] }) }
    else setAttempt({ kind: 'merge', ok: false, lines: r.reasons })
  }
  const push = () => { const r = tryPush(rules); setAttempt({ kind: 'push', ok: r.ok, lines: r.output.split('\n') }) }

  return (
    <Frame
      fig={fig}
      label="Interactive: the life of a pull request under a ruleset"
      caption={<>Press <b>next event</b> and try the shortcuts at every step. Then turn the ruleset off and try them again.</>}
      onReset={() => { setK(1); setAttempt(null) }}
      toolbar={
        <label className="flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-paper">
          <input type="checkbox" checked={rules} onChange={(e) => { setRules(e.target.checked); setAttempt(null) }} className="accent-[var(--accent)]" />
          ruleset protect-main
        </label>
      }
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium', done ? 'bg-[var(--accent)]/20 text-[var(--accent-hi)]' : 'bg-signal/15 text-signal-hi')}>{done ? 'Merged' : 'Open'}</span>
            <span className="text-[0.9rem] text-paper">feat: login form <span className="text-dim">#12</span></span>
          </div>
          <ol className="mt-3 space-y-1.5 border-l border-line-2 pl-3 text-[0.82rem]" aria-label="Pull request timeline">
            {STEPS.slice(0, k).map((st, n) => (
              <li key={n} className={cn('leading-snug', st.tone === 'bad' ? 'text-amber' : st.tone === 'good' ? 'text-[var(--accent-hi)]' : 'text-paper/85')}>
                <b className="font-medium text-paper">{st.who}</b> {st.what}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[0.82rem] text-mute" aria-live="polite">{last.why}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" className={btn(true)} disabled={k >= STEPS.length} onClick={next}>next event ({k}/{STEPS.length})</button>
          </div>
        </div>

        <div className="min-w-0">
          <div className="label">merge box</div>
          <ul className="mt-2 space-y-1.5 rounded-md border border-line bg-ink p-3 text-[0.82rem]">
            {req.map((r) => {
              const counts = rules || r.label === 'Conflicts'
              return (
                <li key={r.label} className={cn('flex flex-wrap items-baseline gap-x-2', !counts && 'opacity-50')}>
                  <span aria-hidden className={r.ok ? 'text-[var(--accent-hi)]' : 'text-amber'}>{r.ok ? '✓' : '✕'}</span>
                  <b className="font-medium text-paper">{r.label}</b>
                  <span className="text-mute">{r.detail}{!counts && ' (not required)'}</span>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Shortcuts">
            <button type="button" className={btn(canMerge && !done)} disabled={done} onClick={merge}>merge pull request</button>
            <button type="button" className={btn(false, 'danger')} onClick={push}>git push origin main</button>
          </div>
          <div aria-live="polite" className="mt-3">
            {attempt && (
              <div className={cn('rounded-md px-3 py-2 text-[0.8rem]', attempt.kind === 'push' ? 'bg-[#060607] font-mono text-[0.74rem]' : 'border', attempt.kind !== 'push' && (attempt.ok ? 'border-[var(--accent)]/50 text-paper' : 'border-amber/60 text-paper'))}>
                {attempt.kind === 'push' && <div className="text-[#a9c3e8]">$ git push origin main</div>}
                {attempt.lines.map((l) => (
                  <div key={l} className={attempt.kind === 'push' ? (attempt.ok ? 'whitespace-pre-wrap text-[#f7f2ee]/80' : 'whitespace-pre-wrap text-[#ecb487]') : ''}>{attempt.kind === 'merge' && !attempt.ok ? `✕ ${l}` : l}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Frame>
  )
}
