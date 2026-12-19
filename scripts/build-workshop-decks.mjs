#!/usr/bin/env node
// Copies the three original workshop decks into public/workshops/ with their live scoreboards switched off.
//   node scripts/build-workshop-decks.mjs <path-to-blog-series-brief>
// The live slides (Git S1 slide 40, S2 slides 43 and 52, Linux slide 76) fetched the quest repos / the scoreboard and
// showed participants' usernames: their body becomes a static note and the code that fetched is removed. Real public
// IP addresses used as teaching examples in the Linux deck become documentation addresses (RFC 5737), and the example
// login name becomes `alice`. The S1 deck's @font-face rules were left with unfilled placeholders (__FONT_CM400__…);
// they are filled with the same fonts S2 and the Linux deck embed. Every edit must match exactly once, or nothing is written.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const brief = process.argv[2]
if (!brief) { console.error('usage: node scripts/build-workshop-decks.mjs <blog-series-brief folder>'); process.exit(1) }
const OUT = new URL('../public/workshops/', import.meta.url).pathname

function once(s, from, to, what) {
  const n = s.split(from).length - 1
  if (n !== 1) throw new Error(`${what}: expected 1 match, found ${n}`)
  return s.replace(from, () => to)
}
function cut(s, start, end, to, what) {
  const a = s.indexOf(start), b = s.indexOf(end, a)
  if (a < 0 || b < 0 || s.indexOf(start, a + 1) >= 0) throw new Error(`${what}: markers not found exactly once`)
  return s.slice(0, a) + to + s.slice(b)
}
function slide(s, n) {
  const idx = [...s.matchAll(/<section class="slide/g)].map((m) => m.index)
  const a = idx[n - 1], b = s.indexOf('</section>', a) + '</section>'.length
  return [a, b]
}
const NOTE = (what) => `
  <h2 class="t" style="margin-bottom:22px"><span class="p">&gt;_</span> ${what} <small>live during the workshop</small></h2>
  <div class="card flat" style="max-width:1100px"><p style="font-size:26px;margin:0">During the workshop, this slide showed the live ${what.toLowerCase()}. It is switched off in this published copy, so it shows no participants.</p></div>
`
function staticSlide(s, n, what, title) {
  const [a, b] = slide(s, n)
  const sec = s.slice(a, b)
  if (!sec.includes(title)) throw new Error(`slide ${n} is not the ${what} slide`)
  const open = sec.slice(0, sec.indexOf('>') + 1).replace(/ data-hook="[^"]*"/, '').replace(/data-notes="[^"]*"/, `data-notes="Live during the workshop; disabled in this published copy."`)
  return s.slice(0, a) + open + NOTE(what) + '</section>' + s.slice(b)
}

const decks = [
  {
    src: 'sources/git-session-1/git-workshop-s1.html', out: 'git-s1.html',
    edit(s) {
      const fonts = [...readFileSync(join(brief, 'sources/git-session-2/git-workshop-s2.html'), 'utf8').matchAll(/url\((data:font\/woff2;base64,[A-Za-z0-9+/=]+)\)/g)].map((m) => m[1])
      ;['CM400', 'CM700', 'CM400I', 'SK400', 'SK700'].forEach((k, i) => { s = once(s, `url(__FONT_${k}__)`, `url(${fonts[i]})`, `S1 font ${k}`) })
      s = staticSlide(s, 40, 'Scoreboard', 'id="score"')
      s = cut(s, '/* ============================================================ lab: live scoreboard */', 'go(Math.max(', '/* live scoreboard removed from the published copy */\n', 'S1 scoreboard code')
      s = once(s, ' loadScore(true);', '', 'S1 askRepo reload')
      return s
    },
  },
  {
    src: 'sources/git-session-2/git-workshop-s2.html', out: 'git-s2.html',
    edit(s) {
      s = staticSlide(s, 52, 'Raid scoreboard', 'data-hook="raidscore"')
      s = staticSlide(s, 43, 'Solo scoreboard', 'data-hook="score"')
      s = cut(s, 'async function fetchIssues(label) {', 'go(Math.max(', '/* live scoreboards removed from the published copy */\n\n', 'S2 scoreboard code')
      return s
    },
  },
  {
    src: 'sources/linux/linux-workshop.html', out: 'linux.html',
    edit(s) {
      s = staticSlide(s, 76, 'Scoreboard', 'data-hook="board"')
      s = cut(s, '/* ---------------------------------------------------------- live scoreboard */', '/* ============================================================ Linux theory widgets (part 2) */', '/* live scoreboard removed from the published copy */\n\n', 'Linux scoreboard code')
      const IPS = { '45.33.12.9': '203.0.113.9', '195.60.4.182': '203.0.113.66', '90.194.162.220': '198.51.100.23', '41.226.8.17': '198.51.100.41', '89.95.75.89': '198.51.100.89', '103.4.7.9': '203.0.113.7' }
      for (const [real, doc] of Object.entries(IPS)) {
        if (s.includes(doc)) throw new Error(`${doc} already used in the deck`)
        s = s.split(real).join(doc)
      }
      s = s.split('ahmed@lighthouse.example').join('alice@lighthouse.example')
      return s
    },
  },
]

const results = decks.map((d) => {
  const s = d.edit(readFileSync(join(brief, d.src), 'utf8'))
  if (/api\.github\.com|\/api\/board/.test(s)) throw new Error(`${d.out}: a live fetch is still there`)
  if (s.includes('__FONT_')) throw new Error(`${d.out}: an unfilled font placeholder is left`)
  return [d.out, s]
})
mkdirSync(OUT, { recursive: true })
for (const [name, s] of results) { writeFileSync(join(OUT, name), s); console.log(`public/workshops/${name}  ${(s.length / 1024).toFixed(0)} KB`) }
