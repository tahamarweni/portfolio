'use client'
import { useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { LOCKOUT, MEASURED_RATE, SPACES, human, worstCase } from '@/lib/course/lighthouse/net'

// log10 seconds on the axis
const MIN = -1, MAX = 24
const TICKS: [number, string][] = [[0, '1 s'], [Math.log10(3600), '1 h'], [Math.log10(86400 * 365.25), '1 yr'], [Math.log10(86400 * 365.25 * 1e3), '1,000 yr'], [Math.log10(86400 * 365.25 * 1e6), '1M yr'], [Math.log10(86400 * 365.25 * 13.8e9), 'universe']]
const pos = (sec: number) => `${((Math.min(MAX, Math.max(MIN, Math.log10(Math.max(sec, 1e-9)))) - MIN) / (MAX - MIN)) * 100}%`
const fmtRate = (r: number) => (r >= 1e6 ? `${(r / 1e6).toLocaleString('en-US')} million` : r.toLocaleString('en-US'))

/** Keyspace vs time to try everything. Computed from the keyspace and the rate, not measured (except the default rate). */
export function BruteForceChart({ fig }: { fig?: string }) {
  const DEFAULT = Math.log10(MEASURED_RATE)
  const [exp, setExp] = useState(DEFAULT) // rate = 10^exp guesses per second
  const [lockout, setLockout] = useState(false)
  const id = useId()
  const rate = 10 ** exp
  return (
    <Frame
      fig={fig}
      label="Interactive chart: how long a brute force takes"
      caption={<>Worst case: every candidate tried once. <strong>Computed</strong> from the keyspace and the rate, not measured. The default rate, about a million guesses a second, is what the round-5 vault&apos;s own code took from <code>seq -w 0 9999 | nc</code> over localhost on my laptop. Lockout: {LOCKOUT.tries} tries, then {LOCKOUT.seconds / 60} minutes locked.</>}
      onReset={() => { setExp(DEFAULT); setLockout(false) }}
      toolbar={<button type="button" aria-pressed={lockout} className={btn(lockout)} onClick={() => setLockout(!lockout)}>lockout after {LOCKOUT.tries} tries</button>}
    >
      <label htmlFor={id} className="flex flex-wrap items-baseline justify-between gap-2 text-[0.86rem] text-paper/90">
        <span>guesses per second: <span className="font-mono text-paper">{fmtRate(rate)}</span>{exp === DEFAULT && <span className="text-mute"> (measured on the vault, locally)</span>}</span>
        <span className="font-mono text-[0.66rem] text-dim">1 → 10 billion</span>
      </label>
      <input id={id} type="range" min={0} max={10} step={1} value={exp} onChange={(e) => setExp(+e.target.value)} className="mt-1 w-full accent-[var(--accent)]" />

      <div className="mt-4 space-y-3" role="img" aria-label={SPACES.map((s) => `${s.label}: ${human(worstCase(s.size, rate, lockout))}`).join('; ')}>
        {SPACES.map((s) => {
          const t = worstCase(s.size, rate, lockout)
          return (
            <div key={s.id} title={`${s.label} · ${s.size.toLocaleString('en-US')} candidates · ${human(t)}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[0.8rem]">
                <span className="text-paper">{s.label} <span className="font-mono text-[0.7rem] text-mute">{s.size.toExponential(1).replace('e+', '×10^')}</span></span>
                <span className="font-mono text-[0.76rem] text-paper">{human(t)}</span>
              </div>
              <div className="relative mt-1 h-2.5 rounded-full bg-ink-2">
                <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--accent)] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: pos(t) }} />
              </div>
            </div>
          )
        })}
        <div className="relative h-5 font-mono text-[0.6rem] text-dim" aria-hidden>
          {TICKS.map(([v, l]) => <span key={l} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${((v - MIN) / (MAX - MIN)) * 100}%` }}>|<br />{l}</span>)}
        </div>
      </div>
      <p className="mt-5 text-[0.86rem] leading-relaxed text-paper/85">
        {lockout ? <>With a lockout, the guess rate stops mattering: the attacker gets {LOCKOUT.tries} tries every {LOCKOUT.seconds / 60} minutes whatever their hardware. A 4-digit PIN goes from a hundredth of a second to weeks. That&apos;s why a 4-digit card PIN can be enough: the card blocks after a few wrong tries.</>
          : <>The scale is logarithmic: each step right is ten times longer. Length and alphabet multiply the keyspace; speed only divides it.</>}
      </p>
    </Frame>
  )
}
