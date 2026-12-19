'use client'
import { useEffect, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { START, forest, kill, stayDead, tick, type Sig, type State } from '@/lib/course/lighthouse/procs'

const SIGS: Sig[] = ['TERM', 'INT', 'USR1', 'KILL']
type Line = { text: string; tone: 'cmd' | 'err' | 'note' | 'event' }

/** Port of Linux deck slide 57 + round 4: a process tree you can signal. Behaviour modelled on the workshop kit. */
export function ProcessTreeSignals({ fig }: { fig?: string }) {
  // process state and terminal log live together so the clock tick stays a pure update
  const [{ s, log }, setW] = useState<{ s: State; log: Line[] }>({ s: START, log: [] })
  const [sel, setSel] = useState(40)
  const [scan, setScan] = useState<string | null>(null)

  useEffect(() => {
    if (!s.pending.length) return
    const id = setInterval(() => {
      setW((w) => { const r = tick(w.s, 1); return { s: r.s, log: [...w.log, ...r.events.map((t) => ({ text: t, tone: 'event' as const }))].slice(-7) } })
    }, 1000)
    return () => clearInterval(id)
  }, [s.pending.length])

  const send = (sig: Sig) => {
    const r = kill(s, sel, sig)
    setScan(null)
    setW((w) => ({ s: r.s, log: [...w.log, { text: `$ kill -${sig} ${sel}`, tone: 'cmd' as const }, ...(r.out ? [{ text: r.out, tone: 'err' as const }] : []), { text: r.effect, tone: 'note' as const }].slice(-7) }))
  }
  const rows = forest(s)
  const selected = s.procs.find((p) => p.pid === sel)

  return (
    <Frame
      fig={fig}
      label="Interactive: a process tree and signals"
      caption={<>The lab&apos;s round 4, as <code>ps -ef --forest</code> would show it. You are agent. Kill the miner alone and watch; then try the parent first. Behaviour follows the workshop&apos;s own scripts.</>}
      onReset={() => { setW({ s: START, log: [] }); setSel(40); setScan(null) }}
      toolbar={<>
        {SIGS.map((g) => <button key={g} type="button" className={btn(false, g === 'KILL' ? 'danger' : 'accent')} disabled={!selected} onClick={() => send(g)}>kill -{g}</button>)}
        <button type="button" className={btn(true)} onClick={() => setScan(stayDead(s) ? '✓ Stay dead: the miner and its respawner are gone.' : s.procs.some((p) => p.comm === 'sysupdated') ? '✗ The respawner is still running: it will bring the miner back.' : '✗ The miner is still running.')}>Scan</button>
      </>}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 overflow-x-auto">
          <div className="mb-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-dim">uid · pid · ppid · cmd</div>
          <ul role="radiogroup" aria-label="Processes" className="min-w-[22rem] space-y-0.5 font-mono text-[0.74rem]">
            {rows.map(({ p, depth }) => (
              <li key={p.pid}>
                <button type="button" role="radio" aria-checked={p.pid === sel} onClick={() => setSel(p.pid)}
                  className={cn('flex w-full items-baseline gap-2 rounded-sm px-1.5 py-0.5 text-left transition-colors', p.pid === sel ? 'bg-[var(--accent)]/15 text-paper' : 'text-paper/80 hover:bg-ink-2')}>
                  <span className={cn('w-10 shrink-0', p.user === 'agent' ? 'text-[var(--accent)]' : 'text-mute')}>{p.user}</span>
                  <span className="w-8 shrink-0 text-right">{p.pid}</span>
                  <span className="w-8 shrink-0 text-right text-mute">{p.ppid}</span>
                  <span className="truncate" style={{ paddingLeft: `${depth * 0.9}rem` }}>{depth ? '\\_ ' : ''}{p.comm === 'sshd' || p.comm === 'bash' ? p.cmd.replace(' /usr/sbin/sshd [listener]', ' [listener]') : p.comm}</span>
                </button>
              </li>
            ))}
          </ul>
          {selected && <p className="mt-2 break-words font-mono text-[0.7rem] text-mute"><span className="text-dim">cmd: </span>{selected.cmd}{selected.note && <span className="font-sans text-[0.78rem] text-paper/70"> · {selected.note}</span>}</p>}
        </div>
        <div className="min-w-0 space-y-3">
          <div className="min-h-[9rem] rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.74rem] leading-relaxed" aria-live="polite">
            {log.length === 0 && <div className="text-[#9c968f]">pick a process, then a signal</div>}
            {log.map((l, i) => <div key={i} className={cn('break-words', l.tone === 'cmd' ? 'text-[#f7f2ee]' : l.tone === 'err' ? 'text-[#ecb487]' : l.tone === 'event' ? 'text-[#a9c3e8]' : 'font-sans text-[0.78rem] text-[#f7f2ee]/70')}>{l.text}</div>)}
          </div>
          <div className="font-mono text-[0.72rem]"><span className="text-dim">~/evidence/beacon.txt: </span><span className="break-all text-paper/85">{s.beaconSays ?? '(empty)'}</span></div>
          {scan && <p className={cn('text-[0.86rem]', scan.startsWith('✓') ? 'text-[var(--accent)]' : 'text-signal')}>{scan}</p>}
        </div>
      </div>
    </Frame>
  )
}
