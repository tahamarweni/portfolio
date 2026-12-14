'use client'
import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { Scramble } from './Scramble'

/**
 * The tools of a role, as tags you can read: a soft pill each, in the stance's colour on hover, where the
 * label decrypts itself and a highlight glides from tag to tag, the way the top bar does.
 */
export function StackTags({ items, align = 'start', className }: { items: string[]; align?: 'start' | 'end'; className?: string }) {
  const [hover, setHover] = useState<string | null>(null)
  const id = useId()
  return (
    <ul className={cn('flex flex-wrap gap-1.5', align === 'end' && 'md:justify-end', className)} onMouseLeave={() => setHover(null)}>
      {items.map((s) => {
        const on = hover === s
        return (
          <li key={s} className="relative" onMouseEnter={() => setHover(s)}>
            {on && (
              <motion.span layoutId={`tag-${id}`} transition={{ type: 'spring', stiffness: 450, damping: 38 }}
                className="absolute inset-0 rounded-full bg-[var(--accent)]/[0.14] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_55%,transparent),0_0_18px_-6px_var(--accent)]" />
            )}
            <span className={cn(
              'cursor-target relative z-10 flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.75rem] tracking-[0.01em] transition-colors duration-300',
              on ? 'border-transparent text-[var(--accent-hi)]' : 'border-paper/[0.12] bg-ink/50 text-paper/75',
            )}>
              <span className={cn('size-1 rounded-full transition-colors duration-300', on ? 'bg-[var(--accent-hi)] shadow-[0_0_6px_var(--accent)]' : 'bg-[var(--accent)]/60')} />
              <Scramble text={s} run={on} ms={320} />
            </span>
          </li>
        )
      })}
    </ul>
  )
}
