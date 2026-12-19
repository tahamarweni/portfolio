'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { DIR_OPS, classBits, dirOp, toLs, toOctal, type DirOp, type Who } from '@/lib/course/lighthouse/chmod'

const MODES = [0o755, 0o750, 0o700, 0o711, 0o744, 0o733, 0o777]
const WHO: { id: Who; label: string }[] = [{ id: 'owner', label: 'you are agent (owner)' }, { id: 'group', label: 'you are in group agent' }, { id: 'other', label: 'you are someone else' }]

/** Port of Linux deck slide 50: what r, w and x mean on a folder. Outcomes and messages checked against real GNU tools. */
export function DirPermissionSim({ fig }: { fig?: string }) {
  const [mode, setMode] = useState(0o750)
  const [who, setWho] = useState<Who>('other')
  const bits = classBits(mode, who)
  return (
    <Frame
      fig={fig}
      label="Interactive: permissions on a folder"
      caption={<>The folder <code>case</code> belongs to agent, group agent, and holds <code>notes.txt</code> (mode 644). Pick the folder&apos;s mode and who you are. Root ignores all of this.</>}
      onReset={() => { setMode(0o750); setWho('other') }}
      toolbar={<>{MODES.map((m) => <button key={m} type="button" className={btn(m === mode)} onClick={() => setMode(m)}>{toOctal(m)}</button>)}</>}
    >
      <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Who you are">
        {WHO.map((w) => <button key={w.id} type="button" role="radio" aria-checked={w.id === who} className={btn(w.id === who)} onClick={() => setWho(w.id)}><span className="normal-case tracking-normal">{w.label}</span></button>)}
      </div>
      <div className="mb-3 font-mono text-[0.82rem] text-paper">
        d<span className={cn(who === 'owner' && 'rounded-sm bg-[var(--accent)]/20 text-[var(--accent)]')}>{toLs(mode).slice(0, 3)}</span>
        <span className={cn(who === 'group' && 'rounded-sm bg-[var(--accent)]/20 text-[var(--accent)]')}>{toLs(mode).slice(3, 6)}</span>
        <span className={cn(who === 'other' && 'rounded-sm bg-[var(--accent)]/20 text-[var(--accent)]')}>{toLs(mode).slice(6)}</span>
        <span className="text-mute"> 2 agent agent 4096 case</span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2" aria-live="polite">
        {(Object.keys(DIR_OPS) as DirOp[]).map((op) => {
          const r = dirOp(bits, op)
          return (
            <li key={op} className={cn('rounded-md border px-3 py-2', r.ok ? 'border-[var(--accent)]/40' : 'border-signal/40')}>
              <div className="flex items-baseline gap-2 font-mono text-[0.8rem]">
                <span aria-hidden className={r.ok ? 'text-[var(--accent)]' : 'text-signal'}>{r.ok ? '✓' : '✗'}</span>
                <span className="text-paper">$ {DIR_OPS[op]}</span>
              </div>
              {r.out && <div className={cn('mt-0.5 break-words font-mono text-[0.72rem]', r.ok ? 'text-paper/75' : 'text-signal')}>{r.out}</div>}
              <p className="mt-1 text-[0.8rem] leading-snug text-mute">{r.why}</p>
            </li>
          )
        })}
      </ul>
    </Frame>
  )
}
