import { defineCollection, defineConfig, s } from 'velite'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrettyCode from 'rehype-pretty-code'
import { remarkCallouts } from './src/lib/mdx/remark-callouts'
import { remarkTerminal } from './src/lib/mdx/remark-terminal'

/**
 * Content model. Every entry is a folder: `content/<collection>/<slug>/index.(md|mdx)`
 * with its images next to it. `.md` = plain markdown (callouts and ```terminal blocks
 * still work); `.mdx` = markdown + React components (see src/components/mdx/index.tsx).
 */

const slugFromPath = (path: string) => path.split('/').pop()!

const common = {
  title: s.string().max(140),
  date: s.isodate(),
  updated: s.isodate().optional(),
  summary: s.string().optional().default(''),
  cover: s.image().optional(),
  tags: s.array(s.string()).default([]),
  draft: s.boolean().default(false),
  featured: s.boolean().default(false),
  path: s.path(),
  metadata: s.metadata(),
  toc: s.toc({ maxDepth: 3 }),
  body: s.mdx(),
}

const posts = defineCollection({
  name: 'Post',
  pattern: 'posts/*/index.{md,mdx}',
  schema: s
    .object({
      ...common,
      /** slug of a file in content/series/ */
      series: s.string().optional(),
      seriesOrder: s.number().optional(),
      /** slug of a topic (content/topics/<slug>.yml is optional); inherits from the series if omitted */
      topic: s.string().optional(),
      /** which side of the house this post belongs to — drives the accent colour */
      stance: s.enum(['offense', 'defense', 'neutral']).optional(),
    })
    .transform((d) => ({ ...d, slug: slugFromPath(d.path), url: `/blog/${slugFromPath(d.path)}` })),
})

const writeups = defineCollection({
  name: 'Writeup',
  pattern: 'writeups/*/index.{md,mdx}',
  schema: s
    .object({
      ...common,
      platform: s.enum(['hackthebox', 'tryhackme', 'vulnlab', 'ctf', 'research']).default('hackthebox'),
      /** machine/room = boot2root, sherlock = DFIR, cve = vuln research, challenge = CTF task */
      kind: s.enum(['machine', 'sherlock', 'room', 'cve', 'challenge', 'prolab']).default('machine'),
      difficulty: s.enum(['very-easy', 'easy', 'medium', 'hard', 'insane']).optional(),
      os: s.enum(['linux', 'windows', 'freebsd', 'android', 'other']).optional(),
      /** for kind: cve */
      cve: s.string().optional(),
      cvss: s.number().min(0).max(10).optional(),
      /** ATT&CK technique ids, rendered in the dossier panel */
      mitre: s.array(s.string()).default([]),
    })
    .transform((d) => ({ ...d, slug: slugFromPath(d.path), url: `/writeups/${slugFromPath(d.path)}` })),
})

const series = defineCollection({
  name: 'Series',
  pattern: 'series/*.yml',
  schema: s
    .object({
      title: s.string(),
      summary: s.string().optional().default(''),
      stance: s.enum(['offense', 'defense', 'neutral']).default('neutral'),
      topic: s.string().optional(),
      /** optional credits block on the series page: who it was made for, their logos, related links */
      credit: s.string().optional(),
      orgs: s.array(s.object({ name: s.string(), href: s.string().optional(), logo: s.string(), w: s.number(), h: s.number() })).default([]),
      links: s.array(s.object({ label: s.string(), href: s.string(), note: s.string().optional() })).default([]),
      note: s.string().optional(),
      path: s.path(),
    })
    .transform((d) => ({ ...d, slug: d.path.split('/').pop()!, url: `/series/${d.path.split('/').pop()}` })),
})

/** Optional metadata for blog topics. A post can use any topic slug; this only adds a nicer title/colour. */
const topics = defineCollection({
  name: 'Topic',
  pattern: 'topics/*.yml',
  schema: s
    .object({
      title: s.string(),
      summary: s.string().optional().default(''),
      stance: s.enum(['offense', 'defense', 'neutral']).default('neutral'),
      /** any CSS colour; defaults to red / mint / greige from the stance */
      color: s.string().optional(),
      /** sidebar order, lowest first */
      order: s.number().default(99),
      path: s.path(),
    })
    .transform((d) => ({ ...d, slug: d.path.split('/').pop()! })),
})

export default defineConfig({
  root: 'content',
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: true,
  },
  collections: { posts, writeups, series, topics },
  mdx: {
    // .md files compile as plain markdown, .mdx as MDX
    format: 'detect',
    remarkPlugins: [remarkCallouts, remarkTerminal],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: 'wrap', properties: { className: ['anchor'] } }],
      [
        rehypePrettyCode,
        {
          theme: 'vesper',
          keepBackground: false,
          defaultLang: { block: 'plaintext', inline: 'plaintext' },
        },
      ],
    ],
  },
})
