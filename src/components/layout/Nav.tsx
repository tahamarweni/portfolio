'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, type MotionValue } from 'motion/react'
import { ArrowUpRight, Search } from 'lucide-react'
import { focusOn, setFocus, useFocus } from '@/lib/focus'
import { lightOn, setLight, useLight } from '@/lib/theme'
import { site } from '@/lib/site'
import { cn } from '@/lib/cn'
import { RavenMark } from '@/components/brand/RavenMark'

const ease = [0.22, 1, 0.36, 1] as const
const palette = () => window.dispatchEvent(new Event('open-palette'))

// ---------- the local time in Tunis, ticking (client only: the build never reads the clock) ----------
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
let now = ''
const tick = (cb: () => void) => { const f = () => { now = fmt.format(new Date()); cb() }; f(); const id = setInterval(f, 1000); return () => clearInterval(id) }
const useTunisTime = () => useSyncExternalStore(tick, () => now, () => '')

const SPRING = { type: 'spring', stiffness: 360, damping: 34, mass: 0.9 } as const
const pad = (n: number) => String(n).padStart(2, '0')
const clean = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? ''

/** where you are: the page's kind, the section heading last crossed (or the article's title), and how far in */
function useWhere(path: string) {
  const [where, setWhere] = useState<{ kicker: string; title: string }>({ kicker: '', title: site.name })
  useEffect(() => {
    const seg = path.split('/')[1] ?? ''
    const label = site.nav.find((n) => path.startsWith(n.href))?.label ?? (seg || 'home')
    const article = /^\/(blog|writeups|series|projects)\/./.test(path)
    let raf = 0
    const read = () => {
      raf = 0
      const hs = [...document.querySelectorAll<HTMLElement>('main h2')].filter((h) => h.offsetParent !== null && !h.closest('nav, aside, footer') && !h.hasAttribute('data-nav-skip'))
      const line = innerHeight * 0.32
      // the heading (or its card) nearest above the line, not the last in DOM order: a grid can place a later card higher up
      let i = -1, best = -Infinity
      hs.forEach((h, k) => { const t = (h.closest('article') ?? h).getBoundingClientRect().top; if (t < line && t > best + 1) { i = k; best = t } })
      const doc = document.documentElement
      const pct = Math.round(Math.min(1, scrollY / Math.max(1, doc.scrollHeight - innerHeight)) * 100)
      const title = article ? clean(document.querySelector('main h1')) || site.name : i >= 0 ? clean(hs[i]) : site.name
      const kicker = article ? `${label} · ${pct}% read` : i >= 0 ? `${label} · ${pad(i + 1)}/${pad(hs.length)}` : label
      setWhere((w) => (w.title === title && w.kicker === kicker ? w : { kicker, title }))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    on()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [path])
  return where
}

/** the reading ring around the raven: copper to steel, the site's two edges */
function Ring({ progress }: { progress: MotionValue<number> }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden className="pointer-events-none absolute inset-0 size-11 -rotate-90">
      <defs>
        <linearGradient id="nav-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-signal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-mint)' }} />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-paper/10" />
      <motion.circle cx="22" cy="22" r="20" fill="none" stroke="url(#nav-ring)" strokeWidth="2" strokeLinecap="round" style={{ pathLength: progress }} />
    </svg>
  )
}

/**
 * The top bar, two shapes of one object. At the top of a page: the full masthead (the raven and the name,
 * the sections with a highlight that glides under the pointer, theme, focus, search). Once you read past
 * the first screen it springs shut into an island: the raven inside a copper-to-steel reading ring, the
 * page's kind and position ("profile · 03/08"), and the section you are in, its title rolling over as you
 * cross into the next. Reach for it (hover, focus, tap) and it springs open again; it closes when you read on.
 */
export function Nav() {
  const path = usePathname()
  const active = site.nav.find((n) => path.startsWith(n.href))?.href
  const [hover, setHover] = useState<string | null>(null)
  const [deep, setDeep] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [reach, setReach] = useState(false) // pointer over it, or keyboard focus inside
  const [pin, setPin] = useState<{ path: string; y: number } | null>(null) // opened by a tap or click
  const leave = useRef(0)
  const time = useTunisTime()
  const focus = useFocus(), reduce = useReducedMotion()
  const still = focus || !!reduce
  const where = useWhere(path)
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })
  useMotionValueEvent(scrollY, 'change', (y) => {
    setDeep(y > 160)
    if (pin && Math.abs(y - pin.y) > 90) setPin(null) // reading on closes it again
  })
  const menu = open === path
  const pinned = pin?.path === path
  const island = deep && !reach && !pinned && !menu
  const lit = hover ?? active
  const t = still ? { duration: 0 } : SPRING
  const fade = still ? { duration: 0 } : { duration: 0.22 }

  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu])

  const expand = () => {
    setPin({ path, y: scrollY.get() })
    if (!matchMedia('(min-width: 768px)').matches) setOpen(path)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 md:pt-4">
      <motion.nav
        aria-label="Main"
        layout
        transition={t}
        style={{ borderRadius: 28 }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') { clearTimeout(leave.current); setReach(true) } }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave.current = window.setTimeout(() => { setReach(false); setHover(null) }, 260) }}
        onFocus={(e) => { if (e.target.matches(':focus-visible')) setReach(true) }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setReach(false) }}
        className={cn(
          'pointer-events-auto relative overflow-hidden border backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-500',
          island ? 'w-auto' : 'w-full max-w-[940px]',
          deep || menu
            ? 'border-paper/[0.1] bg-ink/[0.92] shadow-[0_22px_60px_-22px_var(--shade),inset_0_1px_0_color-mix(in_oklab,var(--color-paper)_6%,transparent)]'
            : 'border-paper/[0.06] bg-ink/[0.42] shadow-[0_10px_40px_-28px_var(--shade),inset_0_1px_0_color-mix(in_oklab,var(--color-paper)_4%,transparent)]',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {island ? (
            <motion.div key="island" layout initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={fade}
              className="flex h-[52px] items-center gap-3 pl-1 pr-1.5">
              <Link href="/" aria-label={`${site.name}, home`} data-track="nav" data-track-label="island-home" className="relative grid size-11 shrink-0 place-items-center rounded-full">
                <Ring progress={progress} />
                <RavenMark mono className="size-7" />
              </Link>
              <button type="button" onClick={expand} aria-label={`Show navigation. You are in: ${where.title}`} data-track="nav" data-track-label="island-open"
                className="min-w-0 max-w-[min(56vw,22rem)] py-1 text-left">
                <span className="block truncate font-mono text-[0.72rem] uppercase leading-4 tracking-[0.16em] text-dim">{where.kicker}</span>
                <span className="relative block h-5 overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={where.title} initial={{ y: '110%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-110%', opacity: 0 }}
                      transition={still ? { duration: 0 } : { duration: 0.4, ease }} className="block truncate pr-1 text-[0.9rem] font-medium leading-5 tracking-[-0.01em] text-paper">
                      {where.title}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
              <span aria-hidden className="h-6 w-px shrink-0 bg-paper/10" />
              <button type="button" onClick={palette} aria-label="Search" data-track="nav" data-track-label="island-search"
                className="grid size-11 shrink-0 place-items-center rounded-full text-mute transition hover:bg-paper/[0.06] hover:text-paper">
                <Search className="size-4" strokeWidth={1.8} />
              </button>
            </motion.div>
          ) : (
            <motion.div key="full" layout initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={fade}>
              {/* reading progress, a hairline along the lower edge */}
              <motion.span aria-hidden style={{ scaleX: progress }} className="pointer-events-none absolute inset-x-6 bottom-0 h-px origin-left bg-gradient-to-r from-[var(--color-signal)]/0 via-[var(--color-signal)]/70 to-[var(--color-mint)]/70" />

              <div className="flex h-[52px] items-center gap-2 pl-2 pr-2">
                <Link href="/" aria-label={`${site.name}, home`} className="group flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-1 sm:gap-2.5 lg:pr-3 transition hover:bg-paper/[0.04]">
                  <RavenMark mono className="size-8 transition duration-500 group-hover:rotate-[-6deg]" />
                  <span className="hidden min-[380px]:inline whitespace-nowrap text-[0.9rem] font-medium tracking-[-0.01em] text-paper">{site.name}</span>
                </Link>

                <ul className="mx-auto hidden items-center gap-0.5 md:flex" onMouseLeave={() => setHover(null)}>
                  {site.nav.map((n) => {
                    const on = active === n.href
                    return (
                      <li key={n.href} className="relative">
                        <Link href={n.href} onMouseEnter={() => setHover(n.href)} aria-current={on ? 'page' : undefined}
                          className={cn('relative z-10 block rounded-full px-4 py-3 text-[0.84rem] tracking-[-0.005em] transition-colors duration-300', on || lit === n.href ? 'text-paper' : 'text-mute')}>
                          {n.label}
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
                  <span className="hidden items-center gap-2 whitespace-nowrap px-2 font-mono text-[0.75rem] tabular-nums tracking-wide text-mute min-[1600px]:flex" title="local time, Tunis">
                    <span className="relative flex size-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-paper/40" />
                      <span className="relative size-1.5 rounded-full bg-paper/70" />
                    </span>
                    TUN {time || '--:--:--'}
                  </span>
                  <ThemeToggle />
                  <FocusToggle />
                  <button type="button" onClick={palette} aria-label="Search"
                    className="group flex h-11 items-center gap-2 rounded-full border border-paper/[0.08] bg-paper/[0.03] min-w-11 justify-center lg:pl-3 lg:pr-1.5 text-[0.8rem] text-mute transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
                    <Search className="size-3.5" strokeWidth={1.8} />
                    <span className="hidden lg:inline">Search</span>
                    <kbd className="ml-1 hidden rounded-full border border-paper/10 bg-ink/40 px-2 py-0.5 font-mono text-[0.75rem] text-mute lg:block">⌘K</kbd>
                  </button>
                  <button type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setOpen(menu ? null : path)}
                    className="grid size-11 place-items-center rounded-full border border-paper/[0.08] bg-paper/[0.03] md:hidden">
                    <span className="relative block h-2.5 w-3.5">
                      <span className={cn('absolute left-0 h-px w-3.5 bg-paper transition duration-300', menu ? 'top-[5px] rotate-45' : 'top-0.5')} />
                      <span className={cn('absolute left-0 h-px w-3.5 bg-paper transition duration-300', menu ? 'top-[5px] -rotate-45' : 'top-2')} />
                    </span>
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: still ? 0 : 0.45, ease }} className="overflow-hidden md:hidden">
                    <ul className="px-3 pb-3 pt-1">
                      {site.nav.map((n, i) => {
                        const on = active === n.href
                        return (
                          <motion.li key={n.href} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: still ? 0 : 0.06 + i * 0.05, duration: still ? 0 : 0.4, ease }} className="border-b border-paper/[0.06] last:border-0">
                            <Link href={n.href} className={cn('flex items-center justify-between py-3.5 text-xl tracking-[-0.02em]', on ? 'text-paper' : 'text-mute')}>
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
      className="grid size-11 place-items-center rounded-full border border-paper/[0.08] bg-paper/[0.03] text-mute transition hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {/* the sun's rays retract and a bite turns the disc into a moon */}
        <motion.g initial={false} animate={{ opacity: light ? 0 : 1, scale: light ? 0.5 : 1, rotate: light ? -45 : 0 }} style={{ originX: '12px', originY: '12px' }} transition={{ duration: 0.35, ease }}>
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </motion.g>
        <path d={light ? 'M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5Z' : 'M16 12A4 4 0 1 1 8 12a4 4 0 0 1 8 0Z'} />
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
    <button type="button" onClick={() => setFocus(!on)} aria-label="Focus mode" aria-pressed={on} title={on ? 'Focus mode on: bring the ravens back (F)' : 'Focus mode: hide the ravens and the fog (F)'}
      className={cn('group flex h-11 items-center gap-2 rounded-full border min-w-11 justify-center lg:pl-2.5 lg:pr-3 text-[0.8rem] transition',
        on ? 'border-mint/40 bg-mint/[0.12] text-paper' : 'border-paper/[0.08] bg-paper/[0.03] text-mute hover:border-paper/20 hover:bg-paper/[0.06] hover:text-paper')}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {/* the eye: open while the ravens fly, a closed lid with lashes in focus */}
        <path d={on ? 'M3 12c3 3.6 15 3.6 18 0' : 'M3 12c3-5 15-5 18 0'} />
        <path d="M3 12c3 5 15 5 18 0" />
        <motion.circle cx="12" cy="12" r="2.6" initial={false} animate={{ opacity: on ? 0 : 1, scale: on ? 0.4 : 1 }} transition={{ duration: 0.3 }} />
        <motion.path d="M7 16.6l-1 1.8M12 17.6v2M17 16.6l1 1.8" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.3 }} />
      </svg>
      <span className="hidden lg:inline">Focus</span>
      <span className={cn('hidden size-1.5 rounded-full transition lg:block', on ? 'bg-mint-hi shadow-[0_0_8px_var(--color-mint)]' : 'bg-paper/25')} />
    </button>
  )
}

