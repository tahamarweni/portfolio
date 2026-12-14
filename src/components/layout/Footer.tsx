import Link from 'next/link'
import { ArrowDownToLine, ArrowUp, ArrowUpRight } from 'lucide-react'
import { site } from '@/lib/site'
import { RavenMark } from '@/components/brand/RavenMark'
import { RavenToggle } from '@/components/ravens/Sky'
import { posts, writeups } from '@/lib/content'

/** the year of the latest thing published: stable at build time, unlike the clock */
const year = Math.max(...[...posts, ...writeups].map((x) => new Date(x.date).getUTCFullYear()))

/**
 * The close of every page: one panel of dark glass. A last line and two ways to reach out, the index,
 * the comms, the saying, and the name set huge and outlined, sinking off the bottom edge.
 */
export function Footer() {
  return (
    <footer className="relative mt-32 px-3 pb-3">
      <div data-perch className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-paper/[0.08] bg-ink/[0.72] backdrop-blur-xl">
        {/* light: the blade's two edges along the top, a glow under each, a faint grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute left-0 right-1/2 top-0 h-px bg-gradient-to-r from-transparent via-signal/50 to-signal/80" />
          <span className="absolute left-1/2 right-0 top-0 h-px bg-gradient-to-l from-transparent via-mint/50 to-mint/80" />
          <span className="absolute -left-24 -top-32 size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,64,64,.10),transparent_65%)]" />
          <span className="absolute -right-24 -top-32 size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(85,161,133,.12),transparent_65%)]" />
          <span className="absolute inset-0 bg-[linear-gradient(color-mix(in_oklab,var(--color-paper)_3.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_oklab,var(--color-paper)_3.5%,transparent)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        </div>

        {/* the last line */}
        <div className="relative grid gap-10 px-6 pt-14 md:grid-cols-[1fr_auto] md:items-end md:px-14 md:pt-20">
          <div>
            <div className="flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.3em] text-dim">
              <RavenMark className="size-7" /> {'//'} end of transmission
            </div>
            <p className="display mt-7 text-5xl leading-[1.02] text-paper md:text-7xl">
              Watch first.<br />
              <span className="bg-gradient-to-r from-signal-hi via-paper to-mint-hi bg-clip-text text-transparent">Then strike.</span>
            </p>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">{site.description}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:flex-col md:items-stretch">
            <a href={site.socials.linkedin} target="_blank" rel="noreferrer"
              className="group flex items-center justify-between gap-6 rounded-2xl bg-paper px-5 py-4 font-mono text-sm text-ink transition hover:bg-paper/90">
              open a channel <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a href={site.cv} target="_blank" rel="noreferrer"
              className="group flex items-center justify-between gap-6 rounded-2xl border border-paper/15 px-5 py-4 font-mono text-sm text-paper transition hover:border-paper/40">
              curriculum vitae <ArrowDownToLine className="size-4 transition group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* index, comms, the saying */}
        <div className="relative mx-6 mt-14 grid gap-10 border-t border-paper/[0.07] pt-10 grid-cols-2 md:mx-14 md:grid-cols-[1fr_1fr_1.4fr]">
          <div>
            <div className="mb-4 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-dim">{'//'} index</div>
            <ul className="space-y-2.5 font-mono text-sm">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <Link className="group flex items-baseline gap-3 text-mute transition hover:text-paper" href={n.href}>
                    <span className="text-[0.6rem] text-dim transition group-hover:text-[var(--accent-hi)]">{n.key}</span>{n.label}
                  </Link>
                </li>
              ))}
              <li><Link className="group flex items-baseline gap-3 text-mute transition hover:text-paper" href="/tags"><span className="text-[0.6rem] text-dim">05</span>tags</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-4 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-dim">{'//'} comms</div>
            <ul className="space-y-2.5 font-mono text-sm">
              {Object.entries(site.socials).map(([k, v]) => (
                <li key={k}>
                  <a className="group inline-flex items-center gap-1.5 text-mute transition hover:text-paper" href={v} target="_blank" rel="noreferrer">
                    {k}<ArrowUpRight className="size-3.5 opacity-40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
              <li><a className="text-mute transition hover:text-paper" href={`mailto:${site.email}`}>email</a></li>
              <li><a className="text-mute transition hover:text-paper" href="/feed.xml">rss</a></li>
            </ul>
          </div>
          <figure className="col-span-2 md:col-span-1 md:text-right">
            <blockquote className="arabic text-3xl leading-relaxed text-paper/75" lang="ar" dir="rtl">قيمة كل امرئ ما يحسنه</blockquote>
            <figcaption className="mt-3 font-mono text-[0.7rem] leading-relaxed text-dim">
              &ldquo;Each person is worth what they do well.&rdquo;<br />attributed to Ali ibn Abi Talib
            </figcaption>
          </figure>
        </div>

        {/* the name, sinking off the edge */}
        <div aria-hidden className="relative mt-12 select-none overflow-hidden px-4 md:mt-16">
          <div className="translate-y-[22%] text-center font-sans text-[15.5vw] font-light leading-[0.8] tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_color-mix(in_oklab,var(--color-paper)_16%,transparent)] [mask-image:linear-gradient(to_bottom,black_25%,transparent_95%)] lg:text-[13.5rem]">
            MAROUANI
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-paper/[0.07] px-6 py-5 font-mono text-[0.68rem] text-dim md:px-14">
          <span>© {year} {site.name}</span>
          <span className="flex items-center gap-2"><span className="size-1.5 animate-pulse rounded-full bg-mint shadow-[0_0_8px_var(--color-mint)]" /> {site.location}</span>
          <RavenToggle />
          <a href="#top" className="group flex items-center gap-1.5 transition hover:text-paper">back to top <ArrowUp className="size-3 transition group-hover:-translate-y-0.5" /></a>
        </div>
      </div>
      <div className="h-16 md:hidden" />
    </footer>
  )
}
