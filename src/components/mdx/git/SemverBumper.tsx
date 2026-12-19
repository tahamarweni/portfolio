'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { CHANGES, bump, fmt, type Part, type Version } from '@/lib/course/semver'

const START: Version = [1, 4, 2]
const PARTS: Part[] = ['major', 'minor', 'patch']
const md = (s: string) => s.split('`').map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))

/** Port of Git session 2, slide 23, as a quiz: which part of the version does this change bump? */
export function SemverBumper({ fig }: { fig?: string }) {
  const [n, setN] = useState(0)
  const [v, setV] = useState<Version>(START)
  const [picked, setPicked] = useState<Part | null>(null)
  const [score, setScore] = useState(0)
  const c = CHANGES[n % CHANGES.length]
  const right = picked === c.answer

  const pick = (p: Part) => {
    if (picked) return
    setPicked(p)
    if (p === c.answer) setScore(score + 1)
    setV(bump(v, c.answer))
  }

  return (
    <Frame
      fig={fig}
      label="Interactive: semantic versioning quiz"
      caption={<>Each change ships as a new release of a library at <code>{fmt(START)}</code>. Pick the part of the version it bumps.</>}
      onReset={() => { setN(0); setV(START); setPicked(null); setScore(0) }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="font-mono text-[1.6rem] tracking-tight text-paper" aria-label={`Current version ${fmt(v)}`}>
          {v.map((x, i) => (
            <span key={i}>
              {i > 0 && <span className="text-dim">.</span>}
              <span className={cn(picked && PARTS.indexOf(c.answer) <= i && 'text-[var(--accent-hi)]')}>{x}</span>
            </span>
          ))}
        </div>
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">change {Math.min(n + 1, CHANGES.length)} of {CHANGES.length} · {score} right</span>
      </div>

      <p className="mt-3 text-[1rem] leading-relaxed text-paper">{md(c.text)}</p>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Which part bumps?">
        {PARTS.map((p) => (
          <button key={p} type="button" onClick={() => pick(p)} disabled={!!picked && p !== picked && p !== c.answer}
            className={cn(btn(picked === p || (!!picked && p === c.answer)), picked && p === c.answer && 'border-[var(--accent)] text-[var(--accent-hi)]', picked === p && !right && 'border-amber text-amber')}>
            {p.toUpperCase()}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-3 min-h-[3rem] text-[0.88rem] leading-relaxed">
        {picked && (
          <>
            <span className={right ? 'text-[var(--accent-hi)]' : 'text-amber'}>{right ? '✓ Right.' : `✕ It's ${c.answer.toUpperCase()}.`}</span>{' '}
            <span className="text-paper/85">{md(c.why)}</span>
            {n + 1 < CHANGES.length
              ? <div className="mt-2"><button type="button" className={btn()} onClick={() => { setN(n + 1); setPicked(null) }}>next change</button></div>
              : <div className="mt-2 text-mute">That&apos;s all {CHANGES.length}. {score}/{CHANGES.length}. The library went from {fmt(START)} to {fmt(v)}.</div>}
          </>
        )}
      </div>
      <p className="mt-3 border-t border-line pt-2 text-[0.78rem] text-mute">
        Before <code>1.0.0</code>, none of this is promised: semver.org says major version zero is for initial development and &ldquo;anything MAY change at any time&rdquo;. Many projects still bump MINOR for breaking changes in <code>0.x</code>, but don&apos;t count on it.
      </p>
    </Frame>
  )
}
