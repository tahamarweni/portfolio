import { posts, writeups, postTopic, topicInfo, usedTopics, label } from './content'
import { projects } from './site'

/**
 * The radar beside each index page's title: one dot per item, oldest at twelve o'clock going clockwise,
 * on a ring that says what kind of item it is. Derived from the content, so it only grows denser.
 */
export type RadarItem = { title: string; href: string; color: string; ring: number; meta: string }
export type Radar = { count: number; noun: string; rings: { label: string; color: string }[]; items: RadarItem[] }

const DIFF = [
  { key: 'very-easy', label: 'easy', color: '#7fe0b5' }, { key: 'easy', label: 'easy', color: '#55a185' },
  { key: 'medium', label: 'medium', color: '#f2b33d' }, { key: 'hard', label: 'hard', color: '#ff6b5b' }, { key: 'insane', label: 'insane', color: '#c4b5fd' },
]
const oldestFirst = <T extends { date: string }>(xs: T[]) => [...xs].sort((a, b) => a.date.localeCompare(b.date))

export function writeupRadar(): Radar {
  const rings = [{ label: 'easy', color: '#55a185' }, { label: 'medium', color: '#f2b33d' }, { label: 'hard', color: '#ff6b5b' }, { label: 'insane', color: '#c4b5fd' }]
  return {
    count: writeups.length, noun: 'writeups', rings,
    items: oldestFirst(writeups).map((w) => {
      const d = DIFF.find((x) => x.key === w.difficulty)
      const ring = Math.max(0, rings.findIndex((r) => r.label === d?.label))
      return { title: w.title, href: w.url, color: d?.color ?? '#9c968f', ring, meta: [`${label.platform[w.platform]} ${label.kind[w.kind].toLowerCase()}`, d?.label].filter(Boolean).join(' · ') }
    }),
  }
}

export function blogRadar(): Radar {
  const topics = usedTopics()
  return {
    count: posts.length, noun: 'posts', rings: topics.map((t) => ({ label: t.title, color: t.color })),
    items: oldestFirst(posts).map((p) => {
      const t = topicInfo(postTopic(p))
      return { title: p.title, href: p.url, color: t.color, ring: Math.max(0, topics.findIndex((x) => x.slug === t.slug)), meta: `${t.title} · ${p.metadata?.readingTime ?? 1} min` }
    }),
  }
}

export function projectRadar(): Radar {
  return {
    count: projects.length, noun: 'projects', rings: [{ label: 'defense', color: '#55a185' }, { label: 'offense', color: '#ff4040' }],
    items: projects.map((p, i) => ({
      title: p.name, href: `#op-${i + 1}`, color: p.stance === 'offense' ? '#ff4040' : '#55a185', ring: p.stance === 'offense' ? 1 : 0,
      meta: [p.status, p.stance, p.distinction ? 'top grade' : ''].filter(Boolean).join(' · '),
    })),
  }
}
