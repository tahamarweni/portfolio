'use client'
import { useMemo, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { schedule, type Proc } from '@/lib/course/lighthouse/kernel'

const TICKS = 40
const COLORS: Record<string, string> = { miner: 'bg-signal/85', backup: 'bg-mint/85', bash: 'bg-violet' }

/** Port of Linux deck slide 11: a few processes, one or two cores, 4 ms slices. */
export function SchedulerTimeline({ fig }: { fig?: string }) {
  const [cores, setCores] = useState(1)
  const [nice, setNice] = useState(false)
  const [keys, setKeys] = useState<number[]>([12, 27])
  const procs: Proc[] = [
    { name: 'miner', nice: nice ? 19 : 0, wants: 'always' },
    { name: 'backup', nice: 0, wants: 'always' },
    { name: 'bash', nice: 0, wants: 'bursts' },
  ]
  const { slots, cpu } = useMemo(() => schedule(procs, cores, TICKS, keys), [cores, nice, keys]) // eslint-disable-line react-hooks/exhaustive-deps
  const total = TICKS * 4 * cores

  return (
    <Frame
      fig={fig}
      label="Interactive: the scheduler sharing cores between processes"
      caption={<>Each square is a 4 ms slice. A CPU-hungry miner and a backup always want to run; bash only wakes when you press a key. A simplified model of Linux&apos;s fair scheduler.</>}
      onReset={() => { setCores(1); setNice(false); setKeys([12, 27]) }}
      toolbar={<>
        <button type="button" className={btn(cores === 1)} onClick={() => setCores(1)}>1 core</button>
        <button type="button" className={btn(cores === 2)} onClick={() => setCores(2)}>2 cores</button>
        <button type="button" className={btn(nice)} onClick={() => setNice(!nice)}>nice 19 the miner</button>
        <button type="button" className={btn()} onClick={() => setKeys([...keys, Math.min(TICKS - 1, (keys.at(-1) ?? 0) + 5)].slice(-6))}>you type a key</button>
      </>}
    >
      <div className="overflow-x-auto">
        <div className="min-w-[30rem] space-y-1.5" role="img" aria-label={`Timeline of ${TICKS} slices on ${cores} core${cores > 1 ? 's' : ''}: ${Object.entries(cpu).map(([k, v]) => `${k} ${v} ms`).join(', ')}`}>
          {Array.from({ length: cores }, (_, c) => (
            <div key={c} className="flex items-center gap-2">
              <span className="w-12 shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-mute">core {c}</span>
              <div className="flex flex-1 gap-[2px]">
                {slots.map((row, t) => <span key={t} className={cn('h-6 flex-1 rounded-[2px]', row[c] ? COLORS[row[c]!] : 'bg-ink-2')} title={`${t * 4}–${t * 4 + 4} ms: ${row[c] ?? 'idle'}`} />)}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <span className="w-12 shrink-0" />
            <div className="flex flex-1 justify-between font-mono text-[0.62rem] text-dim"><span>0 ms</span><span>{TICKS * 2} ms</span><span>{TICKS * 4} ms</span></div>
          </div>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.82rem]" aria-live="polite">
        {procs.map((p) => (
          <li key={p.name} className="flex items-center gap-1.5 text-paper">
            <span aria-hidden className={cn('size-2.5 rounded-[2px]', COLORS[p.name])} />
            {p.name}{p.nice ? ` (nice ${p.nice})` : ''} <span className="font-mono text-[0.75rem] text-mute">{cpu[p.name]} ms · {Math.round((cpu[p.name] / total) * 100)}%</span>
          </li>
        ))}
      </ul>
      {nice && cores > 1 && <p className="mt-2 text-[0.82rem] text-mute">With two cores, each busy process gets a core to itself, so <code>nice</code> changes almost nothing: priorities only matter when processes compete for the same core.</p>}
    </Frame>
  )
}
