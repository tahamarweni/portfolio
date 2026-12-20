import { ogImage, ogSize, ogType } from '@/lib/og'
import { projects } from '@/lib/site'

export const alt = 'A project by Taha Marouani'
export const size = ogSize
export const contentType = ogType

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)!
  return ogImage({ kicker: `project · ${p.status}`, title: p.codename ?? p.name, sub: p.summary, cover: p.cover, stance: p.stance === 'offense' ? 'offense' : 'defense' })
}
