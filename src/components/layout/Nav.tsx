'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Search } from 'lucide-react'
import { focusOn, setFocus, useFocus } from '@/lib/focus'
import { lightOn, setLight, useLight } from '@/lib/theme'
import { site } from '@/lib/site'
import { cn } from '@/lib/cn'
import { RavenMark } from '@/components/brand/RavenMark'
import { Scramble } from '@/components/ui/Scramble'

const ease = [0.22, 1, 0.36, 1] as const
const palette = () => window.dispatchEvent(new Event('open-palette'))

// ---------- the local time in Tunis, ticking (client only: the build never reads the clock) ----------
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
let now = ''
const tick = (cb: () => void) => { const f = () => { now = fmt.format(new Date()); cb() }; f(); const id = setInterval(f, 1000); return () => clearInterval(id) }
const useTunisTime = () => useSyncExternalStore(tick, () => now, () => '')

/**
 * The top bar: a slim capsule of dark glass, monochrome. The mark and the name; the sections, whose labels
 * decrypt as the pointer reaches them while a soft highlight glides underneath; the time where I am;
 * search. Along its lower edge, a hairline fills with how far down the page you are.
 */
export function Nav() {
  const path = usePathname()
  const active = site.nav.find((n) => path.startsWith(n.href))?.href
  const [hover, setHover] = useState<string | null>(null)
  const [tight, setTight] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const time = useTunisTime()
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })
  useMotionValueEvent(scrollY, 'change', (y) => setTight(y > 24))
  const menu = open === path
  const lit = hover ?? active

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 md:pt-4">
      <motion.nav
        aria-label="Main"
        initial={false}
        animate={{ maxWidth: tight ? 820 : 940 }}
        transition={{ duration: 0.7, ease }}
        className={cn(
          'pointer-events-auto relative w-full overflow-hidden border backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow,border-radius] duration-500',
          menu ? 'rounded-[26px]' : 'rounded-[26px] md:rounded-full',
          tight || menu
            ? 'border-paper/[0.09] bg-ink/[0.93] shadow-[0_20px_60px_-24px_var(--shade),inset_0_1px_0_color-mix(in_oklab,var(--color-paper)_5%,transparent)]'
            : 'border-paper/[0.06] bg-ink/[0.42] shadow-[0_10px_40px_-28px_var(--shade),inset_0_1px_0_color-mix(in_oklab,var(--color-paper)_4%,transparent)]',
        )}
      >
        {/* reading progress, a white hairline along the lower edge */}
        <motion.span aria-hidden style={{ scaleX: progress }} className="pointer-events-none absolute inset-x-6 bottom-0 h-px origin-left bg-gradient-to-r from-paper/0 via-paper/60 to-paper/30" />

        <div className="flex h-[52px] items-center gap-2 pl-2 pr-2">
          <Link href="/" aria-label={`${site.name}, home`} className="group flex shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-paper/[0.04]">
            <RavenMark mono className="size-8 transition duration-500 group-hover:rotate-[-6deg]" />
            <span className="text-[0.9rem] font-medium tracking-[-0.01em] text-paper">{site.name}</span>
          </Link>

          <ul className="mx-auto hidden items-center gap-0.5 md:flex" onMouseLeave={() => setHover(null)}>
            {site.nav.map((n) => {
              const on = active === n.href
              return (
                <li key={n.href} className="relative">
                  <Link
                    href={n.href}
                    onMouseEnter={() => setHover(n.href)}
                    aria-current={on ? 'page' : undefined}
                    className={cn('relative z-10 block rounded-full px-4 py-[7px] text-[0.84rem] tracking-[-0.005em] transition-colors duration-300', on || lit === n.href ? 'text-paper' : 'text-paper/55')}
                  >
                    <Scramble text={n.label} run={hover === n.href} />
                  </Link>
                  {on && <span className="absolute inset-0 rounded-full bg-paper/[0.07] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-paper)_8%,transparent)]" />}
                  {hover === n.href && (
                    <motion.span layoutId="nav-hover" transition={{ type: 'spring', stiffness: 450, damping: 38 }} className="absolute inset-0 rounded-full bg-paper/[0.06]" />
                  )}
                </li>
              )
            })}
          </ul>

          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <span className="hidden items-center gap-2 whitespace-nowrap px-2 font-mono text-[0.75rem] tabular-nums tracking-wide text-paper/45 2xl:flex" title="local time, Tunis">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-paper/40" />
                <span className="relative size-1.5 rounded-full bg-paper/70" />
              </span>
              TUN {time || '--:--:--'}
            </span>
            <ThemeToggle />
            <FocusToggle />
            <button type="button" onClick={palette} aria-label="Search"
              className="group flex h-9 items-center gap-2 rounded-full border border-paper/[0.08] bg-paper/[0.03] pl-3 pr-1.5 text-[0.8rem] text-paper/55 transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
              <Search className="size-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="ml-1 hidden rounded-full border border-paper/10 bg-ink/40 px-2 py-0.5 font-mono text-[0.75rem] text-paper/50 sm:block">⌘K</kbd>
            </button>
            <button type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setOpen(menu ? null : path)}
              className="grid size-9 place-items-center rounded-full border border-paper/[0.08] bg-paper/[0.03] md:hidden">
              <span className="relative block h-2.5 w-3.5">
                <span className={cn('absolute left-0 h-px w-3.5 bg-paper transition duration-300', menu ? 'top-[5px] rotate-45' : 'top-0.5')} />
                <span className={cn('absolute left-0 h-px w-3.5 bg-paper transition duration-300', menu ? 'top-[5px] -rotate-45' : 'top-2')} />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menu && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden md:hidden">
              <ul className="px-3 pb-3 pt-1">
                {site.nav.map((n, i) => {
                  const on = active === n.href
                  return (
                    <motion.li key={n.href} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.05, duration: 0.4, ease }} className="border-b border-paper/[0.06] last:border-0">
                      <Link href={n.href} className={cn('flex items-center justify-between py-3.5 text-xl tracking-[-0.02em]', on ? 'text-paper' : 'text-paper/55')}>
                        {n.label}
                        <ArrowUpRight className={cn('size-4 transition', on ? 'opacity-100' : 'opacity-30')} strokeWidth={1.6} />
                      </Link>
                    </motion.li>
                  )
                })}
              </ul>
              <div className="flex items-center justify-between border-t border-paper/[0.06] px-4 py-3 font-mono text-[0.75rem] tabular-nums text-paper/40">
                <span>{site.location}</span><span>TUN {time || '--:--:--'}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  )
}

