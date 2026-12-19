'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { ancestors, commit, fetch, initial, matePush, merge, pull, push, statusSb, workingFiles, type Remotes, type RStep } from '@/lib/course/remotes'

function Lane({ s, tip, title, sub }: { s: Remotes; tip: string; title: string; sub: string }) {
  const have = ancestors(s, tip)
  const list = s.commits.filter((c) => have.has(c.id))
  return (
    <div className="min-w-0 rounded-md border border-line bg-ink px-3 py-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-paper">{title}</span>
        <span className="text-[0.75rem] text-mute">{sub}</span>
      </div>
      <ol className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={`${title}: ${list.map((c) => c.msg).join(', ')}`}>
        {list.map((c, i) => (
          <li key={c.id} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="h-px w-2.5 bg-line-2" />}
            <span className={cn(
              'rounded-sm border px-1.5 py-0.5 font-mono text-[0.7rem]',
              c.by === 'mate' ? 'border-signal/50 text-signal-hi' : 'border-[var(--accent)]/50 text-[var(--accent-hi)]',
              c.id === tip && 'ring-1 ring-current',
            )}>
              {c.parents.length === 2 ? 'merge' : c.msg}{c.by === 'mate' && <span className="sr-only"> (teammate)</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Port of Git session 1, slide 29: fetch vs pull, and the rejected push of Level 4. */
export function FetchPullSimulator({ fig }: { fig?: string }) {
  const [s, setS] = useState<Remotes>(initial)
  const [last, setLast] = useState<RStep | null>(null)
  const go = (f: (x: Remotes) => RStep) => { const r = f(s); setS(r.state); setLast(r) }
  const full = s.commits.length >= 16

  return (
    <Frame
      fig={fig}
      label="Interactive: fetch, merge, pull and a rejected push"
      caption={<>Make a commit, let your teammate push, then try <code>git push</code>. Then fetch: watch which row moves and which doesn&apos;t. Teammate commits are <span className="text-signal-hi">t1, t2…</span>, yours are m1, m2…</>}
      onReset={() => { setS(initial()); setLast(null) }}
      toolbar={<button type="button" className={btn(false, 'danger')} disabled={full} onClick={() => go(matePush)}>teammate pushes</button>}
    >
      <div className="grid gap-2">
        <Lane s={s} tip={s.remote} title="github · main" sub="the shared repository" />
        <Lane s={s} tip={s.originMain} title="your clone · origin/main" sub="what you knew at your last fetch" />
        <Lane s={s} tip={s.main} title="your clone · main" sub="your branch" />
        <div className="rounded-md border border-dashed border-line-2 px-3 py-2 font-mono text-[0.72rem] text-mute">
          <span className="uppercase tracking-[0.14em] text-paper">working directory</span>{' '}
          <span className="text-dim">·</span> {workingFiles(s).join('  ')}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Your commands">
        <button type="button" className={btn()} disabled={full} onClick={() => go(commit)}>git commit</button>
        <button type="button" className={btn()} onClick={() => go(fetch)}>git fetch</button>
        <button type="button" className={btn()} disabled={full} onClick={() => go((x) => merge(x))}>git merge origin/main</button>
        <button type="button" className={btn()} disabled={full} onClick={() => go(pull)}>git pull</button>
        <button type="button" className={btn()} onClick={() => go(push)}>git push</button>
      </div>

      <div aria-live="polite" className="mt-3 overflow-hidden rounded-md bg-[#060607] font-mono text-[0.74rem] leading-relaxed text-[#f7f2ee]/80">
        <div className="max-h-80 overflow-auto px-3 py-2">
          {last ? (
            <>
              <div><span className={last.who === 'mate' ? 'text-[#ecb487]' : 'text-[#a9c3e8]'}>{last.who === 'mate' ? 'teammate' : 'you'} $</span> {last.command}</div>
              {last.output ? <pre className={cn('whitespace-pre', !last.ok && 'text-[#ecb487]')}>{last.output}</pre> : <div className="text-[#9c968f]">(no output: nothing new)</div>}
              {last.note && <div className="mt-1 font-sans text-[0.8rem] text-[#a9c3e8]">{last.note}</div>}
            </>
          ) : <div className="font-sans text-[0.8rem] text-[#9c968f]">Every button runs one command; the output is what Git prints.</div>}
          <div className="mt-2 border-t border-white/10 pt-2"><span className="text-[#a9c3e8]">you $</span> git status -sb</div>
          <div>{statusSb(s)}</div>
        </div>
      </div>
      {full && <p className="mt-2 text-[0.8rem] text-mute">Enough history for one demo: reset to start again.</p>}
    </Frame>
  )
}
