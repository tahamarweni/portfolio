import { posts, writeups, postTopic, topicInfo, label } from './content'
import { projects } from './site'

/**
 * The page's own word, drawn in dots beside its title. The letters are cut into vertical slices, one per
 * item, oldest on the left: the word is the collection. More items only make the slices finer.
 */
/** group: items that share it are related (lit together, joined by arcs); year: for the marks under the word */
export type FieldItem = { title: string; href: string; color: string; meta: string; group: string; year?: number }
export type Field = { word: string; noun: string; relation: string; legend: { label: string; color: string }[]; items: FieldItem[] }

const DIFF: Record<string, [string, string]> = {
  'very-easy': ['very easy', '#7fe0b5'], easy: ['easy', '#55a185'], medium: ['medium', '#f2b33d'], hard: ['hard', '#ff6b5b'], insane: ['insane', '#c4b5fd'],
}
const oldestFirst = <T extends { date: string }>(xs: T[]) => [...xs].sort((a, b) => a.date.localeCompare(b.date))
const year = (d: string) => new Date(d).getUTCFullYear()

export function writeupField(): Field {
  return {
    word: 'writeups', noun: 'writeups', relation: 'same difficulty',
    legend: Object.entries(DIFF).filter(([k]) => k !== 'very-easy').map(([, [l, c]]) => ({ label: l, color: c })),
    items: oldestFirst(writeups).map((w) => {
      const [d, c] = DIFF[w.difficulty ?? ''] ?? ['', '#d6cfc8']
      return { title: w.title, href: w.url, color: c, group: w.difficulty ?? 'unrated', year: year(w.date), meta: [`${label.platform[w.platform]} ${label.kind[w.kind].toLowerCase()}`, d, year(w.date)].filter(Boolean).join(' · ') }
    }),
  }
}

export function blogField(): Field {
  const seen = new Map<string, string>()
  const items = oldestFirst(posts).map((p) => {
    const t = topicInfo(postTopic(p)); seen.set(t.title, t.color)
    return { title: p.title, href: p.url, color: t.color, group: p.series ?? `topic:${t.slug}`, year: year(p.date), meta: [t.title, p.series ? 'series' : '', `${p.metadata?.readingTime ?? 1} min`].filter(Boolean).join(' · ') }
  })
  return { word: 'notes', noun: 'posts', relation: 'same series', legend: [...seen].map(([l, c]) => ({ label: l, color: c })), items }
}

// the projects word: warm copper for offense, soft steel blue for defense (calmer than signal red / mint)
const SIDE = { offense: '#d4925e', defense: '#7f9fce' } as const

export function projectField(): Field {
  return {
    word: 'projects', noun: 'projects', relation: 'same side',
    legend: [{ label: 'offense', color: SIDE.offense }, { label: 'defense', color: SIDE.defense }],
    items: projects.map((p, i) => ({
      title: p.name, href: `#op-${i + 1}`, color: p.stance === 'offense' ? SIDE.offense : SIDE.defense, group: p.stance ?? 'neutral',
      meta: [p.status, p.stance, p.period, p.distinction?.toLowerCase().includes('top grade') ? 'top grade' : p.status === 'classified' ? 'confidential' : ''].filter(Boolean).join(' · '),
    })),
  }
}
