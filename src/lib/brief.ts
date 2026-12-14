import { posts, writeups, series, seriesParts, postTopic, topicInfo, usedTopics, label } from './content'
import { projects } from './site'

/**
 * The brief beside each index title: what is on the page, said in one or two sentences rather than drawn.
 * Every number and phrase comes from the content, so it stays true as things are added. A term carries the
 * items it stands for; hovering it lists them.
 */
export type BriefItem = { title: string; href: string; color: string }
export type BriefTerm = { text: string; color: string; items: BriefItem[] }
export type Brief = { parts: (string | BriefTerm)[]; lead: string }

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
export const say = (n: number) => WORDS[n] ?? String(n)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const plural = (n: number, one: string, many = `${one}s`) => `${say(n)} ${n === 1 ? one : many}`
/** "a, b and c" with terms kept as terms */
const list = (xs: (string | BriefTerm)[]) => xs.flatMap((x, i) => (i === 0 ? [x] : [i === xs.length - 1 ? ' and ' : ', ', x]))

const DIFF: Record<string, string> = { 'very-easy': '#7fe0b5', easy: '#55a185', medium: '#f2b33d', hard: '#ff6b5b', insane: '#c4b5fd' }
const RED = '#ff4040', MINT = '#55a185', PAPER = '#d6cfc8'

export function writeupBrief(): Brief {
  const item = (w: (typeof writeups)[number]) => ({ title: w.title, href: w.url, color: DIFF[w.difficulty ?? ''] ?? PAPER })
  const groups = new Map<string, typeof writeups>()
  for (const w of writeups) { const k = `${w.platform}|${w.kind}`; groups.set(k, [...(groups.get(k) ?? []), w]) }
  const cats = [...groups].sort((a, b) => b[1].length - a[1].length).map(([k, ws]) => {
    const [p, kind] = k.split('|') as [keyof typeof label.platform, keyof typeof label.kind]
    const noun = `${label.platform[p]} ${label.kind[kind].toLowerCase()}`
    return { text: plural(ws.length, noun), color: kind === 'sherlock' ? MINT : RED, items: ws.map(item) }
  })
  const by = (ds: string[]) => writeups.filter((w) => ds.includes(w.difficulty ?? ''))
  const soft = by(['very-easy', 'easy', 'medium']), hard = by(['hard', 'insane'])
  const tags = new Map<string, number>()
  for (const w of writeups) for (const t of new Set(w.tags)) tags.set(t, (tags.get(t) ?? 0) + 1)
  const [top] = [...tags].sort((a, b) => b[1] - a[1])
  return {
    lead: 'in brief',
    parts: [
      { text: `${cap(say(writeups.length))} targets`, color: PAPER, items: writeups.map(item) }, ' taken apart so far: ', ...list(cats), '. ',
      ...(hard.length ? ['Mostly ', { text: 'easy and medium', color: DIFF.medium, items: soft.map(item) }, ', with ', { text: plural(hard.length, 'hard one'), color: DIFF.hard, items: hard.map(item) }, ' for the bruises. '] : []),
      ...(top ? ['The move that keeps coming back: ', { text: top[0].replace(/-/g, ' '), color: PAPER, items: writeups.filter((w) => w.tags.includes(top[0])).map(item) }, '.'] : []),
    ],
  }
}

export function blogBrief(): Brief {
  const item = (p: (typeof posts)[number]) => ({ title: p.title, href: p.url, color: topicInfo(postTopic(p)).color })
  const topics = usedTopics()
  const long = series.map((s) => ({ s, parts: seriesParts(s.slug) })).filter((x) => x.parts.length > 2).sort((a, b) => b.parts.length - a.parts.length)
  const minutes = posts.reduce((n, p) => n + (p.metadata?.readingTime ?? 0), 0)
  const [latest] = posts
  const topicTerms = (ts: typeof topics) => ts.map((t) => ({ text: t.title.toLowerCase(), color: t.color, items: posts.filter((p) => postTopic(p) === t.slug).map(item) }))
  return {
    lead: 'in brief',
    parts: [
      { text: `${cap(say(posts.length))} notes`, color: PAPER, items: posts.map(item) }, ' across ',
      ...(topics.length <= 3 ? list(topicTerms(topics)) : [...topicTerms(topics.slice(0, 2)).flatMap((t, i) => (i ? [', ', t] : [t])), ` and ${plural(topics.length - 2, 'more topic')}`]),
      `, about ${minutes} minutes of reading. `,
      ...(long.length ? [cap(say(long.length)), ` long series: `, ...list(long.map(({ s, parts }) => ({ text: s.title, color: topicInfo(postTopic(parts[0])).color, items: parts.map(item) }))), '. '] : []),
      ...(latest ? ['Latest: ', { text: latest.title, color: topicInfo(postTopic(latest)).color, items: [item(latest)] }, '.'] : []),
    ],
  }
}

export function projectBrief(): Brief {
  const item = (p: (typeof projects)[number]) => ({ title: p.name, href: `#op-${projects.indexOf(p) + 1}`, color: p.stance === 'offense' ? RED : MINT })
  const off = projects.filter((p) => p.stance === 'offense'), def = projects.filter((p) => p.stance !== 'offense')
  const live = projects.filter((p) => p.status === 'active'), top = projects.filter((p) => p.distinction)
  return {
    lead: 'in brief',
    parts: [
      { text: `${cap(say(projects.length))} builds`, color: PAPER, items: projects.map(item) }, ': ',
      { text: `${say(off.length)} that break things`, color: RED, items: off.map(item) }, ', ',
      { text: `${say(def.length)} that catch them`, color: MINT, items: def.map(item) }, '. ',
      ...(live.length ? [{ text: `${cap(say(live.length))} still running`, color: PAPER, items: live.map(item) }] : []),
      ...(top.length ? [', ', { text: `${say(top.length)} graded top of the class`, color: '#f2b33d', items: top.map(item) }] : []), '.',
    ],
  }
}
