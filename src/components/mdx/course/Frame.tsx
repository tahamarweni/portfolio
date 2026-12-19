import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'

/** the figure every interactive sits in: a toolbar slot, the body, and a `fig. NN` caption that says what to try first */
export function Frame({ fig, caption, label, toolbar, onReset, children }: {
  fig?: string; caption: ReactNode; label: string; toolbar?: ReactNode; onReset?: () => void; children: ReactNode
}) {
  return (
    <figure aria-label={label} className="not-prose my-12">
      <div className="overflow-hidden rounded-md border border-line bg-ink-1">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ink-2/60 px-3 py-2.5 md:px-4">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          {onReset && (
            <button type="button" onClick={onReset} className={btn()}>
              <RotateCcw aria-hidden className="size-3" />reset
            </button>
          )}
        </div>
        <div className="p-4 md:p-6">{children}</div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-xs leading-relaxed text-mute">
        {fig && <span className="text-[var(--accent)]">fig. {fig} </span>}{caption}
      </figcaption>
    </figure>
  )
}

/** the shared button look for interactives; `on` = pressed/selected */
export function btn(on = false, tone: 'accent' | 'danger' = 'accent') {
  const active = tone === 'danger'
    ? 'border-signal/70 bg-signal/15 text-signal-hi'
    : 'border-[var(--accent)] bg-[var(--accent)]/15 text-paper'
  return [
    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-2.5 py-1.5 font-mono text-[0.75rem] uppercase tracking-[0.12em] transition motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50',
    on ? active : 'border-line-2 text-mute hover:border-[var(--accent)] hover:text-paper',
  ].join(' ')
}
