import Link from 'next/link'
import { site } from '@/lib/site'
import { Ravens } from '@/components/brand/Ravens'
import { RavenMark } from '@/components/brand/RavenMark'

export function Footer() {
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-line">
      {/* moonrise and the murder crossing it */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-[8%] size-[30rem] rounded-full bg-[radial-gradient(circle_at_40%_40%,#f7f2ee_0%,#d9d2ca_38%,#8d877f_62%,transparent_63%)] opacity-[0.16]" />
        <div className="absolute -top-56 right-[2%] size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(247,242,238,.10),transparent_60%)]" />
      </div>
      <div className="absolute inset-x-0 top-0 h-80"><Ravens count={18} /></div>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-6 pt-48 pb-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <RavenMark className="size-10 text-paper" />
          <p className="display mt-5 text-3xl text-paper">Watch first. Then strike.</p>
          <p className="mt-3 max-w-sm text-sm text-mute">{site.description}</p>
          <p className="arabic mt-6 text-2xl text-paper/50">قيمة كل امرئ ما يحسنه</p>
        </div>
        <div>
          <div className="label mb-4">{'//'} index</div>
          <ul className="space-y-2 font-mono text-sm">
            {site.nav.map((n) => <li key={n.href}><Link className="text-mute hover:text-paper" href={n.href}>{n.label}</Link></li>)}
            <li><Link className="text-mute hover:text-paper" href="/tags">tags</Link></li>
            <li><a className="text-mute hover:text-paper" href="/feed.xml">rss</a></li>
          </ul>
        </div>
        <div>
          <div className="label mb-4">{'//'} comms</div>
          <ul className="space-y-2 font-mono text-sm">
            {Object.entries(site.socials).map(([k, v]) => (
              <li key={k}><a className="text-mute hover:text-paper" href={v} target="_blank" rel="noreferrer">{k} ↗</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-5 font-mono text-[0.7rem] text-dim">
          <span>© {site.name} — all systems nominal</span>
          <span className="flex items-center gap-2"><span className="size-1.5 animate-pulse rounded-full bg-mint" /> {site.location}</span>
        </div>
      </div>
    </footer>
  )
}
