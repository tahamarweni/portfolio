'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Command } from 'lucide-react'
import { site } from '@/lib/site'
import { cn } from '@/lib/cn'
import { RavenMark } from '@/components/brand/RavenMark'

export function Nav() {
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-500', scrolled ? 'py-2' : 'py-4')}>
      <nav className={cn(
        'mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-md border px-4 py-2.5 transition-all duration-500 md:px-5',
        scrolled ? 'mx-3 border-line bg-ink/75 backdrop-blur-xl md:mx-auto' : 'border-transparent',
      )}>
        <Link href="/" className="group flex items-center gap-2.5 font-mono text-sm">
          <RavenMark className="size-8 text-paper transition duration-500 group-hover:-rotate-6 group-hover:scale-110" />
          <span className="hidden text-paper sm:inline">taha<span className="text-dim">@</span>marouani</span>
        </Link>
        <ul className="flex items-center gap-0.5 font-mono text-[0.8rem]">
          {site.nav.map((n) => {
            const active = path.startsWith(n.href)
            return (
              <li key={n.href} className="relative">
                <Link href={n.href} className={cn('relative block px-2.5 py-1.5 transition md:px-3', active ? 'text-paper' : 'text-mute hover:text-paper')}>
                  <span className="mr-1 hidden text-[0.65rem] text-dim md:inline">{n.key}</span>
                  {n.label}
                  {active && <motion.span layoutId="nav-active" className="absolute inset-x-2 -bottom-0.5 h-px bg-[var(--accent)]" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />}
                </Link>
              </li>
            )
          })}
        </ul>
        <button
          onClick={() => window.dispatchEvent(new Event('open-palette'))}
          className="hidden items-center gap-2 rounded-sm border border-line px-2.5 py-1.5 font-mono text-xs text-dim transition hover:border-line-2 hover:text-paper md:flex"
        >
          search <kbd className="flex items-center gap-0.5 text-[0.65rem]"><Command className="size-3" />K</kbd>
        </button>
      </nav>
    </header>
  )
}
