import sharp from 'sharp'
import { join } from 'node:path'
import { launch, posts, series } from '../shared.mjs'

const browser = await launch()
try {
  const page = await browser.newPage()
  await page.goto(new URL('./print.html',import.meta.url).href)
  for (const [i,slug] of series('infra-kes7a',6).entries()) {
    const data = await page.evaluate(part => window.printPart(part),i)
    const output = await sharp(Buffer.from(data,'base64'))
      .resize(1600,900,{kernel:'lanczos3'})
      .png({palette:true, colours:128, dither:0, compressionLevel:9})
      .toFile(join(posts,slug,'featured.png'))
    console.log(slug,output.size)
    if (output.size>400000) throw Error('Oversized print')
  }
} finally {
  await browser.close()
}
