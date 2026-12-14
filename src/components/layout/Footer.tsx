import Link from 'next/link'
import { ArrowUp } from 'lucide-react'
import { site } from '@/lib/site'
import { RavenMark } from '@/components/brand/RavenMark'
import { RavenToggle } from '@/components/ravens/Sky'
import { posts, writeups } from '@/lib/content'

/** the year of the latest thing published: stable at build time, unlike the clock */
const year = Math.max(...[...posts, ...writeups].map((x) => new Date(x.date).getUTCFullYear()))

const LINK = 'cursor-target text-mute transition hover:text-paper'

/**
 * The close of every page, kept quiet: one wire across the page, the offense edge coming in from the left and
 * the defense edge from the right, meeting at the raven. The ravens perch on it. Under it a line to remember,
 * a way to write, where else to look, and the saying.
 */
export function Footer() {
  return (
    <footer className="relative mt-40 pb-6">
      <div className="mx-auto max-w-6xl px-5 md:px-6">
        <div data-perch className="relative pt-14">
          {/* the wire */}
          <div aria-hidden className="absolute inset-x-0 top-0 flex -translate-y-1/2 items-center">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-signal/25 to-signal/70" />
            <span className="mx-3 grid size-9 place-items-center rounded-full border border-line-2 bg-ink">
              <RavenMark className="size-5" />
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-mint/25 to-mint/70" />
          </div>

          <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_auto] md:gap-10">
            <div>
              <p className="display text-3xl leading-tight text-paper md:text-[2.4rem]">
                Watch first. <span className="text-paper/45">Then strike.</span>
              </p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-mute">
                Cloud security and DevSecOps, from both edges. Writeups, research and field notes.
              </p>
              <a href={`mailto:${site.email}`} className="cursor-target group mt-6 inline-flex items-center gap-2 font-mono text-[0.78rem] text-paper">
                <span className="size-1.5 rounded-full bg-mint shadow-[0_0_8px_var(--color-mint)]" />
                <span className="break-all border-b border-line-2 pb-0.5 transition group-hover:border-paper">{site.email}</span>
              </a>
            </div>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-8 font-mono text-[0.78rem]">
              <ul className="space-y-2.5">
                {site.nav.map((n) => <li key={n.href}><Link className={LINK} href={n.href}>{n.label}</Link></li>)}
                <li><Link className={LINK} href="/tags">tags</Link></li>
              </ul>
              <ul className="space-y-2.5">
                {Object.entries(site.socials).map(([k, v]) => (
                  <li key={k}><a className={LINK} href={v} target="_blank" rel="noreferrer">{k} <span className="text-dim">↗</span></a></li>
                ))}
                <li><a className={LINK} href={site.cv} target="_blank" rel="noreferrer">cv <span className="text-dim">↓</span></a></li>
                <li><a className={LINK} href="/feed.xml">rss</a></li>
              </ul>
            </nav>

            <figure className="md:text-right">
              <blockquote className="arabic text-left text-2xl leading-relaxed text-paper/60 md:text-right" lang="ar" dir="rtl">قيمة كل امرئ ما يحسنه</blockquote>
              <figcaption className="mt-1 max-w-[15rem] text-xs leading-relaxed text-dim md:ml-auto">
                The worth of every person is in what they do well. <span className="whitespace-nowrap">— Ali ibn Abi Talib</span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line/60 pt-5 font-mono text-[0.66rem] text-dim">
          <span>© {year} {site.name} · {site.location}</span>
          <div className="flex items-center gap-6">
            <RavenToggle />
            <a href="#top" className="group flex items-center gap-1.5 transition hover:text-paper">top <ArrowUp className="size-3 transition group-hover:-translate-y-0.5" /></a>
          </div>
        </div>
      </div>
      <div className="h-16 md:hidden" />
    </footer>
  )
}
