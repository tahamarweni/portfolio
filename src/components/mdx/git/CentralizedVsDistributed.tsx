'use client'
import { useState } from 'react'
import { Laptop, Server } from 'lucide-react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { commit, historyHolders, initial, log, setMode, toggleServer, type Commit, type CvdState, type Mode } from '@/lib/course/cvd'

function History({ items, dim }: { items: Commit[]; dim?: boolean }) {
  return (
    <ol className={cn('mt-2 space-y-0.5 font-mono text-[0.7rem] leading-snug', dim ? 'text-dim line-through decoration-signal/60' : 'text-mute')}>
      {items.slice(-3).reverse().map((c) => (
        <li key={c.id} className="truncate"><span className="text-[var(--accent)]">{c.id}</span> {c.msg}</li>
      ))}
      {items.length > 3 && <li className="text-dim">+{items.length - 3} older</li>}
    </ol>
  )
}

/** Port of Git session 1, slide 9: who can still commit when the server dies? */
export function CentralizedVsDistributed({ fig }: { fig?: string }) {
  const [s, set] = useState<CvdState>(() => initial('centralized'))
  const pick = (m: Mode) => set((x) => (x.mode === m ? x : setMode(x, m)))
  const holders = historyHolders(s)
  const central = s.mode === 'centralized'

  return (
    <Frame
      fig={fig}
      label="Interactive: centralized versus distributed version control"
      caption={<>Take the server down, then try to commit from any laptop. Switch to distributed and do it again. Outputs are trimmed.</>}
      onReset={() => set(initial(s.mode))}
      toolbar={
        <>
          <div role="group" aria-label="Model" className="flex gap-1.5">
            <button type="button" aria-pressed={central} onClick={() => pick('centralized')} className={btn(central)}>centralized · svn</button>
            <button type="button" aria-pressed={!central} onClick={() => pick('distributed')} className={btn(!central)}>distributed · git</button>
          </div>
          <button type="button" aria-pressed={s.down} onClick={() => set(toggleServer)} className={btn(s.down, 'danger')}>
            {s.down ? 'bring the server back' : 'take the server down'}
          </button>
        </>
      }
    >
      {/* the server */}
      <div className={cn('mx-auto max-w-sm rounded-md border px-4 py-3 transition motion-reduce:transition-none', s.down ? 'border-signal/60 border-dashed bg-signal/[0.05]' : 'border-line-2 bg-ink')}>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-mono text-sm text-paper">
            <Server aria-hidden className="size-4 text-[var(--accent)]" />
            {central ? 'svn.example.com' : 'github.com (origin)'}
          </span>
          <span className={cn('font-mono text-[0.7rem] uppercase tracking-[0.14em]', s.down ? 'text-signal-hi' : 'text-mute')}>
            {s.down ? '✗ unreachable' : '● online'}
          </span>
        </div>
        <div className="mt-1 text-[0.8rem] text-mute">{central ? 'Holds the only copy of the history.' : 'One more copy of the history, the one everybody agrees to share.'}</div>
        <History items={s.server} dim={s.down} />
      </div>

      {/* the network between them */}
      <div aria-hidden className="grid h-6 grid-cols-2 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('mx-auto block h-full w-px', s.down ? 'border-l border-dashed border-signal/50' : 'bg-line-2', i > 1 && 'hidden md:block')} />
        ))}
      </div>

      {/* the developers */}
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
        {s.devs.map((d) => (
          <li key={d.name} className={cn('min-w-0 rounded-md border bg-ink p-2.5 md:p-3', s.out?.dev === d.name ? 'border-[var(--accent)]/70' : 'border-line')}>
            <div className="flex items-center gap-2 font-mono text-sm text-paper"><Laptop aria-hidden className="size-4 text-mute" />{d.name}</div>
            {d.history
              ? <><div className="mt-1 text-[0.78rem] text-mute">full history · {d.history.length} commits</div><History items={d.history} /></>
              : <div className="mt-1 text-[0.78rem] text-mute">files only, no history</div>}
            <div className="mt-3 flex gap-1.5">
              <button type="button" onClick={() => set((x) => commit(x, d.name))} className={cn(btn(), 'px-2 tracking-[0.08em]')} aria-label={`${d.name}: commit`}>commit</button>
              <button type="button" onClick={() => set((x) => log(x, d.name))} className={cn(btn(), 'px-2 tracking-[0.08em]')} aria-label={`${d.name}: read the log`}>log</button>
            </div>
          </li>
        ))}
      </ul>

      {/* what just happened */}
      <div aria-live="polite" className="mt-5 min-h-[7.5rem] overflow-x-auto rounded-md border border-line bg-ink px-4 py-3 font-mono text-[0.78rem] leading-relaxed">
        {s.out ? (
          <>
            <div><span className="text-mute">{s.out.dev}@laptop</span> <span className="text-[var(--accent)]">$</span> <span className="text-paper">{s.out.command}</span></div>
            {s.out.lines.map((l, i) => <div key={i} className={cn('whitespace-pre', s.out!.ok ? 'text-paper/75' : 'text-signal-hi')}>{l}</div>)}
            <div className={cn('mt-2 font-sans text-[0.85rem]', s.out.ok ? 'text-mute' : 'text-signal-hi')}>
              {s.out.ok
                ? central ? 'It worked because the server answered.' : 'Written to this laptop\'s own copy of the history. No server involved.'
                : 'Failed: no server, no commit and no history. The work sits on the laptop as changed files, unsaved.'}
            </div>
          </>
        ) : (
          <div className="font-sans text-[0.85rem] text-mute">Pick a laptop and press commit or log.</div>
        )}
      </div>

      <p className="mt-3 text-[0.85rem] text-mute">
        Full copies of the history right now:{' '}
        <span className="font-mono text-paper">{holders.length ? holders.join(', ') : 'none reachable'}</span>
      </p>
    </Frame>
  )
}
