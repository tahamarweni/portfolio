import { projects, type Project } from '@/lib/site'
import { cn } from '@/lib/cn'

export const status = {
  active: ['active', 'text-mint-hi', 'bg-mint-hi animate-pulse'],
  shipped: ['shipped', 'text-paper', 'bg-paper'],
  classified: ['classified', 'text-amber', 'bg-amber'],
} as const

/** OP-001…: a project's number, by its place in the list */
export const opId = (p: Project) => `OP-${String(projects.indexOf(p) + 1).padStart(3, '0')}`

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)

/** "Lead-in: the rest" → a bold lead and its sentence, when the point opens with a short label */
export function Point({ text }: { text: string }) {
  const m = text.match(/^([^:]{3,48}):\s(.+)$/s)
  return m ? <><strong className="font-medium text-paper">{m[1]}.</strong> {m[2][0].toUpperCase() + m[2].slice(1)}</> : <>{text}</>
}

export function StatusTag({ p, className }: { p: Project; className?: string }) {
  const [label, color, dot] = status[p.status]
  return <span className={cn('flex items-center gap-2 uppercase tracking-widest', color, className)}><span className={cn('size-1.5 shrink-0 rounded-full', dot)} />{label}</span>
}

export function StanceTag({ p, className }: { p: Project; className?: string }) {
  return <span className={cn('flex items-center gap-2 uppercase tracking-widest text-[var(--accent-hi)]', className)}><span className="size-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{p.stance}</span>
}

export function Stack({ items, className }: { items: string[]; className?: string }) {
  return <ul aria-label="Stack" className={cn('flex flex-wrap gap-1.5', className)}>{items.map((s) => <li key={s} className="rounded-sm border border-line px-2 py-0.5 font-mono text-[0.75rem] text-mute">{s}</li>)}</ul>
}
