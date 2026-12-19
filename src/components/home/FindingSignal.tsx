'use client'
import Link from 'next/link'
import { motion } from 'motion/react'
import { milestone } from '@/lib/site'
import { cn } from '@/lib/cn'

/**
 * The latest finding, as a line from a disclosure log rather than an alert: a margin note with a redaction bar where
 * the client's name would be. Placement is the caller's: beside the name on wide screens, under the intro on phones.
 */
export function FindingSignal({ className }: { className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      data-stance="offense" className={cn('max-w-[19rem]', className)}>
      <Link href={milestone.href} data-track="hero-milestone"
        className="cursor-target group block border-l border-[var(--accent)]/60 py-1 pl-4 transition-colors hover:border-[var(--accent)]">
        <span className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent-hi)]">
          <span aria-hidden className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[var(--accent)] opacity-75 motion-reduce:animate-none" />
            <span className="relative size-1.5 rounded-full bg-[var(--accent)]" />
          </span>
          new finding · disclosed
        </span>
        <span className="mt-2 block text-[0.95rem] leading-relaxed text-paper/85">
          A client&rsquo;s{' '}
          <span className="relative inline-block h-[0.95em] w-[4.6em] translate-y-[0.12em] overflow-hidden rounded-[1px] bg-paper align-baseline">
            <span aria-hidden className="absolute inset-0 grid place-items-center font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">classified</span>
          </span>
          <span className="sr-only">(redacted)</span>{' '}
          production data, reachable far beyond its boundary.
        </span>
        <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--accent-hi)] underline decoration-[var(--accent)]/40 underline-offset-4 transition group-hover:decoration-[var(--accent)]">
          read the report <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
        </span>
      </Link>
    </motion.div>
  )
}
