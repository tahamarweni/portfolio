'use client'
import { useId, useState, type ReactNode } from 'react'

/**
 * "Check yourself": a few short questions, each answer revealed on demand. No scoring.
 *
 *   <Quiz>
 *     <Q q="Can you commit without internet with Git?" a="Yes.">Commits are written to your own clone…</Q>
 *   </Quiz>
 *
 * The answer is in the server HTML (hidden until revealed), so it works for search and no-JS readers of the source.
 */
export function Quiz({ title = 'check yourself', children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label="Check yourself" className="not-prose my-12">
      <div className="label flex items-center gap-3"><span className="text-[var(--accent)]">{'//'}</span>{title}</div>
      <ol className="mt-4 space-y-3 [counter-reset:q]">{children}</ol>
    </section>
  )
}

export function Q({ q, a, children }: { q: string; a: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <li className="rounded-md border border-line bg-ink-1 px-5 py-4 [counter-increment:q]">
      <p className="flex gap-3 text-[1.02rem] leading-relaxed text-paper">
        <span aria-hidden className="shrink-0 font-mono text-sm leading-[1.75rem] text-[var(--accent)] before:content-[counter(q,decimal-leading-zero)]" />
        <span>{q}</span>
      </p>
      <div className="mt-3 pl-8">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="rounded-sm border border-line-2 px-3 py-1.5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-mute transition hover:border-[var(--accent)] hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] motion-reduce:transition-none"
        >
          {open ? 'hide the answer' : 'show the answer'}
        </button>
        <div id={id} hidden={!open} className="mt-3 text-[0.97rem] leading-relaxed text-paper/85 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-[var(--accent-hi)]">
          <div className="[&_p]:inline"><strong className="font-semibold text-paper">{a}</strong> {children}</div>
        </div>
      </div>
    </li>
  )
}
