'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { STEPS } from '@/lib/course/lighthouse/net'

const LANES = ['laptop', 'resolver', 'server'] as const
const NAME = { laptop: 'your laptop · 192.0.2.50', resolver: 'DNS resolver', server: 'server · 192.0.2.10' }

/** Port of Linux deck slide 63: what happens when you type a URL. Documentation addresses. */
export function ConnectionStepper({ fig }: { fig?: string }) {
  const [n, setN] = useState(0)
  const st = STEPS[n]
  const a = LANES.indexOf(st.from), b = LANES.indexOf(st.to)
  return (
    <Frame
      fig={fig}
      label="Interactive: one HTTP connection, packet by packet"
      caption={<>curl http://lab.lighthouse.example.com/: name, handshake, request, response, close. Addresses are documentation examples; sequence numbers are made small to read.</>}
      onReset={() => setN(0)}
      toolbar={<>
        <button type="button" className={btn()} disabled={n === 0} onClick={() => setN(n - 1)}>previous</button>
        <button type="button" className={btn(true)} disabled={n === STEPS.length - 1} onClick={() => setN(n + 1)}>next packet</button>
      </>}
    >
      <div className="grid grid-cols-3 gap-2 text-center font-mono text-[0.68rem] uppercase tracking-[0.08em] text-mute">
        {LANES.map((l) => <div key={l} className={cn('rounded-md border px-1 py-1.5', l === st.from || l === st.to ? 'border-[var(--accent)]/60 text-paper' : 'border-line')}>{NAME[l]}</div>)}
      </div>
      <div className="relative mt-2 h-8" aria-hidden>
        <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-[var(--accent)]" style={{ left: `${(Math.min(a, b) * 2 + 1) * (100 / 6)}%`, width: `${Math.abs(a - b) * (100 / 3)}%` }} />
        <div className={cn('absolute top-1/2 -translate-y-1/2 text-[var(--accent)]', a < b ? '-translate-x-full' : '')} style={{ left: `${(b * 2 + 1) * (100 / 6)}%` }}>{a < b ? '▶' : '◀'}</div>
      </div>
      <div className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-dim">{n + 1}/{STEPS.length} · {st.proto}</div>
      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.78rem] text-[#f7f2ee]">{st.line}</pre>
      <p className="mt-3 min-h-[4.5rem] text-[0.9rem] leading-relaxed text-paper/90" aria-live="polite">{st.explain}</p>
    </Frame>
  )
}
