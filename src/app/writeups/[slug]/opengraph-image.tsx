import { ogImage, ogSize, ogType } from '@/lib/og'
import { getWriteup, label, writeups, writeupStance } from '@/lib/content'

export const alt = 'Writeup by Taha Marouani'
export const size = ogSize
export const contentType = ogType

export function generateStaticParams() {
  return writeups.map((w) => ({ slug: w.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const w = getWriteup((await params).slug)!
  const kind = `${label.platform[w.platform]} ${label.kind[w.kind].toLowerCase()}`
  return ogImage({
    kicker: ['writeup', kind, w.difficulty?.replace('-', ' ')].filter(Boolean).join(' · '),
    title: w.title, sub: w.summary || undefined, cover: w.cover?.src, stance: writeupStance(w) === 'defense' ? 'defense' : 'offense',
  })
}
