#!/usr/bin/env node
// One-shot (re-runnable) migration: Hugo/Blowfish content -> portfolio content.
// Usage: node scripts/migrate-hugo.mjs [path-to-hugo-site]
// Copies each page bundle (index.md + assets) and rewrites front matter to YAML
// and Hugo shortcodes to plain markdown. Output stays `.md` (plain markdown, no
// JSX escaping needed); rename a file to `.mdx` whenever you want components.
import fs from 'node:fs'
import path from 'node:path'
import { parse as parseToml } from 'smol-toml'
import matter from 'gray-matter'

const HUGO = path.resolve(process.argv[2] ?? '../mywebsite')
const OUT = path.resolve('content')

const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const first = (v) => (Array.isArray(v) ? v[0] : v)

function readFrontMatter(raw) {
  if (raw.startsWith('+++')) {
    const end = raw.indexOf('\n+++', 3)
    const toml = raw.slice(3, end).replace(/\s#.*$/gm, '') // strip trailing comments
    return { data: parseToml(toml), body: raw.slice(end + 4).replace(/^\s*\n/, '') }
  }
  const m = matter(raw)
  return { data: m.data, body: m.content }
}

function convertBody(body) {
  let out = body.replace(/\r\n/g, '\n')
  // {{< alert type="tip" >}} ... {{< /alert >}}  ->  > [!tip] callout
  out = out.replace(
    /\{\{<\s*alert(?:\s+type="([^"]*)")?[^>]*>\}\}([\s\S]*?)\{\{<\s*\/alert\s*>\}\}/g,
    (_, type, inner) => {
      const lines = inner.trim().split('\n')
      return [`> [!${type || 'note'}]`, ...lines.map((l) => `> ${l}`.trimEnd())].join('\n')
    },
  )
  out = out.replace(/\{\{<\s*\/?gallery\s*>\}\}\s*\n?/g, '')
  out = out.replace(
    /\{\{<\s*figure\s+src="([^"]+)"(?:\s+alt="([^"]*)")?(?:\s+caption="([^"]*)")?[^>]*>\}\}/g,
    (_, src, alt, caption) => `![${caption || alt || ''}](${src})`,
  )
  out = out.replace(/^\{icon="[^"]*"\}\s*$/gm, '')
  out = out.replace(/\]\(\s+/g, '](') // "]( img.png)" -> "](img.png)"
  // Obsidian callout spacing: ">[!x]" -> "> [!x]"
  out = out.replace(/^>\s*\[!/gm, '> [!')
  return out
}

const yamlList = (a) => `[${a.map((x) => JSON.stringify(String(x))).join(', ')}]`
function toYaml(obj) {
  const lines = ['---']
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue
    if (Array.isArray(v)) {
      if (v.length) lines.push(`${k}: ${yamlList(v)}`)
    } else if (typeof v === 'string') lines.push(`${k}: ${JSON.stringify(v)}`)
    else lines.push(`${k}: ${v}`)
  }
  lines.push('---', '')
  return lines.join('\n')
}

function copyBundle(srcDir, dstDir, frontmatter, body, ext = '.md') {
  fs.rmSync(dstDir, { recursive: true, force: true })
  fs.mkdirSync(dstDir, { recursive: true })
  for (const f of fs.readdirSync(srcDir)) {
    if (f === 'index.md') continue
    fs.cpSync(path.join(srcDir, f), path.join(dstDir, f), { recursive: true })
  }
  fs.writeFileSync(path.join(dstDir, `index${ext}`), toYaml(frontmatter) + body)
}

const iso = (d) => (d instanceof Date ? d.toISOString() : new Date(d).toISOString())
// Blowfish falls back to any featured.* / cover.* in the bundle when the named file is missing
const cover = (dir, img) => {
  if (img && fs.existsSync(path.join(dir, img))) return `./${img}`
  const found = fs.readdirSync(dir).find((f) => /^(featured|cover)[\w-]*\.(png|jpe?g|webp|svg|gif)$/i.test(f))
  return found ? `./${found}` : undefined
}

// ---------- blog -> posts ----------
const series = new Map()
const postSlugs = new Set()
const blogDir = path.join(HUGO, 'content/blog')
for (const slug of fs.readdirSync(blogDir)) {
  const dir = path.join(blogDir, slug)
  if (!fs.statSync(dir).isDirectory()) continue
  const { data, body } = readFrontMatter(fs.readFileSync(path.join(dir, 'index.md'), 'utf8'))
  const seriesTitle = first(data.series)
  const seriesSlug = seriesTitle ? slugify(seriesTitle) : undefined
  if (seriesSlug) series.set(seriesSlug, seriesTitle)
  // Hugo's editURL holds the intended slug (cross-links use it); fall back to the
  // folder name without its "0-", "3-" ordering prefix. Series order lives in front matter.
  const newSlug = data.editURL ? slugify(data.editURL) : slug.replace(/^\d+-/, '')
  postSlugs.add(newSlug)
  copyBundle(dir, path.join(OUT, 'posts', newSlug), {
    title: data.title,
    date: iso(data.date),
    summary: data.summary,
    cover: cover(dir, data.featureimage),
    tags: data.tags ?? [],
    series: seriesSlug,
    seriesOrder: data.series_order,
    draft: data.draft ? true : undefined,
  }, convertBody(body))
}

// ---------- writeups ----------
const wDir = path.join(HUGO, 'content/writeups')
for (const slug of fs.readdirSync(wDir)) {
  const dir = path.join(wDir, slug)
  if (!fs.statSync(dir).isDirectory()) continue
  const { data, body } = readFrontMatter(fs.readFileSync(path.join(dir, 'index.md'), 'utf8'))
  const isThm = slug.startsWith('thm-') || /tryhackme/i.test(String(data.category))
  const isSherlock = /compromise/i.test(slug) // HTB Sherlocks (DFIR)
  const title = String(data.title)
    .replace(/^(hackthebox|htb|tryhackme)\s*[-:]?\s*/i, '')
    .trim()
  copyBundle(dir, path.join(OUT, 'writeups', slug), {
    title: title.replace(/^\w/, (c) => c.toUpperCase()),
    date: iso(data.date),
    summary: data.summary,
    cover: cover(dir, data.featureimage),
    platform: isThm ? 'tryhackme' : 'hackthebox',
    kind: isThm ? 'room' : isSherlock ? 'sherlock' : 'machine',
    difficulty: first(data.difficulty),
    os: first(data.os),
    tags: data.tags ?? [],
    draft: data.draft ? true : undefined,
  }, convertBody(body))
}

// ---------- series metadata (only created if missing, so your edits survive) ----------
fs.mkdirSync(path.join(OUT, 'series'), { recursive: true })
for (const [slug, title] of series) {
  const f = path.join(OUT, 'series', `${slug}.yml`)
  if (!fs.existsSync(f)) fs.writeFileSync(f, `title: ${JSON.stringify(title)}\nsummary: ""\n`)
}

// HTB stats JSON (kept fresh by the GitHub Action)
const stats = path.join(HUGO, 'data/htb-stats.json')
if (fs.existsSync(stats)) {
  fs.mkdirSync(path.join(OUT, 'data'), { recursive: true })
  // keep public fields only: the raw API response contains personal data
  const keep = ['name', 'rank', 'next_rank', 'rank_ownership', 'ranking', 'system_owns', 'user_owns', 'respects', 'avatar', 'country_name']
  const { profile } = JSON.parse(fs.readFileSync(stats, 'utf8'))
  const out = { profile: Object.fromEntries(keep.map((k) => [k, profile[k]])) }
  fs.writeFileSync(path.join(OUT, 'data/htb-stats.json'), JSON.stringify(out, null, 2))
}

// ---------- fix internal links (Hugo resolved these loosely; Velite treats them as files) ----------
for (const f of fs.globSync('content/{posts,writeups}/*/index.md')) {
  const dir = path.dirname(f)
  let src = fs.readFileSync(f, 'utf8')
  src = src.replace(/\]\((?:\/?blog\/)+([\w-]+)(?:\/index\.md)?\/?(#[\w-]+)?\)/g, '](/blog/$1$2)')
  src = src.replace(/\]\(([\w-]+)(#[\w-]+)?\)/g, (m, s, h = '') => (postSlugs.has(s) ? `](/blog/${s}${h})` : m))
  src = src.replace(/\]\(assets\/([^)]+)\)/g, (m, file) =>
    fs.existsSync(path.join(dir, file)) ? `](${file})` : m)
  fs.writeFileSync(f, src)
}

const left = []
for (const f of fs.globSync('content/**/index.md')) {
  if (fs.readFileSync(f, 'utf8').includes('{{<')) left.push(f)
}
console.log(`migrated. series: ${[...series.keys()].join(', ')}`)
if (left.length) console.log('files still containing shortcodes:', left)
