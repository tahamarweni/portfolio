import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function SectionHead({ index, kicker, title, children, href, cta }: {
  index?: string; kicker: string; title: ReactNode; children?: ReactNode; href?: string; cta?: string
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
      <div className="max-w-2xl">
        <div className="label flex items-center gap-3">
          {index && <span className="text-[var(--accent)]">{index}</span>}
          <span className="h-px w-8 bg-line-2" />
          {kicker}
        </div>
        <h2 className="display mt-4 text-4xl leading-[1.05] text-paper md:text-6xl">{title}</h2>
        {children && <p className="mt-4 text-mute">{children}</p>}
      </div>
      {href && (
        <Link href={href} className="group font-mono text-sm text-mute transition hover:text-paper">
          <span className="text-[var(--accent)]">[</span> {cta ?? 'view all'} <span className="inline-block transition group-hover:translate-x-1">→</span> <span className="text-[var(--accent)]">]</span>
        </Link>
      )}
    </div>
  )
}

export function Tag({ children, href, className }: { children: ReactNode; href?: string; className?: string }) {
  const cls = cn('inline-flex items-center rounded-sm border border-line bg-ink-2/60 px-2 py-0.5 font-mono text-[0.75rem] text-mute transition', href && 'hover:border-[var(--accent)] hover:text-paper', className)
  return href ? <Link href={href} className={cls}>#{children}</Link> : <span className={cls}>{children}</span>
}

const diff: Record<string, [string, number]> = {
  'very-easy': ['text-mint-hi', 1], easy: ['text-mint-hi', 1], medium: ['text-amber', 2], hard: ['text-signal-hi', 3], insane: ['text-violet-300', 4],
}
export function Difficulty({ level, className }: { level?: string; className?: string }) {
  if (!level) return null
  const [color, n] = diff[level] ?? ['text-mute', 0]
  return (
    <span className={cn('inline-flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-widest', color, className)}>
      <span className="flex gap-0.5">{[1, 2, 3, 4].map((i) => <span key={i} className={cn('h-2.5 w-1 rounded-[1px]', i <= n ? 'bg-current' : 'bg-line-2')} />)}</span>
      {level}
    </span>
  )
}

export function OsBadge({ os }: { os?: string }) {
  if (!os) return null
  return <span className="font-mono text-[0.75rem] uppercase tracking-widest text-mute">{os === 'windows' ? '⊞' : os === 'linux' ? '🐧' : '◇'} {os}</span>
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 md:px-6', className)}>{children}</div>
}
