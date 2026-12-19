'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { REDIRS, wire, type Redir } from '@/lib/course/lighthouse/pipes'

const FD = [
  { n: 0 as const, name: 'stdin', dir: 'in' },
  { n: 1 as const, name: 'stdout', dir: 'out' },
  { n: 2 as const, name: 'stderr', dir: 'out' },
]

/** Port of Linux deck slide 41: three streams and where redirections send them. Wiring checked against real bash. */
export function StreamsDiagram({ fig }: { fig?: string }) {
  const [r, setR] = useState<Redir>('')
  const w = wire(r)
  return (
    <Frame
      fig={fig}
      label="Interactive: stdin, stdout, stderr and redirections"
      caption={<>The program prints one normal line on stdout and one error on stderr. Pick a redirection to see where each stream ends up; bash applies them left to right.</>}
      onReset={() => setR('')}
      toolbar={<>{REDIRS.map((x) => <button key={x} type="button" className={btn(x === r)} onClick={() => setR(x)}><span className="normal-case tracking-normal">{x || '(none)'}</span></button>)}</>}
    >
      <div className="mb-3 rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.82rem] text-[#f7f2ee]"><span className="text-[#a9c3e8]">$</span> ./program {r}</div>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1.4fr)]" aria-live="polite">
        <div className="text-right font-mono text-[0.8rem]">
          <span className={cn('rounded-sm px-2 py-1', w[0] === 'terminal' ? 'bg-ink-2 text-paper/80' : 'bg-[var(--accent)]/15 text-[var(--accent)]')}>{w[0] === 'terminal' ? 'keyboard' : w[0]}</span>
          <span className="ml-2 text-dim">→ 0</span>
        </div>
        <div className="rounded-md border border-[var(--accent)]/60 px-2 py-3 text-center font-mono text-[0.78rem] text-paper">program</div>
        <ul className="space-y-2 font-mono text-[0.8rem]">
          {FD.filter((f) => f.dir === 'out').map((f) => {
            const d = w[f.n]
            return (
              <li key={f.n} className="flex flex-wrap items-center gap-2">
                <span className="text-dim">{f.n} {f.name} →</span>
                <span className={cn('rounded-sm px-2 py-1', d === 'terminal' ? 'bg-ink-2 text-paper/80' : d === '/dev/null' ? 'bg-ink-2 text-mute line-through' : 'bg-[var(--accent)]/15 text-[var(--accent)]')}>{d === 'terminal' ? 'screen' : d}</span>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-3 text-[0.86rem] leading-relaxed text-paper/85">
        {r === '2>&1 > out.txt' ? <>Order matters: <code>2&gt;&amp;1</code> runs first and copies where stdout points <em>at that moment</em> (the screen). Then stdout moves to the file, and stderr stays on the screen.</>
          : r === '> out.txt 2>&1' ? <>stdout goes to the file first, then <code>2&gt;&amp;1</code> makes stderr point wherever stdout points now: the same file. <code>&amp;&gt; out.txt</code> is bash&apos;s shortcut for this.</>
          : r === '| grep x' ? <>The pipe only carries stdout. Errors still land on your screen, which is why they seem to &ldquo;escape&rdquo; a pipeline.</>
          : r === '>> out.txt' ? <><code>&gt;&gt;</code> appends; a single <code>&gt;</code> empties the file first, before the program even starts.</>
          : r === '2>/dev/null' ? <>/dev/null swallows everything written to it: the &ldquo;Permission denied&rdquo; noise of <code>find</code> disappears, results stay.</>
          : <>By default both outputs go to the same screen, which is why results and errors get mixed.</>}
      </p>
    </Frame>
  )
}
