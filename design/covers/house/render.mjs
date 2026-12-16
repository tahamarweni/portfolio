// Render a house-style series: node design/covers/house/render.mjs <folder>
//   <folder> is a directory under design/covers/ holding a print.html that loads ../house/kit.js and
//   defines window.PARTS = [{ slug, draw }].
// For each part:
//   - if content/posts/<slug>/index.md exists → writes content/posts/<slug>/featured.png
//     (and warns if that post's front matter does not say cover: "./featured.png")
//   - otherwise (a planned post not written yet) → writes design/covers/<folder>/out/<NN>-<slug>.png
// Every file is 1600×900, palette PNG, under 400 KB. Also writes design/covers/<folder>/sheet.png.
import sharp from 'sharp'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { covers, launch, posts } from '../shared.mjs'

const folder = process.argv[2]
if (!folder || !existsSync(join(covers, folder, 'print.html'))) {
  console.error('usage: node design/covers/house/render.mjs <folder with print.html>')
  process.exit(1)
}

const browser = await launch()
try {
  const page = await browser.newPage()
  await page.goto(new URL(`../${folder}/print.html`, import.meta.url).href)
  const slugs = await page.evaluate(() => window.partSlugs())
  const done = []
  for (const [i, slug] of slugs.entries()) {
    const data = await page.evaluate((part) => window.printPart(part), i)
    const article = join(posts, slug, 'index.md')
    let out
    if (existsSync(article)) {
      out = join(posts, slug, 'featured.png')
      if (!/^cover: "\.\/featured\.png"$/m.test(readFileSync(article, 'utf8'))) console.warn(`! ${slug}: set cover: "./featured.png" in its front matter`)
    } else {
      mkdirSync(join(covers, folder, 'out'), { recursive: true })
      out = join(covers, folder, 'out', `${String(i).padStart(2, '0')}-${slug}.png`)
    }
    const info = await sharp(Buffer.from(data, 'base64'))
      .resize(1600, 900, { kernel: 'lanczos3' })
      .png({ palette: true, colours: 128, dither: 0, compressionLevel: 9 })
      .toFile(out)
    if (info.size > 400000) throw Error(`${slug}: ${info.size} bytes, over 400 KB`)
    console.log(String(i).padStart(2, '0'), slug, '→', out.replace(join(posts, '..', '..') + '/', ''), Math.round(info.size / 1024) + ' KB')
    done.push(out)
  }
  // a contact sheet of this folder, 3 across
  const W = 520, H = 293, G = 16, cols = 3, rows = Math.ceil(done.length / cols)
  const tiles = await Promise.all(done.map((f) => sharp(f).resize(W, H).toBuffer()))
  await sharp({ create: { width: cols * W + (cols + 1) * G, height: rows * H + (rows + 1) * G, channels: 3, background: '#dcd6cc' } })
    .composite(tiles.map((input, k) => ({ input, left: G + (k % cols) * (W + G), top: G + Math.floor(k / cols) * (H + G) })))
    .png().toFile(join(covers, folder, 'sheet.png'))
  console.log('sheet →', `design/covers/${folder}/sheet.png`)
} finally {
  await browser.close()
}
