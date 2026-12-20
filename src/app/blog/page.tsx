import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { Container } from '@/components/ui/primitives'
import { PageHeader } from '@/components/content/PageHeader'
import { BlogExplorer, type BlogPost, type BlogSeries } from '@/components/content/BlogExplorer'
import { posts, series, seriesParts, seriesTopic, postTopic, postStance, topicInfo, usedTopics, formatDate, partNo, getSeries } from '@/lib/content'
import { blogField } from '@/lib/wordfield'

export const metadata: Metadata = { title: 'Blog', description: 'Field notes on offensive and defensive security, DevOps and networking, organised by topic.', ...seo('/blog') }

export default function BlogPage() {
  const topics = usedTopics()
  const seriesList: BlogSeries[] = series
    .map((s) => ({ s, parts: seriesParts(s.slug) }))
    .filter(({ parts }) => parts.length > 0)
    .map(({ s, parts }) => {
      const t = topicInfo(seriesTopic(s))
      return { slug: s.slug, title: s.title, url: s.url, summary: s.summary ?? '', topic: t.slug, topicTitle: t.title, color: t.color, parts: parts.map((p) => p.slug) }
    })
  const items: BlogPost[] = posts.map((p) => {
    const t = topicInfo(postTopic(p))
    const s = p.series ? getSeries(p.series) : undefined
    const idx = s ? seriesParts(s.slug).findIndex((x) => x.slug === p.slug) : -1
    return {
      slug: p.slug, url: p.url, title: p.title, summary: p.summary ?? '', date: formatDate(p.date), iso: p.date, minutes: p.metadata.readingTime,
      topic: t.slug, topicTitle: t.title, color: t.color, stance: postStance(p),
      series: s?.slug, seriesTitle: s?.title, part: s ? partNo(p, idx) : undefined,
      cover: p.cover ? { src: p.cover.src, blur: p.cover.blurDataURL } : undefined,
      text: [p.title, p.summary, ...p.tags, s?.title].join(' ').toLowerCase(),
    }
  })

  return (
    <main>
      <PageHeader index="02" kicker="blog" title="Field notes." field={blogField()}>
        Answers to my own questions, written down so they stick. Browse by topic, follow a series, or search.
      </PageHeader>
      <Container className="py-14">
        <div id="notes" className="-mt-24 pt-24" aria-hidden />
        <BlogExplorer topics={topics} series={seriesList} items={items} />
      </Container>
    </main>
  )
}
