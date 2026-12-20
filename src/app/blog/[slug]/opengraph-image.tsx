import { ogImage, ogSize, ogType } from '@/lib/og'
import { getPost, getSeries, posts, postStance, postTopic, topicInfo } from '@/lib/content'

export const alt = 'Blog post by Taha Marouani'
export const size = ogSize
export const contentType = ogType

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug)!
  const series = p.series ? getSeries(p.series)?.title : undefined
  return ogImage({
    kicker: series ? `series · ${series}` : `field notes · ${topicInfo(postTopic(p)).title}`,
    title: p.title, sub: p.summary || undefined, cover: p.cover?.src, stance: postStance(p) === 'offense' ? 'offense' : 'defense',
  })
}
