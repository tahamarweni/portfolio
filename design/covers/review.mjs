import { join } from 'node:path'
import { covers, launch } from './shared.mjs'

const browser = await launch()
const views = [
  ['/blog','blog-infra','a[href="/blog/red-team-infra-overview"]'],
  ['/blog','blog-sigma','a[href="/blog/what-the-sigma-detection-as-code"]'],
  ['/series/what-the-sigma','sigma-series'],
  ['/series/infra-kes7a','infra-series'],
  ['/blog/validating-detections-fire','sigma-article'],
  ['/blog/red-team-domain-names','infra-article'],
  ['/','infra-card','a[href="/series/infra-kes7a"]'],
  ['/','sigma-card','a[href="/series/what-the-sigma"]']
]
try {
  for (const width of [1440,390]) {
    const page = await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'})
    page.on('pageerror', e => console.error(e.message))
    page.on('console', m => {if(m.type()==='error')console.error(m.text().slice(0,150))})
    let previous
    for (const [route,name,anchor] of views) {
      if (process.argv.includes('--cards') && route!=='/') continue
      if (previous!==route) {
        if(route==='/') await page.emulateMedia({reducedMotion:'no-preference'})
        const res = await page.goto('http://localhost:3001'+route,{waitUntil:'domcontentloaded'})
        if(!res.ok()) throw Error(route+' '+res.status())
        await page.addStyleTag({content:'nextjs-portal{display:none!important}'})
        await page.evaluate(()=>document.fonts.ready)
        await page.waitForTimeout(1200)
      }
      previous=route
      const target = page.locator(anchor?'main '+anchor+':has(img)':'main header figure').first()
      await target.waitFor({state:'visible'})

      const img = target.locator('img').last()

      await page.waitForTimeout(450)
      for(const theme of ['light','dark']){
        if(await page.evaluate(()=>document.documentElement.classList.contains('light')) !== (theme==='light')){
          await page.evaluate(()=>scrollTo(0,0))
          await page.locator('button[aria-label*="theme"]').first().waitFor({state:'visible'})
          await page.waitForTimeout(300)
          await page.keyboard.press('t')
          await page.waitForFunction(light=>document.documentElement.classList.contains('light')===light,theme==='light')
        }
        if(anchor) await target.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-157))
        await img.evaluate(el=>el.decode())
        await page.waitForTimeout(route==='/'?1800:650)
        const box = await img.boundingBox()
        if(!box || box.y < 0 || box.y+box.height > page.viewportSize().height) throw Error('Offscreen '+name)
        console.log(width, theme, name, Math.round(box.width), Math.round(box.height))
        await page.screenshot({path:join(covers,'review',name+'-'+width+'-'+theme+'.jpg'),quality:91,caret:'initial'})
      }
    }
    await page.close()
  }
} finally { await browser.close() }
