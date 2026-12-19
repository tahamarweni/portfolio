import { posts as allPosts, writeups as allWriteups, series as allSeries, topics as allTopics } from '#content'
import type { Post, Writeup, Series, Topic } from '#content'
import htbRaw from '../../content/data/htb-stats.json'
import type { Project, Stance } from './site'

export type { Post, Writeup, Series, Topic }

const showDrafts = process.env.NODE_ENV === 'development' && process.env.SHOW_DRAFTS === '1'
const visible = <T extends { draft: boolean }>(x: T) => showDrafts || !x.draft
const byDate = <T extends { date: string }>(a: T, b: T) => +new Date(b.date) - +new Date(a.date)

export const posts = allPosts.filter(visible).sort(byDate)
export const writeups = allWriteups.filter(visible).sort(byDate)
export const series = allSeries

export const getPost = (slug: string) => posts.find((p) => p.slug === slug)
export const getWriteup = (slug: string) => writeups.find((w) => w.slug === slug)
export const getSeries = (slug: string) => series.find((s) => s.slug === slug)

export function seriesParts(slug: string) {
  return posts
    .filter((p) => p.series === slug)
    .sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0) || +new Date(a.date) - +new Date(b.date))
}

/** a part's number in its series: its own seriesOrder (a series can be planned ahead and published out of
 *  order), else its position among the published parts. Two digits, as shown everywhere. */
export const partNo = (p: Post, i: number) => String(p.seriesOrder ?? i).padStart(2, '0')

// ---------- topics ----------
const stanceColor = { offense: '#d4925e', defense: '#7f9fce', neutral: '#d6cfc8' } as const
const humanize = (slug: string) => slug.split('-').map((w) => w[0]?.toUpperCase() + w.slice(1)).join(' ')

export type TopicInfo = { slug: string; title: string; summary: string; stance: Stance; color: string; order: number }

/** metadata for any topic slug; content/topics/<slug>.yml is optional */
export function topicInfo(slug: string): TopicInfo {
  const t = allTopics.find((x) => x.slug === slug)
  if (t) return { slug, title: t.title, summary: t.summary, stance: t.stance, color: t.color ?? stanceColor[t.stance], order: t.order }
  return { slug, title: slug === 'misc' ? 'Miscellaneous' : humanize(slug), summary: '', stance: 'neutral', color: stanceColor.neutral, order: 999 }
}

/** topic of a post: explicit, else its series' topic, else "misc" */
export function postTopic(p: Post): string {
  return p.topic ?? (p.series ? getSeries(p.series)?.topic : undefined) ?? 'misc'
}

export function seriesTopic(s: Series): string {
  return s.topic ?? (seriesParts(s.slug)[0] ? postTopic(seriesParts(s.slug)[0]) : 'misc')
}

/** topics that have at least one visible post, in sidebar order */
export function usedTopics(): (TopicInfo & { count: number })[] {
  const count = new Map<string, number>()
  for (const p of posts) count.set(postTopic(p), (count.get(postTopic(p)) ?? 0) + 1)
  return [...count.entries()].map(([slug, n]) => ({ ...topicInfo(slug), count: n }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
}

/** stance of a post: explicit, else inherited from its series, else from its topic */
export function postStance(p: Post): Stance {
  return p.stance ?? (p.series ? getSeries(p.series)?.stance : undefined) ?? topicInfo(postTopic(p)).stance
}

export function writeupStance(w: Writeup): Stance {
  return w.kind === 'sherlock' ? 'defense' : w.kind === 'cve' ? 'neutral' : 'offense'
}

export function adjacent<T extends { slug: string }>(list: T[], slug: string) {
  const i = list.findIndex((x) => x.slug === slug)
  return { newer: i > 0 ? list[i - 1] : undefined, older: i >= 0 ? list[i + 1] : undefined }
}

export function allTags() {
  const count = new Map<string, number>()
  for (const x of [...posts, ...writeups]) for (const t of x.tags) count.set(t, (count.get(t) ?? 0) + 1)
  return [...count.entries()].sort((a, b) => b[1] - a[1])
}

export const tagged = (tag: string) => ({
  posts: posts.filter((p) => p.tags.includes(tag)),
  writeups: writeups.filter((w) => w.tags.includes(tag)),
})

/** Only the public, non-personal fields of the HTB profile. */
const htbProfile = (htbRaw as { profile: Record<string, unknown> }).profile
export const htb = {
  name: String(htbProfile.name ?? ''),
  rank: String(htbProfile.rank ?? ''),
  nextRank: String(htbProfile.next_rank ?? ''),
  rankProgress: Number(htbProfile.rank_ownership ?? 0),
  ranking: Number(htbProfile.ranking ?? 0),
  systemOwns: Number(htbProfile.system_owns ?? 0),
  userOwns: Number(htbProfile.user_owns ?? 0),
  respects: Number(htbProfile.respects ?? 0),
  avatar: String(htbProfile.avatar ?? ''),
  country: String(htbProfile.country_name ?? ''),
}

export const formatDate = (d: string, style: 'short' | 'long' = 'short') =>
  new Date(d).toLocaleDateString('en-GB', style === 'short'
    ? { year: 'numeric', month: 'short', day: '2-digit' }
    : { year: 'numeric', month: 'long', day: 'numeric' })

export const isoDay = (d: string) => d.slice(0, 10)

export const label = {
  platform: { hackthebox: 'HackTheBox', tryhackme: 'TryHackMe', vulnlab: 'VulnLab', ctf: 'CTF', research: 'Research' },
  kind: { machine: 'Machine', sherlock: 'Sherlock', room: 'Room', cve: 'CVE', challenge: 'Challenge', prolab: 'Pro Lab' },
} as const

/** what to read about a project: its series parts in order, then posts and writeups sharing its tags */
export function projectWriting(p: Project) {
  const parts = p.series ? seriesParts(p.series) : []
  const inSeries = new Set(parts.map((x) => x.slug))
  const tags = new Set(p.tags ?? [])
  const related = [...posts.filter((x) => !inSeries.has(x.slug)), ...writeups]
    .filter((x) => x.tags.some((t) => tags.has(t)))
    .sort(byDate)
    .slice(0, 6)
  return { parts, related }
}
