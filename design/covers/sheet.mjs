// The combined contact sheet of every technical cover: node design/covers/sheet.mjs → design/covers/contact-sheet.png
// Each series lists its parts in order: published posts from content/posts/<slug>/featured.png, planned ones
// from design/covers/<series>/out/NN-<slug>.png.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { covers, posts, root, launch } from './shared.mjs'

const SERIES = [['What The Sigma', 'what-the-sigma'], ['Infra Kes7a', 'infra-kes7a'], ['Docker Containers', 'docker-containers']]

// every part of a series: [part number, label, file]
function parts(series) {
  const found = []
  for (const dir of readdirSync(posts)) {
    const md = join(posts, dir, 'index.md')
    if (!existsSync(md)) continue
    const front = readFileSync(md, 'utf8').split('---')[1] ?? ''
    if (front.match(/^series: "(.+)"$/m)?.[1] !== series) continue
    found.push([Number(front.match(/^seriesOrder: (\d+)/m)?.[1] ?? 0), dir, join(posts, dir, 'featured.png')])
  }
  const out = join(covers, series, 'out')
  if (existsSync(out)) for (const f of readdirSync(out).filter((f) => f.endsWith('.png'))) {
    found.push([Number(f.slice(0, 2)), f.slice(3, -4) + ' (planned)', join(out, f)])
  }
  return found.sort((a, b) => a[0] - b[0])
}

const browser = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 2200, height: 1540 } })
  const font = readFileSync(join(root, 'assets/fonts/Geist-Regular.ttf')).toString('base64')
  let html = `<style>
  @font-face{font-family:Geist;src:url(data:font/ttf;base64,${font})}
  body{margin:0;padding:40px 52px;background:#d9d6cf;color:#191a20;font:23px Geist}
  section{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 28px}
  h2{font-size:37px;margin:0 0 22px}section+h2{margin-top:34px}
  img{width:100%;display:block;margin-bottom:10px}div{font-size:19px}
  </style>`
  for (const [name, slug] of SERIES) {
    html += `<h2>${name}</h2><section>`
    for (const [n, label, file] of parts(slug)) {
      if (!existsSync(file)) continue
      html += `<div><img src="data:image/png;base64,${readFileSync(file).toString('base64')}">${String(n).padStart(2, '0')} · ${label}</div>`
    }
    html += '</section>'
  }
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(covers, 'contact-sheet.png'), fullPage: true })
  console.log('contact sheet → design/covers/contact-sheet.png')
} finally {
  await browser.close()
}
