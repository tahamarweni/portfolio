'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Search, Moon, Sun } from 'lucide-react'
import { site } from '@/lib/site'
import { setTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/cn'
import { RavenMark } from '@/components/brand/RavenMark'

const ease = [0.22, 1, 0.36, 1] as const
const palette = () => window.dispatchEvent(new Event('open-palette'))

// ---------- the local time in Tunis, ticking (client only: the build never reads the clock) ----------
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
let now = ''
const tick = (cb: () => void) => { const f = () => { now = fmt.format(new Date()); cb() }; f(); const id = setInterval(f, 1000); return () => clearInterval(id) }
const useTunisTime = () => useSyncExternalStore(tick, () => now, () => '')

// ---------- a label that decrypts itself on hover ----------
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789/<>_#$%'
function Scramble({ text, run }: { text: string; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !run || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const t0 = performance.now()
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / 380)
      const fixed = Math.floor(p * text.length)
      el.textContent = text.split('').map((c, i) => (i < fixed || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
      if (p < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); el.textContent = text }
  }, [run, text])
  // an invisible copy holds the width, so the scramble never shifts the row
  return (
    <span className="inline-grid">
      <span className="invisible col-start-1 row-start-1">{text}</span>
      <span ref={ref} className="col-start-1 row-start-1">{text}</span>
    </span>
  )
}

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
            <span className="hidden items-center gap-2 px-2 font-mono text-[0.68rem] tabular-nums tracking-wide text-paper/45 lg:flex" title="local time, Tunis">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-paper/40" />
                <span className="relative size-1.5 rounded-full bg-paper/70" />
              </span>
              TUN {time || '--:--:--'}
            </span>
            <ThemeToggle />
            <button type="button" onClick={palette} aria-label="Search"
              className="group flex h-9 items-center gap-2 rounded-full border border-paper/[0.08] bg-paper/[0.03] pl-3 pr-1.5 text-[0.8rem] text-paper/55 transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
              <Search className="size-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="ml-1 hidden rounded-full border border-paper/10 bg-ink/40 px-2 py-0.5 font-mono text-[0.62rem] text-paper/50 sm:block">⌘K</kbd>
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
              <div className="flex items-center justify-between border-t border-paper/[0.06] px-4 py-3 font-mono text-[0.68rem] tabular-nums text-paper/40">
                <span>{site.location}</span><span>TUN {time || '--:--:--'}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  )
}

/** dark (the default) or light; the ravens stay black either way */
function ThemeToggle() {
  const theme = useTheme(), light = theme === 'light'
  return (
    <button type="button" onClick={() => setTheme(light ? 'dark' : 'light')} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'} title={light ? 'Dark theme' : 'Light theme'}
      className="relative grid size-9 place-items-center overflow-hidden rounded-full border border-paper/[0.08] bg-paper/[0.03] text-paper/60 transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={theme} initial={{ y: 14, rotate: -60, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -14, rotate: 60, opacity: 0 }} transition={{ duration: 0.35, ease }}>
          {light ? <Moon className="size-[15px]" strokeWidth={1.7} /> : <Sun className="size-[15px]" strokeWidth={1.7} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
