import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Series } from '@/lib/content'

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('/workshops/')

/**
 * Who a series was made for: club logos, the credit line, and its companion links (original decks, repos).
 * Logos sit on a light plate in both themes: the clubs' guidelines give these files for light backgrounds,
 * and they must not be recoloured.
 */
export function SeriesCredits({ series: s, compact = false }: { series: Series; compact?: boolean }) {
  if (!s.credit && s.orgs.length === 0 && s.links.length === 0) return null
  return (
    <section aria-label="Credits" className="not-prose my-10 grid gap-8 border-y border-line py-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      {s.orgs.length > 0 && (
        <div className="flex items-center gap-5 justify-self-start rounded-md bg-[#f7f5ef] px-5 py-4 shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]">
          {s.orgs.map((o) => {
            // eslint-disable-next-line @next/next/no-img-element
            const img = <img src={o.logo} alt={o.name} width={o.w} height={o.h} className="h-16 w-auto md:h-20" loading="lazy" decoding="async" />
            return o.href
              ? <a key={o.name} href={o.href} target="_blank" rel="noreferrer" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#365a8f]">{img}</a>
              : <span key={o.name}>{img}</span>
          })}
        </div>
      )}
      <div className="min-w-0">
        {s.credit && <p className="text-[0.97rem] leading-relaxed text-paper/85">{s.credit}</p>}
        {s.links.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.8rem]">
            {s.links.map((l) => {
              const inner = (
                <>
                  <span className="text-[var(--accent)]">→</span> {l.label}
                  {!isInternal(l.href) && <ArrowUpRight className="size-3 opacity-60" aria-hidden />}
                </>
              )
              const cls = 'inline-flex items-center gap-1.5 text-mute transition hover:text-paper focus-visible:text-paper'
              return (
                <li key={l.href}>
                  {isInternal(l.href)
                    ? <Link href={l.href} className={cls}>{inner}</Link>
                    : <a href={l.href} className={cls} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>}
                  {l.note && !compact && <span className="ml-2 text-dim">{l.note}</span>}
                </li>
              )
            })}
          </ul>
        )}
        {s.note && !compact && <p className="mt-4 text-sm text-mute">{s.note}</p>}
      </div>
    </section>
  )
}
