'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Scramble } from '@/components/ui/Scramble'
import { experience, projects, skills } from '@/lib/site'

const work = experience.filter((e) => e.org !== 'Securinets ENIT')
const JUMPS = [
  { label: 'Professional experience', sub: `${work.length} roles · ${work[0].org} now`, href: '/whoami#experience', stance: 'defense' },
  { label: 'Major findings', sub: '19 databases exposed · critical', href: '/projects#op-1', stance: 'offense' },
  { label: 'Skills', sub: `${skills.length} areas · cloud to malware`, href: '/whoami#toolkit', stance: 'defense' },
  { label: 'Projects', sub: `${projects.length} builds · offense & defense`, href: '/projects', stance: 'neutral' },
] as const

/**
 * Where a visitor most likely came for, one click each. Hairline rows rather than boxes: a number, the
 * label in the display face, a line of real substance under it. Hover draws an accent rule down the left,
 * decrypts the label like the top bar does, and slides the arrow.
 */
export function HeroJumps() {
  const [on, setOn] = useState<number | null>(null)
  return (
    <nav aria-label="Jump to" className="min-w-0 md:w-80" onMouseLeave={() => setOn(null)}>
      <div className="mb-3 flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.24em] text-dim">
        <span className="h-px w-6 bg-line-2" />start here
      </div>
      <ul className="border-t border-paper/[0.09]">
        {JUMPS.map((j, i) => (
          <li key={j.href} data-stance={j.stance} className="border-b border-paper/[0.09]">
            <Link href={j.href} data-track="hero-jump" data-track-label={j.label} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)}
              className="cursor-target group relative flex items-start gap-4 py-3.5 pl-4 pr-1 outline-none">
              {/* the rule that draws down on hover */}
              <span aria-hidden className="absolute left-0 top-0 h-full w-px origin-top scale-y-0 bg-[var(--accent)] shadow-[0_0_10px_var(--accent)] transition-transform duration-500 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100" />
              {/* a faint wash that follows the rule */}
              <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[var(--accent)]/[0.08] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="pt-[0.35rem] font-mono text-[0.75rem] tabular-nums text-dim transition-colors group-hover:text-[var(--accent)]">0{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="display block text-[1.3rem] leading-tight text-paper/90 transition-colors group-hover:text-paper">
                  <Scramble text={j.label} run={on === i} ms={420} />
                </span>
                <span className="mt-1 block truncate font-mono text-[0.75rem] uppercase tracking-[0.14em] text-dim transition-colors group-hover:text-mute">{j.sub}</span>
              </span>
              <ArrowUpRight className="mt-1.5 size-4 shrink-0 text-dim transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" strokeWidth={1.5} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
