import { posts, writeups, series, seriesParts, postTopic, topicInfo, usedTopics, label } from './content'
import { projects } from './site'

/**
 * The ledger beside each index page's title: what is on the page, counted. Everything is derived from the
 * content, so it grows with it: more writeups make the strip denser, not the picture busier.
 */
export type LedgerPart = { label: string; count: number; color: string; href?: string }
export type Ledger = {
  stats: { value: number | string; label: string }[]
  split?: { label: string; parts: LedgerPart[] }
  strip?: { label: string; items: { date: string; title: string; href: string; color: string }[] }
  ranks?: { label: string; items: { label: string; count: number; href?: string; color?: string; segments?: boolean }[] }
}

const DIFF: Record<string, { label: string; color: string; order: number }> = {
  'very-easy': { label: 'very easy', color: '#7fe0b5', order: 0 }, easy: { label: 'easy', color: '#55a185', order: 1 },
  medium: { label: 'medium', color: '#f2b33d', order: 2 }, hard: { label: 'hard', color: '#ff6b5b', order: 3 }, insane: { label: 'insane', color: '#c4b5fd', order: 4 },
}
const NONE = { label: 'unrated', color: '#5f5b57', order: 9 }

const tally = <T,>(xs: T[], key: (x: T) => string) => {
  const m = new Map<string, number>()
  for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1)
  return [...m.entries()]
}

export function writeupLedger(): Ledger {
  const cats = tally(writeups, (w) => `${w.platform}|${w.kind}`).sort((a, b) => b[1] - a[1])
  const diff = tally(writeups, (w) => w.difficulty ?? '').map(([d, n]) => ({ ...(DIFF[d] ?? NONE), count: n })).sort((a, b) => a.order - b.order)
  const tags = tally(writeups.flatMap((w) => [...new Set(w.tags)]), (t) => t).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6)
  return {
    stats: [
      { value: writeups.length, label: 'writeups' },
      ...cats.slice(0, 3).map(([k, n]) => {
        const [p, kind] = k.split('|') as [keyof typeof label.platform, keyof typeof label.kind]
        return { value: n, label: `${label.platform[p] ?? p} ${(label.kind[kind] ?? kind).toLowerCase()}s` }
      }),
    ],
    split: { label: 'difficulty', parts: diff.map((d) => ({ label: d.label, count: d.count, color: d.color })) },
    strip: { label: 'timeline · one tick per writeup', items: writeups.map((w) => ({ date: w.date, title: w.title, href: w.url, color: (DIFF[w.difficulty ?? ''] ?? NONE).color })) },
    ranks: { label: 'most used techniques', items: tags.map(([t, n]) => ({ label: t, count: n, href: `/tags/${t}` })) },
  }
}

export function blogLedger(): Ledger {
  const topics = usedTopics()
  const minutes = posts.reduce((s, p) => s + (p.metadata?.readingTime ?? 0), 0)
  const withParts = series.map((s) => ({ s, n: seriesParts(s.slug).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)
  return {
    stats: [
      { value: posts.length, label: 'posts' },
      { value: withParts.length, label: 'series' },
      { value: topics.length, label: 'topics' },
      { value: minutes < 120 ? minutes : `${Math.round(minutes / 6) / 10}h`, label: minutes < 120 ? 'minutes of reading' : 'of reading' },
    ],
    split: { label: 'topics', parts: topics.map((t) => ({ label: t.title, count: t.count, color: t.color, href: `/blog#${t.slug}` })) },
    strip: { label: 'timeline · one tick per post', items: posts.map((p) => ({ date: p.date, title: p.title, href: p.url, color: topicInfo(postTopic(p)).color })) },
    ranks: { label: 'series · parts', items: withParts.map(({ s, n }) => ({ label: s.title, count: n, href: s.url, segments: true, color: topicInfo(s.topic ?? (seriesParts(s.slug)[0] ? postTopic(seriesParts(s.slug)[0]) : 'misc')).color })) },
  }
}

export function projectLedger(): Ledger {
  const by = (s: string) => projects.filter((p) => p.stance === s).length
  const tools = tally(projects.flatMap((p) => p.stack), (t) => t).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6)
  return {
    stats: [
      { value: projects.length, label: 'projects' },
      { value: projects.filter((p) => p.status === 'active').length, label: 'active' },
      { value: projects.filter((p) => p.status === 'shipped').length, label: 'shipped' },
      { value: projects.filter((p) => p.distinction).length, label: 'top-graded' },
    ],
    split: { label: 'stance', parts: [
      { label: 'offense', count: by('offense'), color: '#ff4040' },
      { label: 'defense', count: by('defense'), color: '#55a185' },
      ...(by('neutral') ? [{ label: 'both', count: by('neutral'), color: '#d6cfc8' }] : []),
    ] },
    ranks: { label: 'tools across projects', items: tools.map(([t, n]) => ({ label: t, count: n })) },
  }
}
