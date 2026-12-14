import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { MDXContent } from '@/components/mdx'
import { Mitre } from '@/components/mdx/KillChain'
import { ArticleHero } from '@/components/content/ArticleHero'
import { Toc } from '@/components/content/Toc'
import { Difficulty, Tag } from '@/components/ui/primitives'
import { writeups, getWriteup, adjacent, formatDate, label, writeupStance } from '@/lib/content'

export function generateStaticParams() {
  return writeups.map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({ params }: PageProps<'/writeups/[slug]'>): Promise<Metadata> {
  const w = getWriteup((await params).slug)
  if (!w) return {}
  const title = `${label.platform[w.platform]} ${w.title}`
  return { title, description: w.summary, openGraph: { title, description: w.summary, type: 'article', publishedTime: w.date } }
}

export default async function WriteupPage({ params }: PageProps<'/writeups/[slug]'>) {
  const w = getWriteup((await params).slug)
  if (!w) notFound()
  const { newer, older } = adjacent(writeups, w.slug)
  const stance = writeupStance(w)

  const dossier: [string, React.ReactNode][] = [
    ['platform', label.platform[w.platform]],
    ['type', label.kind[w.kind]],
    ['target os', w.os && <span className="capitalize">{w.os}</span>],
    ['difficulty', w.difficulty && <Difficulty level={w.difficulty} />],
    ['cve', w.cve],
    ['cvss', w.cvss?.toFixed(1)],
    ['published', formatDate(w.date)],
    ['read time', `${w.metadata.readingTime} min · ${w.metadata.wordCount.toLocaleString()} words`],
  ]

  return (
    <main data-stance={stance}>
      <ArticleHero cover={w.cover} title={w.title} summary={w.summary}
        crumbs={[{ label: 'writeups', href: '/writeups' }, { label: w.slug, href: w.url }]}>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="rounded-sm border border-[var(--accent)]/60 bg-[var(--accent)]/10 px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[var(--accent-hi)]">
            {label.platform[w.platform]} · {label.kind[w.kind]}
          </span>
          <Difficulty level={w.difficulty} />
          {w.os && <span className="font-mono text-xs uppercase tracking-widest text-mute">{w.os}</span>}
          <span className="font-mono text-xs text-dim">{formatDate(w.date)}</span>
        </div>
      </ArticleHero>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:px-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="prose prose-invert prose-cyber min-w-0">
          <MDXContent code={w.body} />
          {w.tags.length > 0 && (
            <div className="not-prose mt-16 flex flex-wrap gap-1.5 border-t border-line pt-8 lg:hidden">{w.tags.map((t) => <Tag key={t} href={`/tags/${t}`}>{t}</Tag>)}</div>
          )}
        </article>

        <aside className="hidden lg:block">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7.5rem)]">
            <div className="brackets shrink-0 rounded-sm border border-line bg-ink-1 p-5">
              <div className="label mb-4 flex items-center justify-between">{'//'} target dossier <span className="size-1.5 animate-pulse rounded-full bg-[var(--accent)]" /></div>
              <dl className="space-y-3 text-sm">
                {dossier.filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4">
                    <dt className="font-mono text-[0.68rem] uppercase tracking-widest text-dim">{k}</dt>
                    <dd className="text-right text-paper">{v}</dd>
                  </div>
                ))}
              </dl>
              {w.mitre.length > 0 && <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">{w.mitre.map((m) => <Mitre key={m} id={m} />)}</div>}
            </div>
            {/* contents and techniques scroll on their own, so the current section is always in sight */}
            <div data-toc-scroll data-lenis-prevent className="scroll-thin min-h-0 flex-1 space-y-10 overflow-y-auto overscroll-contain pb-6 pr-2 [mask-image:linear-gradient(to_bottom,transparent,black_1.25rem,black_calc(100%-2rem),transparent)] pt-2">
              <Toc toc={w.toc} />
              {w.tags.length > 0 && (
                <div>
                  <div className="label mb-3">{'//'} techniques</div>
                  <div className="flex flex-wrap gap-1.5">{w.tags.map((t) => <Tag key={t} href={`/tags/${t}`}>{t}</Tag>)}</div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <nav className="mx-auto grid max-w-6xl gap-3 px-5 md:grid-cols-2 md:px-6">
        {[['← older', older], ['newer →', newer]].map(([dir, x]) =>
          x && typeof x !== 'string' ? (
            <Link key={dir as string} href={x.url} className={`cursor-target group rounded-md border border-line bg-ink-1 p-6 transition hover:border-[var(--accent)]/60 ${dir === 'newer →' ? 'md:col-start-2 md:text-right' : ''}`}>
              <div className="label">{dir as string}</div>
              <div className="display mt-2 text-2xl text-paper group-hover:text-[var(--accent-hi)]">{x.title}</div>
            </Link>
          ) : null,
        )}
      </nav>
    </main>
  )
}
