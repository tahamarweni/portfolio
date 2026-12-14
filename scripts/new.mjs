#!/usr/bin/env node
// npm run new -- writeup "Escape Two" --platform hackthebox --kind machine --os windows --difficulty easy
// npm run new -- post "Domain fronting on Azure" --series infra-kes7a --order 6
// npm run new -- series "Kerberos From Scratch" --stance offense
import fs from 'node:fs'
import path from 'node:path'

const [type, title, ...rest] = process.argv.slice(2)
if (!['writeup', 'post', 'series'].includes(type) || !title) {
  console.log('usage: npm run new -- <writeup|post|series> "Title" [--key value …]')
  process.exit(1)
}
const opts = {}
for (let i = 0; i < rest.length; i += 2) opts[rest[i].replace(/^--/, '')] = rest[i + 1]
const slug = opts.slug ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const now = new Date().toISOString()

if (type === 'series') {
  const f = path.join('content/series', `${slug}.yml`)
  fs.writeFileSync(f, `title: ${JSON.stringify(title)}\nsummary: ""\nstance: ${opts.stance ?? 'neutral'}\n`)
  console.log('created', f)
  process.exit(0)
}

const dir = path.join('content', type === 'writeup' ? 'writeups' : 'posts', type === 'writeup' && opts.platform !== 'tryhackme' && !slug.startsWith('htb-') && !opts.slug ? `htb-${slug}` : slug)
if (fs.existsSync(dir)) { console.error('exists:', dir); process.exit(1) }
fs.mkdirSync(dir, { recursive: true })

const fm = type === 'writeup'
  ? `---
title: ${JSON.stringify(title)}
date: ${now}
summary: ""
# cover: ./featured.png
platform: ${opts.platform ?? 'hackthebox'}   # hackthebox | tryhackme | vulnlab | ctf | research
kind: ${opts.kind ?? 'machine'}            # machine | sherlock | room | cve | challenge | prolab
difficulty: ${opts.difficulty ?? 'medium'}       # very-easy | easy | medium | hard | insane
os: ${opts.os ?? 'linux'}                  # linux | windows | freebsd | android | other
tags: []
mitre: []                  # e.g. ["T1558.003", "T1003.006"]
draft: true
---

<KillChain steps={[
  { phase: 'Recon', title: '…' },
  { phase: 'Foothold', title: '…' },
  { phase: 'PrivEsc', title: '…' },
]} />

## Enumeration

\`\`\`terminal title="kali"
$ nmap -sCV -p- --min-rate 5000 TARGET
\`\`\`

## Foothold

## Privilege Escalation
`
  : `---
title: ${JSON.stringify(title)}
date: ${now}
summary: ""
# cover: ./featured.png
${opts.series && !opts.topic ? '' : `topic: ${opts.topic ?? 'offensive-security'}   # any slug; content/topics/<slug>.yml adds a title/colour\n`}tags: []
${opts.series ? `series: ${opts.series}\nseriesOrder: ${opts.order ?? 0}\n` : ''}# stance: offense   # offense | defense | neutral (inherits from series if omitted)
draft: true
---

## Overview
`
fs.writeFileSync(path.join(dir, 'index.mdx'), fm)
console.log('created', path.join(dir, 'index.mdx'), '(draft: true — flip it when ready)')
