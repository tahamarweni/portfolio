import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import { series, covers, posts, root, launch } from './shared.mjs'

const browser = await launch()
try {
  const page = await browser.newPage({viewport:{width:2200,height:1540}})
  const font = readFileSync(join(root,'assets/fonts/Geist-Regular.ttf')).toString('base64')
  const rows = [['What The Sigma',series('what-the-sigma',7),'svg'],['Infra Kes7a',series('infra-kes7a',6),'png']]
  let html = `<style>
  @font-face{font-family:Geist;src:url(data:font/ttf;base64,${font})}
  body{margin:0;padding:40px 52px;background:#d9d6cf;color:#191a20;font:23px Geist}
  section{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 28px}
  h2{font-size:37px;margin:0 0 22px}section+h2{margin-top:34px}
  img{width:100%;display:block;margin-bottom:10px}div{font-size:21px}
  </style>`
  for(const [name,list,ext] of rows) {
    html += '<h2>'+name+'</h2><section>'
    for(const slug of list) {
      const img=readFileSync(join(posts,slug,'featured.'+ext)).toString('base64')
      html+=`<div><img src="data:image/${ext==='svg'?'svg+xml':'png'};base64,${img}">${slug}</div>`
    }
    html+='</section>'
  }
  await page.setContent(html)
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:join(covers,'contact-sheet.png'),fullPage:true})
} finally {
  await browser.close()
}
