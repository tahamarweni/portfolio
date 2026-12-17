// Render a technical-sheet series: node design/covers/technical/render.mjs <folder>
//   <folder> is under design/covers/ and holds a sheet.html that sets window.SHEET, loads ../technical/kit.js
//   and defines window.PARTS = [{ slug, part, title, note?, draw }].
// For each part:
//   - content/posts/<slug>/index.md exists → content/posts/<slug>/featured.png (warns if its front matter
//     does not say cover: "./featured.png")
//   - otherwise (a planned post) → design/covers/<folder>/out/<NN>-<slug>.png
// 1600×900 palette PNG, under 400 KB each, plus design/covers/<folder>/sheet.png (all parts).
import sharp from 'sharp'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { covers, launch, posts } from '../shared.mjs'

const folder = process.argv[2]
if (!folder || !existsSync(join(covers, folder, 'sheet.html'))) {
  console.error('usage: node design/covers/technical/render.mjs <folder with sheet.html>')
  process.exit(1)
}
const browser = await launch()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(new URL(`../${folder}/sheet.html`, import.meta.url).href)
  await page.evaluate(async () => { await document.fonts.load('13px Sheet'); await document.fonts.ready })
  if (errors.length) throw Error(errors.join('\n'))
  const parts = await page.evaluate(() => window.PARTS.map((p) => ({ slug: p.slug, part: p.part })))
  const done = []
  for (const [i, { slug, part }] of parts.entries()) {
    const data = await page.evaluate((k) => window.printPart(k), i)
    const article = join(posts, slug, 'index.md')
    let out
    if (existsSync(article)) {
      out = join(posts, slug, 'featured.png')
      if (!/^cover: "\.\/featured\.png"$/m.test(readFileSync(article, 'utf8'))) console.warn(`! ${slug}: set cover: "./featured.png" in its front matter`)
    } else {
      mkdirSync(join(covers, folder, 'out'), { recursive: true })
      out = join(covers, folder, 'out', `${String(part).padStart(2, '0')}-${slug}.png`)
    }
    const info = await sharp(Buffer.from(data, 'base64'))
      .resize(1600, 900, { kernel: 'lanczos3' })
      .png({ palette: true, colours: 128, dither: 0, compressionLevel: 9 })
      .toFile(out)
    if (info.size > 400000) throw Error(`${slug}: ${info.size} bytes, over 400 KB`)
    console.log(String(part).padStart(2, '0'), slug, '→', out.slice(out.indexOf('content/') >= 0 ? out.indexOf('content/') : out.indexOf('design/')), Math.round(info.size / 1024) + ' KB')
    done.push(out)
  }
  if (errors.length) throw Error(errors.join('\n'))
  const W = 520, H = 293, G = 16, cols = 3, rows = Math.ceil(done.length / cols)
  const tiles = await Promise.all(done.map((f) => sharp(f).resize(W, H).toBuffer()))
  await sharp({ create: { width: cols * W + (cols + 1) * G, height: rows * H + (rows + 1) * G, channels: 3, background: '#dcd6cc' } })
    .composite(tiles.map((input, k) => ({ input, left: G + (k % cols) * (W + G), top: G + Math.floor(k / cols) * (H + G) })))
    .png().toFile(join(covers, folder, 'sheet.png'))
  console.log('sheet →', `design/covers/${folder}/sheet.png`)
} finally {
  await browser.close()
}
