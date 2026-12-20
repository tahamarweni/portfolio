import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ld, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { MDXContent } from '@/components/mdx'
import { ArticleHero } from '@/components/content/ArticleHero'
import { Toc } from '@/components/content/Toc'
import { Tag } from '@/components/ui/primitives'
import { posts, getPost, getSeries, seriesParts, adjacent, formatDate, postStance, postTopic, topicInfo, partNo } from '@/lib/content'
import { cn } from '@/lib/cn'

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const p = getPost((await params).slug)
  if (!p) return {}
  return { title: p.title, description: p.summary, keywords: p.tags, ...seo(p.url, { title: p.title, description: p.summary, type: 'article', publishedTime: p.date, modifiedTime: p.updated ?? p.date, authors: [site.name], tags: p.tags }) }
}

/** a sticky side panel that scrolls on its own, independent of the page */
const SIDE = 'scroll-thin sticky top-24 max-h-[calc(100dvh-7.5rem)] space-y-10 overflow-y-auto overscroll-contain pb-10 pr-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]'

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const p = getPost((await params).slug)
  if (!p) notFound()
  const s = p.series ? getSeries(p.series) : undefined
  const topic = topicInfo(postTopic(p))
  const parts = s ? seriesParts(s.slug) : []
  const idx = parts.findIndex((x) => x.slug === p.slug)
  // inside a series, prev/next follow the series order; otherwise chronological
  const { newer, older } = s ? { older: parts[idx - 1], newer: parts[idx + 1] } : adjacent(posts, p.slug)

  const tags = [...new Set(p.tags)]   // a tag listed twice in front matter shows once
  return (
    <main data-stance={postStance(p)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld({
        '@type': 'BlogPosting', headline: p.title, description: p.summary, url: `${site.url}${p.url}`, mainEntityOfPage: `${site.url}${p.url}`,
        datePublished: p.date, dateModified: p.updated ?? p.date, keywords: p.tags.join(', '), inLanguage: 'en',
        image: `${site.url}${p.url}/opengraph-image`, author: { '@id': `${site.url}/#person`, '@type': 'Person', name: site.name, url: site.url },
        ...(p.series ? { isPartOf: { '@type': 'CreativeWorkSeries', name: getSeries(p.series)?.title, url: `${site.url}/series/${p.series}` } } : {}),
      }) }} />
      <ArticleHero cover={p.cover} title={p.title} summary={p.summary}
        crumbs={[{ label: 'blog', href: '/blog' }, { label: topic.slug, href: `/blog#${topic.slug}` }, ...(s ? [{ label: s.slug, href: s.url }] : [])]}>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs text-dim">
          {s && (
            <Link href={s.url} className="rounded-sm border border-[var(--accent)]/60 bg-[var(--accent)]/10 px-2.5 py-1 uppercase tracking-[0.2em] text-[var(--accent-hi)]">
              {s.title} · part {partNo(p, idx)}
            </Link>
          )}
          <Link href={`/blog#${topic.slug}`} className="flex items-center gap-2 uppercase tracking-[0.2em] text-mute hover:text-paper">
            <span className="size-2 rounded-full" style={{ background: topic.color }} />{topic.title}
          </Link>
          <span>{formatDate(p.date, 'long')}</span>
          <span>{p.metadata.readingTime} min read</span>
        </div>
      </ArticleHero>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:px-6 lg:grid-cols-[minmax(0,1fr)_16rem] xl:max-w-[86rem] xl:grid-cols-[13rem_minmax(0,1fr)_16rem] xl:gap-10">
        {/* left: the tags, sticky, scrolling on their own */}
        {tags.length > 0 && (
          <aside className="hidden xl:block">
            <div data-lenis-prevent className={SIDE}>
              <div>
                <div className="label mb-3">{'//'} tags</div>
                <div className="flex flex-wrap gap-1.5">{tags.map((t) => <Tag key={t} href={`/tags/${t}`}>{t}</Tag>)}</div>
              </div>
            </div>
          </aside>
        )}

        <article className="prose prose-invert prose-cyber min-w-0 xl:col-start-2">
          <MDXContent code={p.body} />
          {tags.length > 0 && (
            <div className="not-prose mt-16 border-t border-line pt-8 xl:hidden">
              <div className="label mb-3">{'//'} tags</div>
              <div className="flex flex-wrap gap-1.5">{tags.map((t) => <Tag key={t} href={`/tags/${t}`}>{t}</Tag>)}</div>
            </div>
          )}
        </article>

        {/* right: the series and the contents, one sticky panel that scrolls on its own and follows the reading */}
        <aside className="hidden lg:block xl:col-start-3">
          <div data-toc-scroll data-lenis-prevent className={SIDE}>
            {s && (
              <div className="rounded-sm border border-line bg-ink-1 p-5">
                <div className="label mb-3">{'//'} series</div>
                <Link href={s.url} className="display text-xl text-paper hover:text-[var(--accent-hi)]">{s.title}</Link>
                <ol className="mt-4 space-y-2 text-sm">
                  {parts.map((x, i) => (
                    <li key={x.slug}>
                      <Link href={x.url} className={cn('flex gap-2.5 leading-snug transition', x.slug === p.slug ? 'text-paper' : 'text-dim hover:text-mute')}>
                        <span className={cn('shrink-0 font-mono text-xs', x.slug === p.slug ? 'text-[var(--accent)]' : '')}>{partNo(x, i)}</span>
                        <span>{x.title}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <Toc toc={p.toc} />
          </div>
        </aside>
      </div>

      <nav className="mx-auto grid max-w-6xl gap-3 px-5 md:grid-cols-2 md:px-6">
        {older && (
          <Link href={older.url} className="cursor-target group rounded-md border border-line bg-ink-1 p-6 transition hover:border-[var(--accent)]/60">
            <div className="label">← {s ? 'previous part' : 'older'}</div>
            <div className="display mt-2 text-2xl text-paper group-hover:text-[var(--accent-hi)]">{older.title}</div>
          </Link>
        )}
        {newer && (
          <Link href={newer.url} className="cursor-target group rounded-md border border-line bg-ink-1 p-6 transition hover:border-[var(--accent)]/60 md:col-start-2 md:text-right">
            <div className="label">{s ? 'next part' : 'newer'} →</div>
            <div className="display mt-2 text-2xl text-paper group-hover:text-[var(--accent-hi)]">{newer.title}</div>
          </Link>
        )}
      </nav>
    </main>
  )
}
