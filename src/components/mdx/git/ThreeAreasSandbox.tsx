'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { apply, initial, shortStatus, status, type Areas, type FileState, type Op } from '@/lib/course/three-areas'

type Area = 'work' | 'index' | 'head'
const AREAS: { key: Area; title: string; sub: string }[] = [
  { key: 'work', title: 'working directory', sub: 'the files you edit' },
  { key: 'index', title: 'staging area', sub: 'the next commit, being prepared' },
  { key: 'head', title: 'repository', sub: 'the last commit (HEAD)' },
]
const version = (l: string[] | null) => (l ? `v${l.length}` : null)

function note(f: FileState, area: Area): string | null {
  if (area === 'work') {
    if (f.index === null) return 'untracked'
    return f.work && f.index && f.work.length !== f.index.length ? 'modified' : null
  }
  if (area === 'index') return f.index && (f.head === null || f.index.length !== f.head.length) ? 'staged' : null
  return null
}

/** Port of Git session 1, slides 15–16: move one change at a time through the three areas. */
export function ThreeAreasSandbox({ fig }: { fig?: string }) {
  const [s, set] = useState<Areas>(initial)
  const [last, setLast] = useState<{ command: string; output: string; ok: boolean } | null>(null)
  const [short, setShort] = useState(false)
  const run = (o: Op) => {
    const r = apply(s, o)
    set(r.state)
    setLast(r.command ? { command: r.command, output: r.output, ok: r.ok } : null)
  }
  const names = Object.keys(s.files).sort()

  return (
    <Frame
      fig={fig}
      label="Interactive: the three areas of Git"
      caption={<>Edit <code>app.js</code>, <code>git add</code> it, then edit it again: the same file is now in two sections of <code>git status</code>. The status pane prints exactly what Git 2.53 prints.</>}
      onReset={() => { set(initial()); setLast(null) }}
      toolbar={
        <>
          <button type="button" className={btn()} disabled={'notes.txt' in s.files} onClick={() => run({ op: 'new', file: 'notes.txt' })}>new file notes.txt</button>
          <button type="button" className={btn()} onClick={() => run({ op: 'commit' })}>git commit</button>
        </>
      }
    >
      <div className="grid gap-3 md:grid-cols-3">
        {AREAS.map((a) => (
          <section key={a.key} aria-label={a.title} className="min-w-0 rounded-md border border-line bg-ink p-3">
            <div className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-paper">{a.title}</div>
            <div className="text-[0.78rem] text-mute">{a.sub}</div>
            <ul className="mt-3 space-y-2">
              {names.map((n) => {
                const f = s.files[n]
                const v = version(f[a.key])
                if (!v) return <li key={n} className="font-mono text-[0.78rem] text-dim">{n} <span className="text-[0.7rem]">· not here</span></li>
                const tag = note(f, a.key)
                return (
                  <li key={n} className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[0.8rem]">
                      <span className="text-paper">{n}</span>
                      <span className="text-mute">{v}</span>
                      {tag && <span className={cn('text-[0.7rem] uppercase tracking-[0.1em]', tag === 'staged' ? 'text-[var(--accent-hi)]' : 'text-signal-hi')}>{tag}</span>}
                    </div>
                    {a.key === 'work' && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <button type="button" className={cn(btn(), 'px-2 py-1 text-[0.68rem]')} onClick={() => run({ op: 'edit', file: n })} aria-label={`edit ${n}`}>edit</button>
                        <button type="button" className={cn(btn(), 'px-2 py-1 text-[0.68rem]')} disabled={f.work === f.index || (f.index !== null && f.work?.length === f.index.length)} onClick={() => run({ op: 'add', file: n })} aria-label={`git add ${n}`}>add</button>
                        <button type="button" className={cn(btn(), 'px-2 py-1 text-[0.68rem]')} disabled={f.index === null || f.work?.length === f.index.length} onClick={() => run({ op: 'restore', file: n })} aria-label={`git restore ${n}`}>restore</button>
                      </div>
                    )}
                    {a.key === 'index' && tag === 'staged' && (
                      <button type="button" className={cn(btn(), 'mt-1.5 px-2 py-1 text-[0.68rem]')} onClick={() => run({ op: 'restore-staged', file: n })} aria-label={`unstage ${n} (git restore --staged)`}>unstage</button>
                    )}
                  </li>
                )
              })}
            </ul>
            {a.key === 'head' && <div className="mt-3 font-mono text-[0.7rem] text-dim">{s.commits.length} {s.commits.length === 1 ? 'commit' : 'commits'} · last: {s.commits.at(-1)}</div>}
          </section>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-md bg-[#060607] font-mono text-[0.76rem] leading-relaxed text-[#f7f2ee]/80" aria-live="polite">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
          <span className="text-[0.7rem] uppercase tracking-[0.14em] text-[#9c968f]">terminal</span>
          <label className="flex items-center gap-1.5 text-[0.7rem] text-[#9c968f]">
            <input type="checkbox" checked={short} onChange={(e) => setShort(e.target.checked)} className="accent-[#7f9fce]" />--short
          </label>
        </div>
        <div className="max-h-80 overflow-auto px-3 py-2">
          {last && (
            <div className="mb-2">
              <div><span className="text-[#a9c3e8]">$</span> {last.command}</div>
              {last.output && <pre className={cn('whitespace-pre', last.ok ? '' : 'text-[#ecb487]')}>{last.output}</pre>}
            </div>
          )}
          <div><span className="text-[#a9c3e8]">$</span> git status{short && ' --short'}</div>
          <pre className="whitespace-pre [tab-size:8]">{short ? shortStatus(s) || ' ' : status(s)}</pre>
        </div>
      </div>
    </Frame>
  )
}
