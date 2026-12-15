'use client'
import CountUp from '@/components/reactbits/CountUp'

export function Telemetry({ items }: { items: { value: number; prefix?: string; suffix?: string; label: string; note: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3 lg:grid-cols-6">
      {items.map((s) => (
        <div key={s.label} className="group relative bg-ink-1 p-6 transition hover:bg-ink-2">
          <div className="font-mono text-4xl tracking-tight text-paper md:text-5xl">
            {s.prefix}<CountUp to={s.value} duration={1.6} trigger="view" />{s.suffix}
          </div>
          <div className="mt-3 font-mono text-[0.75rem] uppercase tracking-[0.18em] text-[var(--accent-hi)]">{s.label}</div>
          <div className="mt-1 text-xs text-dim">{s.note}</div>
          <span className="absolute right-3 top-3 size-1.5 rounded-full bg-line-2 transition group-hover:bg-[var(--accent)]" />
        </div>
      ))}
    </div>
  )
}
