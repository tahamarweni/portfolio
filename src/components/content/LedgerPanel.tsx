import Link from 'next/link'
import type { Ledger } from '@/lib/ledgers'

const monthOf = (t: number) => new Date(t).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/**
 * The ledger, drawn: big numbers, one bar for proportions, a timeline strip with a tick per item, and a
 * short ranked list. Hairlines and mono labels, no ornament; it reads at a glance and scales with the content.
 */
export function LedgerPanel({ ledger }: { ledger: Ledger }) {
  const { stats, split, strip, ranks } = ledger
  const total = split?.parts.reduce((s, p) => s + p.count, 0) ?? 0
  const times = strip?.items.map((i) => new Date(i.date).getTime()) ?? []
  const t0 = Math.min(...times), t1 = Math.max(...times), span = Math.max(1, t1 - t0)
  const max = Math.max(1, ...(ranks?.items.map((i) => i.count) ?? [1]))

  return (
    <div className="relative rounded-2xl border border-paper/[0.08] bg-ink/60 p-6 backdrop-blur-md md:p-7">
      {/* numbers */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dd className="font-mono text-3xl tracking-tight text-paper">{s.value}</dd>
            <dt className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim">{s.label}</dt>
          </div>
        ))}
      </dl>

      {/* proportions */}
      {split && total > 0 && (
        <div className="mt-7">
          <div className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">{split.label}</div>
          <div className="flex h-2 gap-[3px] overflow-hidden rounded-full">
            {split.parts.map((p) => <span key={p.label} title={`${p.label}: ${p.count}`} className="h-full rounded-full" style={{ flexGrow: p.count, background: p.color, opacity: 0.85 }} />)}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.7rem] text-mute">
            {split.parts.map((p) => {
              const inner = <><span className="size-1.5 rounded-full" style={{ background: p.color }} />{p.label}<span className="text-dim">{p.count}</span></>
              return p.href
                ? <a key={p.label} href={p.href} className="cursor-target flex items-center gap-1.5 transition hover:text-paper">{inner}</a>
                : <span key={p.label} className="flex items-center gap-1.5">{inner}</span>
            })}
          </div>
        </div>
      )}

      {/* timeline: a tick per item, placed by date */}
      {strip && strip.items.length > 0 && (
        <div className="mt-7">
          <div className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">{strip.label}</div>
          <div className="relative h-9 border-b border-paper/[0.1]">
            {strip.items.map((it, i) => {
              const x = ((new Date(it.date).getTime() - t0) / span) * 100
              return (
                <Link key={it.href + i} href={it.href} aria-label={it.title} style={{ left: `${x}%` }}
                  className="cursor-target group absolute bottom-0 flex h-full w-2 -translate-x-1/2 justify-center">
                  <span className="mt-auto h-5 w-[2px] rounded-full opacity-70 transition-all duration-200 group-hover:h-full group-hover:w-[3px] group-hover:opacity-100" style={{ background: it.color }} />
                  <span className={`pointer-events-none absolute bottom-full z-10 mb-1.5 whitespace-nowrap rounded-md border border-paper/10 bg-ink px-2 py-1 font-mono text-[0.66rem] text-paper opacity-0 shadow-lg transition group-hover:opacity-100 ${x > 70 ? 'right-0' : x < 30 ? 'left-0' : ''}`}>
                    {it.title}
                  </span>
                </Link>
              )
            })}
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[0.6rem] text-dim">
            <span>{monthOf(t0)}</span><span>{monthOf(t1)}</span>
          </div>
        </div>
      )}

      {/* ranked */}
      {ranks && ranks.items.length > 0 && (
        <div className="mt-7">
          <div className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">{ranks.label}</div>
          <ul className="space-y-2">
            {ranks.items.map((r) => {
              const row = (
                <>
                  <span className="truncate text-mute transition group-hover:text-paper">{r.label}</span>
                  {r.segments ? (
                    <span className="flex gap-[3px]">
                      {Array.from({ length: r.count }, (_, i) => <span key={i} className="h-2 w-2.5 rounded-[2px] opacity-75 transition group-hover:opacity-100" style={{ background: r.color ?? 'var(--color-paper)' }} />)}
                    </span>
                  ) : (
                    <span className="h-1 rounded-full bg-paper/25 transition group-hover:bg-[var(--accent)]" style={{ width: `${(r.count / max) * 100}%` }} />
                  )}
                  <span className="text-right text-dim">{r.count}</span>
                </>
              )
              const cls = 'group grid grid-cols-[minmax(0,11rem)_1fr_1.5rem] items-center gap-3 font-mono text-[0.72rem]'
              return <li key={r.label}>{r.href ? <Link href={r.href} className={`cursor-target ${cls}`}>{row}</Link> : <div className={cls}>{row}</div>}</li>
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