/**
 * Light / dark. A sun that sets into a moon; T toggles it from anywhere that is not a text field.
 */
function ThemeToggle() {
  const light = useLight()
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 't' || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return
      setLight(!lightOn())
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <button type="button" onClick={() => setLight(!light)} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} title={light ? 'Dark theme (T)' : 'Light theme (T)'}
      className="grid size-9 place-items-center rounded-full border border-paper/[0.08] bg-paper/[0.03] text-paper/60 transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {/* the sun's rays retract and a bite turns the disc into a moon */}
        <motion.g initial={false} animate={{ opacity: light ? 0 : 1, scale: light ? 0.5 : 1, rotate: light ? -45 : 0 }} style={{ originX: '12px', originY: '12px' }} transition={{ duration: 0.35, ease }}>
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </motion.g>
        <motion.path initial={false} transition={{ duration: 0.35, ease }}
          animate={{ d: light ? 'M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5Z' : 'M16 12A4 4 0 1 1 8 12a4 4 0 0 1 8 0Z' }} />
      </svg>
    </button>
  )
}

/**
 * Focus mode, in the bar: the ravens and the fog go, the glows hold still. Its mark is an eye that closes;
 * F toggles it from anywhere that is not a text field.
 */
function FocusToggle() {
  const on = useFocus()
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'f' || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return
      setFocus(!focusOn())
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <button type="button" onClick={() => setFocus(!on)} aria-pressed={on} title={on ? 'Focus mode on: bring the ravens back (F)' : 'Focus mode: hide the ravens and the fog (F)'}
      className={cn('group flex h-9 items-center gap-2 rounded-full border pl-2.5 pr-3 text-[0.8rem] transition',
        on ? 'border-mint/40 bg-mint/[0.12] text-paper' : 'border-paper/[0.08] bg-paper/[0.03] text-paper/55 hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper')}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {/* the eye: open while the ravens fly, a closed lid with lashes in focus */}
        <motion.path initial={false} animate={{ d: on ? 'M3 12c3 3.6 15 3.6 18 0' : 'M3 12c3-5 15-5 18 0' }} transition={{ duration: 0.35, ease }} />
        <path d="M3 12c3 5 15 5 18 0" />
        <motion.circle cx="12" cy="12" r="2.6" initial={false} animate={{ opacity: on ? 0 : 1, scale: on ? 0.4 : 1 }} transition={{ duration: 0.3 }} />
        <motion.path d="M7 16.6l-1 1.8M12 17.6v2M17 16.6l1 1.8" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.3 }} />
      </svg>
      <span className="hidden sm:inline">Focus</span>
      <span className={cn('size-1.5 rounded-full transition', on ? 'bg-mint-hi shadow-[0_0_8px_var(--color-mint)]' : 'bg-paper/25')} />
    </button>
  )
}

