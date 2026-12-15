'use client'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { experience, projects, skills } from '@/lib/site'

const work = experience.filter((e) => e.org !== 'Securinets ENIT')
export const JUMPS = [
  { label: 'Professional experience', sub: `${work.length} roles · ${work[0].org} now`, href: '/whoami#experience', stance: 'defense' },
  { label: 'Major findings', sub: '19 databases exposed · critical', href: '/projects#op-1', stance: 'offense' },
  { label: 'Skills', sub: `${skills.length} areas · cloud to malware`, href: '/whoami#toolkit', stance: 'defense' },
  { label: 'Projects', sub: `${projects.length} builds · offense & defense`, href: '/projects', stance: 'neutral' },
] as const

/**
 * Direct routes to the evidence a recruiter needs first. Clear before clever: a solid panel so the
 * background never runs through the text, a label and one line of substance, a plain arrow. Hover speaks
 * in the row's stance colour (an accent bar and a faint wash); "Projects" spans both edges and uses greige.
 */
export function HeroJumps({ on, onActive }: { on: number | null; onActive: (i: number | null) => void }) {
  return (
    <nav aria-label="Jump to" className="min-w-0 md:w-[23rem]" onMouseLeave={() => onActive(null)}>
      <ul className="overflow-hidden rounded-xl border border-line bg-ink/90 shadow-[0_24px_60px_-30px_var(--shade)] backdrop-blur-md">
        {JUMPS.map((j, i) => (
          <li key={j.href} data-stance={j.stance} className={`border-b border-line last:border-b-0 ${j.stance === 'neutral' ? 'accent-greige' : ''}`}>
            <Link href={j.href} data-track="hero-jump" data-track-label={j.label}
              onMouseEnter={() => onActive(i)} onFocus={() => onActive(i)} onBlur={() => onActive(null)}
              className="group relative flex min-h-[4.75rem] items-center gap-4 px-5 py-3.5 outline-none focus-visible:bg-paper/[0.04]">
              <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100" />
              <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[var(--accent)]/[0.12] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="min-w-0 flex-1">
                <span className="block text-[1.125rem] font-semibold leading-6 tracking-[-0.01em] text-paper">{j.label}</span>
                <span className={`mt-1 block text-[0.9rem] leading-5 transition-colors duration-300 ${on === i ? 'text-[var(--accent-hi)]' : 'text-mute'}`}>{j.sub}</span>
              </span>
              <ArrowUpRight aria-hidden strokeWidth={1.75}
                className="size-5 shrink-0 text-dim transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-hi)] group-focus-visible:text-[var(--accent-hi)]" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
