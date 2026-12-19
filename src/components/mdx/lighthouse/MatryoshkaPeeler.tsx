'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { LAYERS, TOOLS, TOOL_LABEL, outcome, type Tool } from '@/lib/course/lighthouse/peel'

type Entry = { cmd: string; out: string; note: string; good: boolean }

/** Port of Linux deck slide 71: peel round 6's package. Each step replays a real run of the tool on that layer. */
export function MatryoshkaPeeler({ fig }: { fig?: string }) {
  const [at, setAt] = useState(0)
  const [log, setLog] = useState<Entry[]>([])
  const L = LAYERS[at]
  const done = at === LAYERS.length - 1
  const tryTool = (tool: Tool) => {
    const t = L.tries[tool]
    const o = outcome(at, tool)
    setLog((l) => [...l, { cmd: t.cmd, out: t.out, note: o.note, good: o.next !== null }].slice(-4))
    if (o.next !== null) setAt(o.next)
  }

  return (
    <Frame
      fig={fig}
      label="Interactive: peeling the matryoshka"
      caption={<>Built with the kit&apos;s own recipe (base64 → gzip → tar → bzip2 → hex dump) around a fake flag. Every output, error and <code>file</code> verdict is a recorded real run of that tool on that layer.</>}
      onReset={() => { setAt(0); setLog([]) }}
      toolbar={<>{TOOLS.map((t) => <button key={t} type="button" className={btn()} disabled={done} onClick={() => tryTool(t)}><span className="normal-case tracking-normal">{TOOL_LABEL[t]}</span></button>)}</>}
    >
      <ol className="mb-3 flex flex-wrap gap-1" aria-label="Layers">
        {LAYERS.map((x, i) => <li key={i} className={cn('h-1.5 w-8 rounded-full', i < at ? 'bg-[var(--accent)]' : i === at ? 'bg-[var(--accent)]/50' : 'bg-ink-2')} />)}
      </ol>
      <div className="overflow-x-auto rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.76rem] leading-relaxed text-[#f7f2ee]" aria-live="polite">
        {log.map((e, i) => (
          <div key={i} className="mb-1.5">
            <div><span className="text-[#a9c3e8]">$</span> {e.cmd}</div>
            {e.out && <div className={cn('whitespace-pre-wrap', e.good ? 'text-[#f7f2ee]/85' : 'text-[#ecb487]')}>{e.out}</div>}
            <div className={cn('font-sans text-[0.78rem]', e.good ? 'text-[#a9c3e8]' : 'text-[#ecb487]/90')}>{e.good ? '✓ ' : '✗ '}{e.note}</div>
          </div>
        ))}
        <div><span className="text-[#a9c3e8]">$</span> file {L.file}</div>
        <div className="whitespace-pre-wrap text-[#f7f2ee]">{L.fileOut}</div>
        {done && <>
          <div><span className="text-[#a9c3e8]">$</span> cat {L.file}</div>
          <div className="text-[#a9c3e8]">{L.content}</div>
        </>}
      </div>
      <p className="mt-3 text-[0.88rem] text-paper/90">{done ? 'The flag format, with a fake value: on the lab machines, each participant\'s was different.' : <>Layer {at + 1}. Read <code>file</code>&apos;s answer, then pick the tool that undoes it.</>}</p>
    </Frame>
  )
}
