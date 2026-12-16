import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { series, posts } from '../shared.mjs'

const ink = '#091426', steel = '#7f9fce', white = '#eaf4ff', cobalt = '#3276ed'
const ice = 'url(#ice)', blue = 'url(#blue)', lines = 'url(#hatch)'
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('\n')
const path = (d, fill = 'none', stroke = 'none', width = 2) =>
  `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${width}"/>`
const line = (d, color = steel, width = 2) => path(d, 'none', color, width)
const ring = (x,y,r,fill='none',stroke=white,w=3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const group = (transform, art) => `<g transform="${transform}">${art}</g>`
const cross = (x,y) => line(`M${x-11} ${y}h22m-11 -11v22`, white, 2)

// Parallel, individually inked edges give the plates their engraved sides.
function plate(d, fill=ice, depth=12) {
  return repeat(depth, i => group(`translate(${(depth-i)*5} ${(depth-i)*4})`,
    path(d, ink, i%3 ? '#41669e' : steel, 2))) + path(d, fill, white, 2)
}
function frame(i) {
  return `<defs>
  <radialGradient id="ground"><stop stop-color="#193661"/><stop offset="1" stop-color="${ink}"/></radialGradient>
  <linearGradient id="ice" x2=".85" y2="1"><stop stop-color="${white}"/><stop offset="1" stop-color="${steel}"/></linearGradient>
  <linearGradient id="blue" x2=".4" y2="1"><stop stop-color="#70b0ff"/><stop offset="1" stop-color="#1653ca"/></linearGradient>
  <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M-1 1l2 -2M0 10L10 0M9 11l2 -2" stroke="${steel}" stroke-width="3"/></pattern>
  <pattern id="dots" width="32" height="32" x="16" y="2" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.6" fill="${steel}"/></pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#ground)"/>
  <rect width="1600" height="900" fill="url(#dots)" opacity=".33"/>
  <g opacity=".32">${line('M0 450H1600M800 0V900M256 130H1344M256 770H1344M256 130V770M1344 130V770',steel,1.5)}
  ${ring(800,450,288,'none',steel,1.5)}</g>
  ${cross(256,130)}${cross(1344,130)}${cross(256,770)}${cross(1344,770)}
  ${repeat(41,k=>line('M1344 '+(130+16*k)+'h'+(k%5?10:28),steel,2))}
  ${repeat(7,k=>path('M153 '+(324+40*k)+'h'+(k===i?65:32)+'v12h-'+(k===i?65:32)+'Z',k===i?white:steel))}
  ${group('translate(1405 700)',line('M0 0h54L26 30l28 30H0',steel,8))}`
}
const art = [
  // A physical proof sheet. Only part of the Sigma is under the measuring lens.
  () => {
    const sigma = 'M506 179H965V286H730L892 430L730 574H965V681H506V602L701 430L506 258Z'
    return plate(sigma,ice,17) + ring(962,455,174,ink,cobalt,12)
      + ring(962,455,153,'none',steel,2)
      + repeat(48,k=>group('rotate('+k*7.5+' 962 455)',line('M962 301v'+(k%6?9:21),white,3)))
      + path('M830 365L903 430L830 495L880 545L1009 430L880 315Z',blue)
      + line('M760 455H1170M962 243V664',white,2) + ring(962,455,10,white)
  },
  // A feeler taking a profile from the live surface.
  () => repeat(13,i=>{
    const x=365+i*66, y=[520,520,470,470,400,400,545,545,485,425,425,350,350][i]
    return plate(`M${x} ${y}h52V668h-52Z`,i===6?blue:lines,5)
  }) + plate('M726 164H848V321L801 370V475L787 507L773 475V370L726 321Z',ice,7)
    + line('M748 210h78m-78 27h78m-78 27h78',ink,8)
    + ring(787,540,39,'none',white,4)+ring(787,540,11,white),
  // A split die. The lower channel opens before its terminal.
  () => plate('M322 380H544L723 194H1138V297H770L593 485H322Z')
    + plate('M596 485L673 404L824 558H978V662H775Z',blue)
    + path('M1040 558H1138V662H1040Z',lines,steel)
    + line('M1090 162V332M1090 514V709',white,3)
    + ring(1090,245,19,ink,ink)+ring(1090,609,19,ink,white),
  // Offset combs. The same registration pattern sits under two different scales.
  () => repeat(8,i=>{
    const x=374+i*94, h=[120,165,90,200,155,105,180,125][i]
    return plate(`M${x} 210h75v${h}h-75Z`,ice,5)
      + plate(`M${x+94} 664h75V${280+h}h-75Z`,blue,5)
      + line(`M${x+37} ${230+h}l94 50`,white,3)
  }) + path('M374 410h75V664H374Z',lines,steel)
     + line('M374 175h750m-750 -16v32m750 -32v32M468 733h750m-750 -16v32m750 -32v32',steel,3),
  // Two names rotate about a single, fixed identity.
  () => [19,0,-19].map((a,i)=>group(`rotate(${a} 566 436)`,
    plate('M418 436L543 311H1100V561H543Z',[lines,blue,ice][i],6)
    + line('M726 406h289m-289 56h180',i===2?ink:white,21))).join('')
    +ring(566,436,58,ink,white,5)+ring(566,436,30,cobalt)+cross(566,436),
  // A reference impulse, then a flat observation in the same time gate.
  () => path('M665 190H935V705H665Z',lines)
    +line('M665 186V710M935 186V710',steel,5)
    +plate('M315 360H654L711 312L765 355L827 157L891 360H1240V398H861L828 303L785 429L711 366L673 398H315Z',ice,7)
    +plate('M315 584H1240V622H315Z',blue,7)
    +ring(800,603,59,ink,white,5)+line('M768 603h64',white,10),
  // Three registering planes. The top layer retains empty cells.
  () => [0,1,2].map(k=>group(`translate(800 ${603-158*k}) matrix(1 .37 -1 .37 0 0)`,
    path('M-222 -222H222V222H-222Z',ink,steel,4)
    + repeat(25,i=>{
      const x=-210+i%5*85,y=-210+Math.floor(i/5)*85
      return path(`M${x} ${y}h80v80h-80Z`,[2,8,10,14,16,23].includes(i)?lines:
        (i+k)%4===0?white:k===2?blue:steel,ink,3)
    }))).join('')
]
const names = ['Proof under magnification','Measuring a live profile','Two channels','Shifted register','One pivot','A silent window','Three planes of evidence']
series('what-the-sigma',7).forEach((slug,i)=>{
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
<title>${names[i]}</title>
${frame(i)}
${art[i]()}
</svg>\n`
  writeFileSync(join(posts,slug,'featured.svg'),svg)
})
