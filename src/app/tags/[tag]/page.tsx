import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { Container } from '@/components/ui/primitives'
import { PageHeader } from '@/components/content/PageHeader'
import { WriteupCard, PostRow } from '@/components/content/Cards'
import { allTags, tagged } from '@/lib/content'

export function generateStaticParams() {
  return allTags().map(([tag]) => ({ tag }))
}

export async function generateMetadata({ params }: PageProps<'/tags/[tag]'>): Promise<Metadata> {
  const tag = (await params).tag
  return { title: `#${decodeURIComponent(tag)}`, ...seo(`/tags/${tag}`) }
}

export default async function TagPage({ params }: PageProps<'/tags/[tag]'>) {
  const tag = decodeURIComponent((await params).tag)
  const { posts, writeups } = tagged(tag)
  if (!posts.length && !writeups.length) notFound()
  return (
    <main>
      <PageHeader index="#" kicker="tag" title={tag}>{writeups.length} writeups · {posts.length} posts</PageHeader>
      <Container className="py-16">
        {writeups.length > 0 && <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{writeups.map((w) => <WriteupCard key={w.slug} w={w} />)}</div>}
        {posts.length > 0 && <div className="mt-16 border-b border-line">{posts.map((p) => <PostRow key={p.slug} p={p} />)}</div>}
      </Container>
    </main>
  )
}
