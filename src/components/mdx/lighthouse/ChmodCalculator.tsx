'use client'
import { useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { chmod, toLs, toOctal } from '@/lib/course/lighthouse/chmod'

const ROWS = [
  { who: 'owner (u)', bits: [0o400, 0o200, 0o100], special: { bit: 0o4000, name: 'SUID' } },
  { who: 'group (g)', bits: [0o40, 0o20, 0o10], special: { bit: 0o2000, name: 'SGID' } },
  { who: 'others (o)', bits: [0o4, 0o2, 0o1], special: { bit: 0o1000, name: 'sticky' } },
]
const PRESETS: [string, string][] = [['644', 'normal file'], ['755', 'script, program'], ['600', 'secret, SSH key'], ['750', 'home folder'], ['777', 'the mistake'], ['4755', 'SUID program'], ['1777', '/tmp']]

/** Port of Linux deck slide 49: rwx boxes ↔ octal ↔ ls -l ↔ symbolic chmod. Checked against real GNU chmod and stat. */
export function ChmodCalculator({ fig }: { fig?: string }) {
  const [mode, setMode] = useState(0o644)
  const [cmd, setCmd] = useState('u+x')
  const [err, setErr] = useState('')
  const id = useId()
  const apply = () => { const r = chmod(mode, cmd.trim()); if (typeof r === 'number') { setMode(r); setErr('') } else setErr(r.error) }

  return (
    <Frame
      fig={fig}
      label="Interactive: chmod calculator"
      caption={<>r = 4, w = 2, x = 1, added up per class. The boxes, the number, the <code>ls -l</code> string and <code>chmod</code> commands are four ways of writing the same bits; results match GNU <code>chmod</code>.</>}
      onReset={() => { setMode(0o644); setCmd('u+x'); setErr('') }}
      toolbar={<>{PRESETS.map(([o, n]) => <button key={o} type="button" className={btn(toOctal(mode) === o)} onClick={() => setMode(parseInt(o, 8))} title={n}>{o}</button>)}</>}
    >
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          {ROWS.map((r) => (
            <div key={r.who} className="flex flex-wrap items-center gap-1.5">
              <span className="w-[5.5rem] shrink-0 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-mute">{r.who}</span>
              {r.bits.map((b, i) => (
                <button key={b} type="button" aria-pressed={!!(mode & b)} onClick={() => setMode(mode ^ b)}
                  aria-label={`${r.who} ${['read', 'write', 'execute'][i]}`}
                  className={cn('size-9 rounded-md border font-mono text-[0.9rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                    mode & b ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]' : 'border-line text-dim')}>
                  {'rwx'[i]}
                </button>
              ))}
              <button type="button" aria-pressed={!!(mode & r.special.bit)} onClick={() => setMode(mode ^ r.special.bit)}
                className={cn('ml-1 rounded-md border px-2 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.08em] transition-colors',
                  mode & r.special.bit ? 'border-signal bg-signal/15 text-signal' : 'border-line text-dim')}>
                {r.special.name}
              </button>
            </div>
          ))}
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <div>
            <div className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">octal</div>
            <div className="font-mono text-[1.6rem] leading-tight text-paper">{toOctal(mode)}</div>
          </div>
          <div>
            <div className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">ls -l</div>
            <div className="font-mono text-[1rem] text-paper">-{toLs(mode)} 1 agent agent 120 notes.txt</div>
          </div>
          <div>
            <label htmlFor={id} className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">apply a command</label>
            <form className="mt-1 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); apply() }}>
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md bg-[#060607] px-3 py-1.5 font-mono text-[0.82rem] text-[#f7f2ee]">
                <span className="text-[#a9c3e8]">$ chmod</span>
                <input id={id} value={cmd} onChange={(e) => setCmd(e.target.value)} spellCheck={false} autoCapitalize="off" className="min-w-0 flex-1 bg-transparent outline-none" />
              </div>
              <button type="submit" className={btn(true)}>run</button>
            </form>
            {err && <p className="mt-1 font-mono text-[0.76rem] text-signal">{err}</p>}
          </div>
        </div>
      </div>
    </Frame>
  )
}
