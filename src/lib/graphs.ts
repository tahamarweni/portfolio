import type { GraphLink, GraphNode } from '@/components/content/ContentGraph'
import { posts, writeups, series, seriesParts, postTopic, seriesTopic, topicInfo, usedTopics, label } from './content'
import { projects } from './site'

type Graph = { nodes: GraphNode[]; links: GraphLink[] }

/** blog: topics → series → posts */
export function blogGraph(): Graph {
  const nodes: GraphNode[] = []
  const links: GraphLink[] = []
  for (const t of usedTopics()) nodes.push({ id: `t:${t.slug}`, label: t.title, kind: 'hub', color: t.color, href: `/blog#${t.slug}`, meta: `${t.count} posts` })
  for (const s of series) {
    const parts = seriesParts(s.slug)
    if (!parts.length) continue
    const t = topicInfo(seriesTopic(s))
    nodes.push({ id: `s:${s.slug}`, label: s.title, kind: 'group', color: t.color, href: s.url, meta: `series · ${parts.length} parts` })
    links.push({ source: `s:${s.slug}`, target: `t:${t.slug}` })
  }
  for (const p of posts) {
    const t = topicInfo(postTopic(p))
    nodes.push({ id: `p:${p.slug}`, label: p.title, kind: 'leaf', color: t.color, href: p.url, meta: `${p.metadata.readingTime} min read` })
    links.push({ source: `p:${p.slug}`, target: p.series ? `s:${p.series}` : `t:${t.slug}` })
  }
  return { nodes, links }
}

const diffColor: Record<string, string> = { 'very-easy': '#7fe0b5', easy: '#7fe0b5', medium: '#f2b33d', hard: '#ff6b5b', insane: '#c4b5fd' }

/** writeups: categories → shared techniques → boxes */
export function writeupGraph(): Graph {
  const nodes: GraphNode[] = []
  const links: GraphLink[] = []
  const cats = new Map<string, number>()
  for (const w of writeups) {
    const id = `${w.platform}-${w.kind}`
    cats.set(id, (cats.get(id) ?? 0) + 1)
  }
  for (const [id, n] of cats) {
    const [platform, kind] = id.split('-') as [keyof typeof label.platform, keyof typeof label.kind]
    nodes.push({ id: `c:${id}`, label: `${label.platform[platform]} ${label.kind[kind]}s`, kind: 'hub', color: kind === 'sherlock' ? '#55a185' : '#ff4040', meta: `${n} writeups` })
  }
  // techniques shared by 3+ writeups become connective tissue
  const tagCount = new Map<string, number>()
  for (const w of writeups) for (const t of w.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1)
  const shared = [...tagCount].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t)
  for (const t of shared) nodes.push({ id: `g:${t}`, label: t, kind: 'group', color: '#9c968f', href: `/tags/${t}`, meta: `${tagCount.get(t)} writeups` })
  for (const w of writeups) {
    nodes.push({ id: `w:${w.slug}`, label: w.title, kind: 'leaf', color: diffColor[w.difficulty ?? ''] ?? '#d6cfc8', href: w.url, meta: [w.difficulty, w.os].filter(Boolean).join(' · ') })
    links.push({ source: `w:${w.slug}`, target: `c:${w.platform}-${w.kind}` })
    for (const t of w.tags) if (shared.includes(t)) links.push({ source: `w:${w.slug}`, target: `g:${t}` })
  }
  return { nodes, links }
}

/** projects: offense/defense → projects → their stack */
export function projectGraph(): Graph {
  const nodes: GraphNode[] = [
    { id: 'h:offense', label: 'Offense', kind: 'hub', color: '#ff4040' },
    { id: 'h:defense', label: 'Defense', kind: 'hub', color: '#55a185' },
  ]
  const links: GraphLink[] = []
  const tech = new Set<string>()
  projects.forEach((p, i) => {
    const color = p.stance === 'offense' ? '#ff4040' : p.stance === 'defense' ? '#55a185' : '#d6cfc8'
    nodes.push({ id: `p:${i}`, label: p.codename ?? p.name, kind: 'group', color, href: `#op-${i + 1}`, meta: p.status })
    links.push({ source: `p:${i}`, target: p.stance === 'offense' ? 'h:offense' : 'h:defense' })
    for (const s of p.stack) {
      if (!tech.has(s)) { tech.add(s); nodes.push({ id: `x:${s}`, label: s, kind: 'leaf', color: '#d6cfc8' }) }
      links.push({ source: `x:${s}`, target: `p:${i}` })
    }
  })
  return { nodes, links }
}
