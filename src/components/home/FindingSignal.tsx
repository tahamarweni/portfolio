'use client'
import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { milestone } from '@/lib/site'
import { cn } from '@/lib/cn'

const ease = [0.16, 1, 0.3, 1] as const

/** a reticle corner: two strokes that slide in from outside and lock onto the card */
function Corner({ at }: { at: 'tl' | 'tr' | 'bl' | 'br' }) {
  const top = at[0] === 't'
  const left = at[1] === 'l'
  return (
    <motion.span aria-hidden
      initial={{ opacity: 0, x: left ? -14 : 14, y: top ? -14 : 14 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay: 1.0, duration: 0.7, ease }}
      className={cn('absolute size-4 border-[var(--accent)]',
        top ? 'top-0 border-t-2' : 'bottom-0 border-b-2',
        left ? 'left-0 border-l-2' : 'right-0 border-r-2')} />
  )
}

/**
 * The latest major finding, as an alert locked in a reticle: severity first, one clear invitation, the report behind it.
 * Placement is the caller's: beside the name on wide screens, under the intro on phones.
 */
export function FindingSignal({ className }: { className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.85, duration: 0.8, ease }}
      data-stance="offense" className={cn('relative p-2', className)}>
      <Corner at="tl" /><Corner at="tr" /><Corner at="bl" /><Corner at="br" />
      <Link href={milestone.href} data-track="hero-milestone"
        className="cursor-target group relative block overflow-hidden rounded-md border border-[var(--accent)]/35 bg-ink/70 p-5 backdrop-blur-sm transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/[0.07]">
        {/* the sweep: a thin line of light crossing the alert, as on a scope */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full motion-reduce:hidden">
          <span className="absolute inset-x-0 h-px animate-[finding-sweep_4.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-[var(--accent-hi)] to-transparent opacity-60" />
        </span>

        <span className="flex items-center justify-between gap-3 font-mono text-[0.68rem] uppercase tracking-[0.14em]">
          <span className="flex items-center gap-2 whitespace-nowrap text-[var(--accent-hi)]">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--accent)] opacity-75 motion-reduce:animate-none" />
              <span className="relative size-2 rounded-full bg-[var(--accent)]" />
            </span>
            sev · critical
          </span>
          <span className="whitespace-nowrap text-dim">client pentest</span>
        </span>

        <span className="mt-4 block text-[1.35rem] font-medium leading-snug tracking-tight text-paper md:text-[1.5rem]">
          See my latest <span className="text-[var(--accent-hi)]">major finding</span>
        </span>
        <span className="mt-2 block text-sm leading-relaxed text-mute">
          {milestone.title}, escalated to a regulatory breach assessment.
        </span>

        <span className="mt-5 flex items-center gap-2 border-t border-[var(--accent)]/20 pt-3 font-mono text-[0.75rem] text-[var(--accent-hi)]">
          <span aria-hidden className="text-dim">&gt;</span>
          open the report
          <ArrowRight aria-hidden strokeWidth={1.75} className="size-4 transition group-hover:translate-x-1" />
        </span>
      </Link>
    </motion.div>
  )
}
