import { Frame } from '@/components/mdx/course/Frame'
import { RUNS } from '@/lib/course/lighthouse/platform'

const MAX = 16 // seconds on the axis
const SHADE = ['bg-[var(--accent)]/35', 'bg-[var(--accent)]/65', 'bg-[var(--accent)]']
const NAMES = ['p50', 'p95', 'max']
const fmt = (s: number) => `${s.toFixed(1)} s`

function Bars({ values, run }: { values: number[]; run: string }) {
  return (
    <div className="space-y-[2px]">
      {values.map((v, i) => (
        <div key={i} className="flex items-center gap-2" title={`${run} · ${NAMES[i]}: ${fmt(v)}`}>
          <div className="relative h-2.5 flex-1">
            <div className={`absolute inset-y-0 left-0 rounded-r ${SHADE[i]}`} style={{ width: `${(v / MAX) * 100}%` }} />
          </div>
          <span className="w-[5.5rem] shrink-0 whitespace-nowrap text-right font-mono text-[0.68rem] text-paper/85">{NAMES[i]} {fmt(v)}</span>
        </div>
      ))}
    </div>
  )
}

/** The two real load tests from FACTS.md, as grouped bars on one seconds axis. */
export function LoadTestChart({ fig }: { fig?: string }) {
  const blocks = [
    { title: 'Lab login (rounds 1–6)', get: (r: (typeof RUNS)[number]) => r.lab as number[] },
    { title: 'Incident login (finale)', get: (r: (typeof RUNS)[number]) => r.incident as number[] },
  ]
  return (
    <Frame
      fig={fig}
      label="Chart: SSH login times in the two load tests"
      toolbar={<span className="font-mono text-[0.64rem] uppercase tracking-[0.12em] text-mute">real runs · not simulated</span>}
      caption={<>Measured on the real AWS setup: 50 throw-away participants, 25 per lab server, each logging in over SSH, running a burst of real commands, then logging in to the finale box, while the scoreboard was hammered in parallel. Both runs: 50 of 50 logins succeeded. No max was recorded for the incident logins.</>}
    >
      <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.66rem] text-mute" aria-hidden>
        {NAMES.map((n, i) => <span key={n} className="flex items-center gap-1.5"><span className={`inline-block h-2.5 w-4 rounded-sm ${SHADE[i]}`} />{n}</span>)}
      </div>
      <div className="mt-3 space-y-5">
        {blocks.map((b) => (
          <section key={b.title} aria-label={b.title}>
            <h4 className="m-0 text-[0.84rem] font-medium text-paper">{b.title}</h4>
            <div className="mt-2 space-y-3">
              {RUNS.map((r) => (
                <div key={r.id}>
                  <div className="mb-1 text-[0.76rem] text-mute">{r.label}</div>
                  <Bars values={b.get(r)} run={r.label} />
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="relative mr-[6rem] h-4 border-t border-line font-mono text-[0.6rem] text-dim" aria-hidden>
          {[0, 5, 10, 15].map((t) => <span key={t} className="absolute top-0.5 -translate-x-1/2 whitespace-nowrap" style={{ left: `${(t / MAX) * 100}%` }}>{t} s</span>)}
        </div>
      </div>
      <details className="mt-3 text-[0.8rem] text-paper/85">
        <summary className="cursor-pointer font-mono text-[0.66rem] uppercase tracking-[0.12em] text-mute">numbers</summary>
        <ul className="mt-2 space-y-1">
          {RUNS.map((r) => (
            <li key={r.id}><strong className="font-medium">{r.label}</strong>: lab login p50 {fmt(r.lab[0])}, p95 {fmt(r.lab[1])}, max {fmt(r.lab[2])}; incident login p50 {fmt(r.incident[0])}, p95 {fmt(r.incident[1])}; website p50 {r.web[0]} ms, p95 {r.web[1]} ms; {r.ok} OK.</li>
          ))}
        </ul>
      </details>
    </Frame>
  )
}
