'use client'
import { useEffect, useRef, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { LOOKS, START, fixes, look, run, scan, type Box, type Check, type Topic } from '@/lib/course/lighthouse/incident'

type Entry = { cmd: string; out: string; note?: string }
type W = { box: Box; seen: Topic[]; log: Entry[]; report: Check[] | null }
const INIT: W = { box: START, seen: [], log: [], report: null }
const LABEL: Record<string, string> = { 'fx-cron': 'Scheduled return', 'fx-key': 'Spare key', 'fx-user': 'Second root', 'fx-suid': 'Magic shell', 'fx-proc': 'Listener', 'fx-clean': 'Surgeon' }

/** The finale as a scripted root shell over a simulated box (not a real shell). Scan = the kit's scanner logic. */
export function IncidentHunt({ fig }: { fig?: string }) {
  const [w, setW] = useState<W>(INIT)
  const out = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = out.current; if (el) el.scrollTop = el.scrollHeight }, [w.log.length])

  const doLook = (cmd: string, topic: Topic) => setW((s) => ({ ...s, seen: s.seen.includes(topic) ? s.seen : [...s.seen, topic], log: [...s.log, { cmd, out: look(s.box, cmd) }].slice(-12), report: null }))
  const doFix = (cmd: string) => setW((s) => { const r = run(s.box, cmd); return { ...s, box: r.box, log: [...s.log, { cmd, out: r.out, note: r.note }].slice(-12), report: null } })
  const offered = fixes(w.box, new Set(w.seen))

  return (
    <Frame
      fig={fig}
      label="Interactive: the finale, five backdoors on a simulated root shell"
      caption={<>A scripted simulation, not a real shell. Outputs were captured from the workshop&apos;s own finale image; <em>Scan</em> applies the same checks as the real scanner, and gave the same verdicts in every case I replayed. Keys are shortened, the attacker&apos;s address is a documentation one.</>}
      onReset={() => setW(INIT)}
      toolbar={<button type="button" className={btn(true)} onClick={() => setW((s) => ({ ...s, report: scan(s.box) }))}>scan</button>}
    >
      <div className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-dim">look</div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {LOOKS.map((l) => (
          <button key={l.cmd} type="button" onClick={() => doLook(l.cmd, l.topic)} className="rounded border border-line bg-ink-2 px-2 py-1 text-left font-mono text-[0.7rem] text-paper/90 hover:border-[var(--accent)]/60">{l.cmd}</button>
        ))}
      </div>

      <div ref={out} className="mt-3 h-64 overflow-y-auto rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.72rem] leading-relaxed text-[#f7f2ee]" aria-live="polite">
        {w.log.length === 0 && <div className="text-[#8b8a87]">You are root on lighthouse-prod. Look around first: pick a command above.</div>}
        {w.log.map((e, i) => (
          <div key={i} className="mb-2">
            <div className="break-all"><span className="text-[#ff7b72]">root@lighthouse-prod</span>:~# {e.cmd}</div>
            {e.out && <div className="whitespace-pre-wrap break-all">{e.out}</div>}
            {e.note && <div className="mt-0.5 text-[#e3b35a]"># {e.note}</div>}
          </div>
        ))}
      </div>

      <div className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-dim">remove {offered.length === 0 && <span className="normal-case tracking-normal">· appears once you have looked</span>}</div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {offered.map((c) => (
          <button key={c} type="button" onClick={() => doFix(c)} className="rounded border border-[var(--accent)]/40 px-2 py-1 text-left font-mono text-[0.7rem] text-paper/90 hover:bg-[var(--accent)]/10">{c}</button>
        ))}
      </div>

      {w.report && (
        <ul className="mt-4 space-y-1 text-[0.84rem]" aria-label="scan results">
          {w.report.map((c) => (
            <li key={c.id} className="flex items-baseline gap-2">
              <span aria-hidden className={cn('font-mono', c.ok ? 'text-[var(--accent)]' : 'text-mute')}>{c.ok ? '✓' : '·'}</span>
              <span className={cn(c.ok ? 'text-paper' : 'text-paper/70', c.id === 'fx-clean' && 'font-medium')}>{LABEL[c.id]}</span>
              <span className="text-mute">{c.msg}</span>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  )
}
