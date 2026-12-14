import type { Metadata } from 'next'
import { Container } from '@/components/ui/primitives'
import { PostCard } from '@/components/content/Cards'
import { PageHeader } from '@/components/content/PageHeader'
import { BlogExplorer } from '@/components/content/BlogExplorer'
import { posts, series, seriesParts, seriesTopic, postTopic, topicInfo, usedTopics } from '@/lib/content'
import { blogGraph } from '@/lib/graphs'

export const metadata: Metadata = { title: 'Blog', description: 'Field notes on offensive and defensive security, DevOps and networking, organised by topic.' }

export default function BlogPage() {
  const topics = usedTopics()
  const seriesList = series
    .map((s) => ({ s, parts: seriesParts(s.slug) }))
    .filter(({ parts }) => parts.length > 0)
    .map(({ s, parts }) => ({ slug: s.slug, title: s.title, url: s.url, topic: seriesTopic(s), color: topicInfo(seriesTopic(s)).color, parts: parts.map((p) => p.slug) }))
  const partNo = new Map(seriesList.flatMap((s) => s.parts.map((slug, i) => [slug, i] as const)))
  const items = posts.map((p) => ({
    slug: p.slug, topic: postTopic(p), series: p.series,
    text: [p.title, p.summary, ...p.tags, p.series].join(' ').toLowerCase(),
  }))
  const cards = Object.fromEntries(posts.map((p) => [p.slug, <PostCard key={p.slug} p={p} part={partNo.get(p.slug)} />]))

  return (
    <main>
      <PageHeader index="02" kicker="blog" title="Field notes." graph={{ ...blogGraph(), hint: 'topics → series → posts · click to open' }}
        aside={
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {topics.map((t) => (
              <a key={t.slug} href={`#${t.slug}`} className="flex items-center gap-2 font-mono text-xs text-mute hover:text-paper">
                <span className="size-2 rounded-full" style={{ background: t.color }} />{t.title}<span className="text-dim">{t.count}</span>
              </a>
            ))}
          </div>
        }>
        Answers to my own questions, written down so they stick. Browse by topic, follow a series, or search.
      </PageHeader>
      <Container className="py-14">
        <BlogExplorer topics={topics} series={seriesList} items={items} cards={cards} />
      </Container>
    </main>
  )
}
