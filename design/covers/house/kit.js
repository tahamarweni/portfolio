// The house cover kit: the "architectural impression" print language of Infra Kes7a, made reusable.
// Every future blog cover, on any topic, is drawn with these primitives. Read design/covers/STYLE.md first.
//
// Load it from a series' print.html with <script src="../house/kit.js"></script>, then call
// frame(part, total) and draw the part's subject. The canvas is 3200×1800 drawn in 1600×900 units.
/* eslint-disable */

const ctx = document.querySelector('canvas').getContext('2d')
ctx.scale(2, 2)

// ---------- the palette: five inks per series, never more ----------
// The names are ROLES, not colours. Each series sets its own identity before loading this file:
//   <script>window.COVER = { palette: { paper, ink, rust, copper, sun }, light: 'sun' | 'moon' }</script>
// The defaults below are Infra Kes7a's (copper on cream, a low sun). See STYLE.md §2 for the registry
// of identities already taken: a new series must pick a new one.
const COVER = window.COVER || {}
const P = Object.assign({
  paper: '#f1e4ce',  // ground
  ink: '#282426',    // darkest: silhouettes, rules, the active register leaf, dark planes
  rust: '#a54829',   // deep mid: engraving on lit planes, crop marks, shadow sides
  copper: '#d4925e', // light mid: lit planes, engraving on dark planes, the plate circle
  sun: '#e06d36',    // the light source and at most one small accent
}, COVER.palette)
const { paper, ink, rust, copper, sun } = P
const LIGHT = COVER.light || 'sun'

// ---------- drawing primitives ----------
function shape(d, fill, stroke, width = 2) {
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (fill) { ctx.fillStyle = fill; ctx.fill(p, 'evenodd') }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p) }
}
function line(d, color = ink, width = 2) { shape(d, null, color, width) }
function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h) }
function circle(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p }
function disc(x, y, r, c) { shape(circle(x, y, r), c) }
function clipped(path, draw) {
  ctx.save()
  ctx.clip(typeof path === 'string' ? new Path2D(path) : path, 'evenodd')
  draw()
  ctx.restore()
}

// Parallel graver cuts: the engraving that gives every surface its tone. Each surface gets its own
// direction (angle, degrees) and spacing (interval); weight is the thickness of each cut.
// Typical pairings: cut(p, ink, copper, ...) for dark planes, cut(p, copper, rust, ...) for lit planes.
function cut(path, base, mark, angle = 0, interval = 9, weight = 2) {
  shape(path, base)
  clipped(path, () => {
    ctx.translate(800, 450); ctx.rotate(angle * Math.PI / 180)
    for (let y = -960; y <= 960; y += interval) rect(-980, y, 1960, weight, mark)
  })
}

// The light source, one per print, behind the subject. Its form is part of a series' identity:
//  'sun'  a hot disc with bands thickening toward its base (Infra Kes7a)
//  'moon' a pale disc with fine, even hatching and a thin halo ring
function light(x, y, r) {
  if (LIGHT === 'moon') {
    shape(circle(x, y, r + 16), null, copper, 1.5)
    disc(x, y, r, sun)
    clipped(circle(x, y, r), () => {
      for (let i = 4; i < 2 * r; i += 7) rect(x - r, y - r + i, 2 * r, 0.9, rust)
      disc(x - r * 0.28, y - r * 0.18, r * 0.2, paper) // the mare: one quiet highlight
    })
    return
  }
  disc(x, y, r, sun)
  clipped(circle(x, y, r), () => {
    for (let i = 0; i < 2 * r; i += 8) rect(x - r, y - r + i, 2 * r, 0.45 + 4 * (i / (2 * r)) ** 3, rust)
  })
}

// The horizon at y=688 and its engraved, receding shadow lines.
function ground() {
  line('M240 688H1360', ink, 3)
  for (let i = 1; i < 9; i++) rect(262 + i * 34, 688 + i * 8, 1076 - 68 * i, 3 - i * .27, ink)
}

// A round arch standing on the horizon: centre x, top of the curve, radius. Combine several in one
// path string with a plate to punch openings (evenodd fill).
function arch(x, top, r, foot = 687) {
  return 'M' + (x - r) + ' ' + foot + 'V' + (top + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (2 * r) + ' 0V' + foot + 'Z'
}

// The print's frame. part: this cover's index in its series (0-based); total: number of parts.
// A standalone post (no series) uses frame(0, 1): a single dark leaf.
//  - paper ground, a blind-embossed circle (the plate mark), rust crop marks at the four corners
//  - left: the register, one leaf per part, the current one in ink
//  - right: the series mark, three stacked chevrons
//  - the horizon
function frame(part, total) {
  rect(0, 0, 1600, 900, paper)
  shape(circle(800, 448, 310), null, copper, 1.5)
  for (const x of [188, 1412]) for (const y of [162, 738]) {
    line('M' + x + ' ' + y + 'h' + (x < 800 ? 42 : -42) + 'M' + x + ' ' + y + 'v' + (y < 450 ? 42 : -42), rust, 3)
  }
  const y0 = 439 - 18 * (total - 1)
  for (let i = 0; i < total; i++) {
    const y = y0 + 36 * i
    shape('M157 ' + y + 'l38 -13v17l-38 13Z', i === part ? ink : copper)
  }
  for (let i = 0; i < 3; i++) line('M1397 ' + (424 + i * 19) + 'l24 -12l24 12', rust, 5)
  ground()
}

// Each series' print.html defines window.PARTS = [{ slug, draw }] in reading order and nothing else;
// render.mjs calls printPart(i) for each part.
window.printPart = (i) => {
  const parts = window.PARTS
  frame(i, parts.length)
  parts[i].draw()
  return ctx.canvas.toDataURL('image/png').split(',')[1]
}
window.partCount = () => window.PARTS.length
window.partSlugs = () => window.PARTS.map((p) => p.slug)
