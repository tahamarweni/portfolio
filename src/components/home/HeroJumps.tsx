'use client'
import Link from 'next/link'
import type { Ref } from 'react'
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
 * Direct routes to the evidence a recruiter needs first: plain, readable rows. The hero's background
 * (HeroTraces) extends these rows' hairlines across the page and draws a trace to whichever row is active.
 */
export function HeroJumps({ on, onActive, listRef }: { on: number | null; onActive: (i: number | null) => void; listRef?: Ref<HTMLUListElement> }) {
  return (
    <nav aria-label="Jump to" className="min-w-0 md:w-[22rem]" onMouseLeave={() => onActive(null)}>
      <ul ref={listRef} className="border-t border-paper/15">
        {JUMPS.map((j, i) => (
          <li key={j.href} data-stance={j.stance} data-jump className="border-b border-paper/15">
            <Link href={j.href} data-track="hero-jump" data-track-label={j.label}
              onMouseEnter={() => onActive(i)} onFocus={() => onActive(i)} onBlur={() => onActive(null)}
              className="cursor-target group flex min-h-20 items-center gap-4 rounded-sm px-3 py-3 text-paper transition-colors duration-300 hover:bg-paper/[0.06] focus-visible:bg-paper/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-medium leading-6">{j.label}</span>
                <span className={`mt-1 block text-sm leading-5 transition-colors duration-300 ${on === i ? 'text-[var(--accent-hi)]' : 'text-paper/75'}`}>{j.sub}</span>
              </span>
              <ArrowUpRight aria-hidden strokeWidth={1.5}
                className="size-5 shrink-0 text-paper/75 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] group-focus-visible:text-[var(--accent)]" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
