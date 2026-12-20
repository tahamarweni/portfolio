import { ogImage, ogSize, ogType } from '@/lib/og'
import { getSeries, series, seriesParts } from '@/lib/content'

export const alt = 'Series by Taha Marouani'
export const size = ogSize
export const contentType = ogType

export function generateStaticParams() {
  return series.map((s) => ({ slug: s.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const s = getSeries((await params).slug)!
  return ogImage({
    kicker: `series · ${seriesParts(s.slug).length} parts`,
    title: s.title, sub: s.summary || undefined, cover: seriesParts(s.slug)[0]?.cover?.src, stance: s.stance === 'offense' ? 'offense' : 'defense',
  })
}
