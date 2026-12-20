// Renders src/app/icon.svg (the raven mark) to the PNG and ICO icons: node scripts/build-icons.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { launch } from '../design/covers/shared.mjs'

const svg = await readFile('src/app/icon.svg', 'utf8')
const sizes = { 'public/favicon-16x16.png': 16, 'public/favicon-32x32.png': 32, 'public/apple-touch-icon.png': 180, 'src/app/apple-icon.png': 180, 'public/android-chrome-192x192.png': 192, 'public/android-chrome-512x512.png': 512 }
const browser = await launch()
const page = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage()
const png = {}
for (const [out, s] of Object.entries({ ...sizes, ico48: 48 })) {
  await page.setViewportSize({ width: s, height: s })
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body></html>`)
  png[out] = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } })
  if (!out.startsWith('ico')) await writeFile(out, png[out])
}
await browser.close()
// favicon.ico: PNG-compressed entries (16, 32, 48), which every current browser reads
const entries = [[16, png['public/favicon-16x16.png']], [32, png['public/favicon-32x32.png']], [48, png.ico48]]
const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(entries.length, 4)
let offset = 6 + 16 * entries.length
const dir = entries.map(([s, data]) => {
  const e = Buffer.alloc(16); e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6)
  e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12); offset += data.length; return e
})
await writeFile('public/favicon.ico', Buffer.concat([head, ...dir, ...entries.map(([, data]) => data)]))
console.log('icons written')
