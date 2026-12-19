'use client'
import { useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { FILES, VARS, expand } from '@/lib/course/lighthouse/expand'

const PRESETS = ['ls *.log', 'echo *.pdf', 'cat my file.txt', 'cat "$NAME"', "echo '$USER' \"$USER\"", 'echo report-?.txt', 'cat -', 'echo $P', 'echo ~/{notes,welcome}.txt']
const START = 'ls *.log'

/** Type a command line; see the words the program will actually receive. Modelled on bash(1) EXPANSION, checked against bash 5.3. */
export function ExpansionVisualizer({ fig }: { fig?: string }) {
  const [src, setSrc] = useState(START)
  const id = useId()
  const r = expand(src)
  const top = FILES.filter((f) => !f.slice(0, -1).includes('/'))

  return (
    <Frame
      fig={fig}
      label="Interactive: what bash does to your command before the program runs"
      caption={<>Covers wildcards, <code>~</code>, <code>$VARIABLES</code>, braces, quotes and backslashes for one simple command. Checked against real bash 5.3 on the same files (sorted as with <code>LC_ALL=C</code>).</>}
      onReset={() => setSrc(START)}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3 text-[0.8rem]">
          <div>
            <div className="mb-1 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">you are in /home/agent</div>
            <ul className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-paper/85 md:block md:space-y-0.5">
              {top.map((f) => <li key={f} className={f.startsWith('.') ? 'text-mute' : f.endsWith('/') ? 'text-[var(--accent)]' : ''}>{f.includes(' ') ? `'${f}'` : f}</li>)}
            </ul>
            <div className="mt-1 font-mono text-[0.7rem] text-mute">evidence/ holds .notes, dump.bin, staff.csv</div>
          </div>
          <div>
            <div className="mb-1 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">variables</div>
            <ul className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-paper/85 md:block md:space-y-0.5">
              {Object.entries(VARS).filter(([k]) => k !== 'HOME').map(([k, v]) => <li key={k}>{k}=&apos;{v}&apos;</li>)}
            </ul>
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor={id} className="mb-1 block font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">your command</label>
          <div className="flex items-center gap-2 rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.85rem] text-[#f7f2ee]">
            <span className="text-[#a9c3e8]" aria-hidden>$</span>
            <input id={id} value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off"
              className="min-w-0 flex-1 bg-transparent outline-none" />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => <button key={p} type="button" className={btn(p === src)} onClick={() => setSrc(p)}><span className="normal-case tracking-normal">{p}</span></button>)}
          </div>

          <div className="mt-4" aria-live="polite">
            {!r.ok ? (
              <p className="rounded-md border border-signal/40 px-3 py-2 text-[0.88rem] text-paper">{r.error}</p>
            ) : (
              <>
                <div className="mb-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">the program receives</div>
                <ol className="flex flex-wrap gap-1.5">
                  {r.argv.map((a, i) => (
                    <li key={i} className="flex min-w-0 items-stretch overflow-hidden rounded-md border border-line-2">
                      <span className="bg-ink-2 px-1.5 py-1 font-mono text-[0.62rem] text-dim">{i === 0 ? 'cmd' : i}</span>
                      <span className="break-all px-2 py-1 font-mono text-[0.8rem] text-paper">{a === '' ? <em className="text-mute">(empty)</em> : a.replaceAll(' ', '␣')}</span>
                    </li>
                  ))}
                </ol>
                {r.notes.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[0.86rem] leading-relaxed text-paper/90">
                    {r.notes.map((n) => <li key={n} className="flex gap-2"><span aria-hidden className="text-[var(--accent)]">›</span><span>{n}</span></li>)}
                  </ul>
                )}
                <details className="mt-3 text-[0.8rem]">
                  <summary className="cursor-pointer font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">step by step</summary>
                  <ol className="mt-2 space-y-1.5">
                    {r.steps.map((s) => (
                      <li key={s.name} className="grid gap-1 sm:grid-cols-[11rem_minmax(0,1fr)]">
                        <span className="text-mute">{s.name}</span>
                        <span className="break-all font-mono text-paper/85">{s.words.map((w) => `⟨${w}⟩`).join(' ')}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </>
            )}
          </div>
        </div>
      </div>
    </Frame>
  )
}
