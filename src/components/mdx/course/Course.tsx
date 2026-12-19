import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Building blocks of a course post (Git Quest, Operation Lighthouse). Server components: they render
 * fully on the server and need no JavaScript, except Quiz answers (see Quiz.tsx).
 *
 *   <Objective>                       "By the end of this post you can…" (a markdown list inside)
 *   <Lab title points quest>          "In the lab": the problem, then <Solution>, then <Mistake>
 *   <Solution>                        collapsed until the reader asks for it
 *   <Mistake>                         the classic mistake and its recovery
 *   <CheatSheet title>                wraps one fenced code block: the post's commands, copyable
 */

const Kicker = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('not-prose label flex items-center gap-3', className)}>
    <span className="text-[var(--accent)]">{'//'}</span>{children}
  </div>
)

/** lists inside these blocks: tighter than body prose, accent markers */
const tightLists = '[&_ul]:my-3 [&_ol]:my-3 [&_li]:my-1.5 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0'

export function Objective({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Objective" className="my-10 border-l-2 border-[var(--accent)] py-1 pl-6">
      <Kicker>by the end of this post you can</Kicker>
      <div className={cn('mt-3 text-paper', tightLists)}>{children}</div>
    </section>
  )
}

export function Lab({ title, points, quest, children }: { title: string; points?: string | number; quest?: string; children: ReactNode }) {
  return (
    <section aria-label={`In the lab: ${title}`} className="my-12 rounded-md border border-line bg-ink-1 px-5 py-6 md:px-7">
      <div className="not-prose flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <Kicker>in the lab{quest && <span className="text-dim">· {quest}</span>}</Kicker>
        {points !== undefined && <span className="font-mono text-xs text-mute">{points} pts</span>}
      </div>
      <h3 className="not-prose mt-3 text-xl font-semibold tracking-tight text-paper">{title}</h3>
      <div className={cn('mt-4', tightLists)}>{children}</div>
    </section>
  )
}

export function Solution({ label = 'Show the solution', children }: { label?: string; children: ReactNode }) {
  return (
    <details className="group my-6 rounded-md border border-line-2 bg-ink-2/50 [&[open]]:bg-ink">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 font-mono text-[0.8rem] uppercase tracking-[0.14em] text-[var(--accent-hi)] outline-none hover:text-paper focus-visible:ring-2 focus-visible:ring-[var(--accent)] [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="inline-block transition group-open:rotate-90 motion-reduce:transition-none">▸</span>
        <span className="group-open:hidden">{label}</span>
        <span className="hidden group-open:inline">Hide the solution</span>
      </summary>
      <div className={cn('border-t border-line px-4 pb-4 pt-2', tightLists)}>{children}</div>
    </details>
  )
}

export function Mistake({ title = 'the classic mistake', children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="my-6 border-l-2 border-amber/70 pl-5">
      <div className="not-prose label text-amber">{title}</div>
      <div className={cn('mt-2', tightLists)}>{children}</div>
    </aside>
  )
}

export function CheatSheet({ title = 'cheat sheet', children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label="Cheat sheet" className="my-12">
      <Kicker>{title}</Kicker>
      <div className="[&>div]:mt-3">{children}</div>
    </section>
  )
}
