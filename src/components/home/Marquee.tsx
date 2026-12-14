export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items]
  return (
    <div className="relative overflow-hidden border-y border-line bg-ink-1 py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-marquee gap-10 font-mono text-sm text-dim">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            {t}<span className="text-[var(--accent)]">/</span>
          </span>
        ))}
      </div>
    </div>
  )
}
