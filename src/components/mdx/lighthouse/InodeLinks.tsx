'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { OPS, START, apply, cat, lsli, type FS, type Op } from '@/lib/course/lighthouse/inodes'

type Line = { cmd: string; out: string }

/** Port of Linux deck slide 35: names point to inodes; hard links vs symlinks. Checked against real coreutils. */
export function InodeLinks({ fig }: { fig?: string }) {
  const [fs, setFs] = useState<FS>(START)
  const [log, setLog] = useState<Line[]>([])
  const run = (op: Op) => { const r = apply(fs, op); setFs(r.fs); setLog((l) => [...l, { cmd: OPS[op], out: r.out }].slice(-6)) }
  const read = (name: string) => setLog((l) => [...l, { cmd: `cat ${name}`, out: cat(fs, name) }].slice(-6))
  const rows = lsli(fs)
  const inodes = Object.entries(fs.inodes).filter(([, v]) => v)

  return (
    <Frame
      fig={fig}
      label="Interactive: names, inodes, hard links and symlinks"
      caption={<>Try them in order: both links, remove the original, then <code>cat</code> each. Then recreate <code>report.txt</code> and read the symlink again. Every result matches real <code>ln</code>, <code>rm</code> and <code>cat</code>.</>}
      onReset={() => { setFs(START); setLog([]) }}
      toolbar={<>{(Object.keys(OPS) as Op[]).map((o) => <button key={o} type="button" className={btn()} onClick={() => run(o)}><span className="normal-case tracking-normal">{OPS[o]}</span></button>)}</>}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <div className="mb-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">names in the folder → inode</div>
          <ul className="space-y-1.5">
            {rows.map((r) => (
              <li key={r.name} className="flex flex-wrap items-center gap-2 font-mono text-[0.8rem]">
                <button type="button" onClick={() => read(r.name)} className="rounded-sm border border-line-2 px-1.5 py-0.5 text-paper hover:border-[var(--accent)]" aria-label={`cat ${r.name}`}>{r.name}</button>
                <span aria-hidden className="text-dim">→</span>
                {r.sym ? <span className="text-violet">“{r.sym}” <span className="text-mute">(a path)</span></span> : <span className="text-[var(--accent)]">inode {r.ino}</span>}
                <span className="text-mute">{r.sym ? 'l' : '-'} · {r.links} link{r.links > 1 ? 's' : ''}</span>
              </li>
            ))}
            {rows.length === 0 && <li className="text-[0.85rem] text-mute">No names left.</li>}
          </ul>
          <div className="mt-3 mb-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">inodes (no names inside)</div>
          <ul className="space-y-1">
            {inodes.filter(([ino]) => !rows.some((r) => r.sym && String(r.ino) === ino)).map(([ino, v]) => (
              <li key={ino} className="font-mono text-[0.78rem] text-paper/85"><span className="text-[var(--accent)]">{ino}</span> · “{v.data}”</li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.76rem] leading-relaxed text-[#f7f2ee]" aria-live="polite">
          {log.length === 0 && <div className="text-[#9c968f]">click a command above, or a name to cat it</div>}
          {log.map((l, i) => (
            <div key={i}>
              <div><span className="text-[#a9c3e8]">$</span> {l.cmd}</div>
              {l.out && <div className={cn('whitespace-pre-wrap break-words', /No such|failed|cannot/.test(l.out) ? 'text-[#ecb487]' : 'text-[#f7f2ee]/85')}>{l.out}</div>}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  )
}
