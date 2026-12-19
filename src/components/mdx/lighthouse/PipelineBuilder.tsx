'use client'
import { useMemo, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { STAGES, makeLog, run, type Stage } from '@/lib/course/lighthouse/pipes'

const START: Stage[] = []
const SHOW = 8

/** Port of Linux deck slide 42: build a pipeline one stage at a time on a synthetic access log. Tools checked against real coreutils. */
export function PipelineBuilder({ fig }: { fig?: string }) {
  const log = useMemo(() => makeLog(), [])
  const [stages, setStages] = useState<Stage[]>(START)
  const outs = useMemo(() => { const o: string[][] = [log]; for (const s of stages) o.push(run(s, o.at(-1)!)); return o }, [log, stages])
  const last = outs.at(-1)!
  return (
    <Frame
      fig={fig}
      label="Interactive: building a pipeline on an access log"
      caption={<>A {log.length}-line synthetic web log (documentation IP ranges, not real clients). Each tool really runs in your browser and gives the same output as GNU coreutils with <code>LC_ALL=C</code>.</>}
      onReset={() => setStages(START)}
      toolbar={<>
        <button type="button" className={btn(true)} onClick={() => setStages(["grep ' /admin'", "cut -d' ' -f1", 'sort', 'uniq -c', 'sort -n', 'tail -1'])}>top on /admin</button>
        <button type="button" className={btn()} onClick={() => setStages(["cut -d' ' -f1", 'sort', 'uniq -c', 'sort -n', 'tail -1'])}>busiest overall</button>
        <button type="button" className={btn()} disabled={!stages.length} onClick={() => setStages(stages.slice(0, -1))}>remove last</button>
      </>}
    >
      <div className="mb-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-dim">add a stage</div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {STAGES.map((s) => <button key={s} type="button" className={btn()} onClick={() => setStages([...stages, s].slice(0, 8))}><span className="normal-case tracking-normal">{s}</span></button>)}
      </div>
      <div className="overflow-x-auto rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.76rem] leading-relaxed text-[#f7f2ee]">
        <div className="whitespace-pre-wrap break-words"><span className="text-[#a9c3e8]">$</span> cat access.log{stages.map((s, i) => <span key={i}> <span className="text-[#ecb487]">|</span> {s}</span>)}</div>
        <div aria-live="polite" className="mt-1">
          {last.slice(0, SHOW).map((l, i) => <div key={i} className={cn('whitespace-pre', stages.length === 0 && 'text-[#f7f2ee]/75')}>{l}</div>)}
          {last.length > SHOW && <div className="text-[#9c968f]">… {last.length - SHOW} more lines</div>}
          {last.length === 0 && <div className="text-[#9c968f]">(nothing)</div>}
        </div>
      </div>
      <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[0.72rem] text-mute" aria-label="Lines after each stage">
        <li>cat <span className="text-paper">{outs[0].length}</span></li>
        {stages.map((s, i) => <li key={i}>→ {s.split(' ')[0]} <span className="text-paper">{outs[i + 1].length}</span></li>)}
        <li className="text-dim">lines</li>
      </ol>
    </Frame>
  )
}
