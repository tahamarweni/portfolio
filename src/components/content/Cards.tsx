import Link from 'next/link'
import Image from 'next/image'
import type { Post, Writeup, Series } from '@/lib/content'
import { formatDate, label, postStance, writeupStance, seriesParts } from '@/lib/content'
import { Difficulty, OsBadge } from '@/components/ui/primitives'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import { cn } from '@/lib/cn'

const spot = { offense: 'rgba(255, 64, 64, 0.22)', defense: 'rgba(85, 161, 133, 0.25)', neutral: 'rgba(247, 242, 238, 0.12)' }

export function WriteupCard({ w, priority }: { w: Writeup; priority?: boolean }) {
  const stance = writeupStance(w)
  return (
    <Link href={w.url} data-stance={stance} className="cursor-target group block h-full">
      <SpotlightCard spotlightColor={spot[stance]} className="h-full overflow-hidden rounded-md border border-line bg-ink-1 transition-colors duration-500 group-hover:border-line-2">
        <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ink-2">
          {w.cover && (
            <Image src={w.cover.src} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" placeholder="blur" blurDataURL={w.cover.blurDataURL} priority={priority}
              className="object-cover transition duration-700 group-hover:scale-[1.04]" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-1/80 to-transparent" />
          <div className="absolute left-3 top-3 flex gap-1.5">
            <span className="rounded-sm bg-ink/80 px-2 py-1 font-mono text-[0.75rem] uppercase tracking-widest text-paper backdrop-blur">{label.platform[w.platform]}</span>
            <span className="rounded-sm bg-[var(--accent)]/90 px-2 py-1 font-mono text-[0.75rem] uppercase tracking-widest text-ink">{label.kind[w.kind]}</span>
          </div>
        </div>
        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <Difficulty level={w.difficulty} />
            <OsBadge os={w.os} />
          </div>
          <h3 className="display text-2xl leading-tight text-paper">{w.title}</h3>
          {w.summary && <p className="line-clamp-2 text-sm text-mute">{w.summary}</p>}
          <div className="mt-auto flex items-center justify-between pt-2 font-mono text-[0.75rem] text-dim">
            <time>{formatDate(w.date)}</time>
            <span>{w.metadata.readingTime} min read</span>
          </div>
        </div>
      </SpotlightCard>
    </Link>
  )
}

export function PostRow({ p, index }: { p: Post; index?: number }) {
  const stance = postStance(p)
  return (
    <Link href={p.url} data-stance={stance} className="cursor-target group relative grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-1 border-t border-line py-6 transition md:grid-cols-[6rem_1fr_auto]">
      <span className="font-mono text-xs text-dim">{index !== undefined ? String(index + 1).padStart(2, '0') : formatDate(p.date)}</span>
      <div>
        <h3 className="text-lg font-medium text-paper transition group-hover:text-[var(--accent-hi)] md:text-xl">{p.title}</h3>
        {p.summary && <p className="mt-1 line-clamp-1 text-sm text-mute">{p.summary}</p>}
      </div>
      <span className="col-start-2 font-mono text-[0.75rem] uppercase tracking-widest text-dim md:col-start-auto">
        {p.metadata.readingTime} min <span className="ml-2 inline-block text-[var(--accent)] opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100">→</span>
      </span>
      <span className="absolute -top-px left-0 h-px w-0 bg-[var(--accent)] transition-all duration-700 group-hover:w-full" />
    </Link>
  )
}

export function SeriesCard({ s, className }: { s: Series; className?: string }) {
  const parts = seriesParts(s.slug)
  const cover = parts.find((p) => p.cover)?.cover
  return (
    <Link href={s.url} data-stance={s.stance} className={cn('cursor-target group flex min-w-0 flex-col overflow-hidden rounded-md border border-line bg-ink-1 transition hover:border-[var(--accent)]/60', className)}>
      {cover && (
        <div className="relative aspect-[21/9] overflow-hidden border-b border-line bg-ink-2">
          <Image src={cover.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" placeholder="blur" blurDataURL={cover.blurDataURL}
            className="object-cover transition duration-700 group-hover:scale-[1.04]" />
          <span className="absolute left-3 top-3 rounded-sm bg-ink/80 px-2 py-1 font-mono text-[0.75rem] uppercase tracking-widest text-paper backdrop-blur">
            series · {parts.length} parts
          </span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="display text-3xl text-paper">{s.title}</h3>
        {s.summary && <p className="mt-2 line-clamp-2 text-sm text-mute">{s.summary}</p>}
        <ol className="mt-5 space-y-1.5 font-mono text-xs text-mute">
          {parts.slice(0, 3).map((p, i) => (
            <li key={p.slug} className="truncate"><span className="text-[var(--accent)]">{String(i).padStart(2, '0')}</span> {p.title}</li>
          ))}
          {parts.length > 3 && <li className="text-dim">… +{parts.length - 3} more</li>}
        </ol>
        <div className="mt-auto pt-6"><div className="h-px w-full overflow-hidden bg-line"><div className="h-full w-1/3 bg-[var(--accent)] transition-all duration-700 group-hover:w-full" /></div></div>
      </div>
    </Link>
  )
}

/** horizontal post card with a clear thumbnail, used on the blog index */
export function PostCard({ p, part }: { p: Post; part?: number }) {
  return (
    <Link href={p.url} data-stance={postStance(p)} className="cursor-target group grid grid-cols-[6.5rem_1fr] gap-4 rounded-md border border-transparent p-3 transition hover:border-line hover:bg-ink-1 sm:grid-cols-[11rem_1fr] sm:gap-5">
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-line bg-ink-2">
        {p.cover ? (
          <Image src={p.cover.src} alt="" fill sizes="11rem" placeholder="blur" blurDataURL={p.cover.blurDataURL} className="object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center font-mono text-xs text-dim">&gt;_</div>
        )}
      </div>
      <div className="min-w-0 self-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.75rem] uppercase tracking-widest text-dim">
          {part !== undefined && <span className="text-[var(--accent-hi)]">part {String(part).padStart(2, '0')}</span>}
          <time>{formatDate(p.date)}</time>
          <span>{p.metadata.readingTime} min</span>
        </div>
        <h3 className="mt-1.5 text-base font-medium leading-snug text-paper transition group-hover:text-[var(--accent-hi)] sm:text-lg">{p.title}</h3>
        {p.summary && <p className="mt-1 line-clamp-2 hidden text-sm text-mute sm:block">{p.summary}</p>}
      </div>
    </Link>
  )
}
