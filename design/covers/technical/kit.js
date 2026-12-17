// The technical-sheet cover kit: an engineering sheet (paper, grid, double border, title block) with an
// isometric diagram of the article's real mechanism. Read design/covers/STYLE.md §2b first.
//
// A series' sheet.html sets its identity BEFORE loading this file:
//   <script>window.SHEET = { series: 'DOCKER CONTAINERS', total: 12, palette: { …roles below… } }</script>
//   <script src="../technical/kit.js"></script>
// then defines window.PARTS = [{ slug, part, title, draw }] and draws with the primitives below.
// The canvas is 3200×1800, drawn in 1600×900 units.
/* eslint-disable */

const ctx = document.querySelector('canvas').getContext('2d')
ctx.scale(2, 2)
const SHEET = window.SHEET || {}

// ---------- palette roles (the defaults are Docker Containers') ----------
const C = Object.assign({
  paper: '#ebe9e3',  // the sheet
  grid: '#dad7cf',   // the 40px drafting grid
  line: '#1b1e23',   // every outline, leader and label
  sub: '#4c5865',    // secondary labels
  ink: '#1b1e23',    // the darkest fill (slabs, bases)
  steel: '#4c5865',  // dark faces (right side of boxes), engraving on dark
  fog: '#a7b0b9',    // mid faces (left side of boxes)
  pale: '#d3d8dd',   // light faces (tops)
  hazard: '#f2b134', // the accent: only the live element (process, active path, the limited thing)
  hazard2: '#d99a22',// accent, left face
  hazard3: '#b97f14',// accent, right face
}, SHEET.palette)
const FONT = '"Sheet", "Geist", ui-sans-serif, sans-serif'

// ---------- isometric projection: x to the right-down, y to the left-down, z up ----------
// Set O (origin on the canvas) and K (scale) at the top of each draw function.
let O = [800, 470], K = 1
const P = (x, y, z = 0) => [O[0] + (x - y) * 0.866 * K, O[1] + ((x + y) * 0.5 - z) * K]
const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p }
function fill(p, c) { ctx.fillStyle = c; ctx.fill(p) }
function stroke(p, c = C.line, w = 1.5, dash = []) { ctx.save(); ctx.setLineDash(dash); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore() }
// fine engraving inside a path: parallel lines at an angle (degrees), gap apart
function hatch(p, c, angle, gap = 7, w = 1) {
  ctx.save(); ctx.clip(p); ctx.translate(800, 450); ctx.rotate(angle * Math.PI / 180)
  ctx.fillStyle = c; for (let y = -1000; y < 1000; y += gap) ctx.fillRect(-1100, y, 2200, w)
  ctx.restore()
}
function seg(a, b, c = C.line, w = 1.5, dash = []) { const p = new Path2D(); p.moveTo(...a); p.lineTo(...b); stroke(p, c, w, dash) }
// a polyline through screen points (use P() for isometric points)
function path(pts, c = C.line, w = 1.5, dash = []) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); stroke(p, c, w, dash) }
function dot(x, y, r = 3.5, c = C.line) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill() }
function text(s, x, y, size = 13, c = C.line, align = 'left', spacing = 2) {
  ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = 'middle'
  ctx.letterSpacing = spacing + 'px'; ctx.fillText(s, x, y); ctx.restore()
}

// an isometric box: faces top / left (+y side) / right (+x side), each with its own fill and engraving.
// s: { top, left, right, topHatch, leftHatch, rightHatch, line }
function box(x, y, z, w, d, h, s = {}) {
  const top = poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)])
  const left = poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)])
  const right = poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)])
  fill(left, s.left ?? C.fog); if (s.leftHatch) hatch(left, s.leftHatch, 90, 6, 1)
  fill(right, s.right ?? C.steel); if (s.rightHatch) hatch(right, s.rightHatch, -30, 6, 1)
  fill(top, s.top ?? C.pale); if (s.topHatch) hatch(top, s.topHatch, 30, 7, 1)
  for (const f of [top, left, right]) stroke(f, s.line ?? C.line, 1.6)
  return { top, left, right }
}
// the accent box: the live element
const live = (x, y, z, w, d, h) => box(x, y, z, w, d, h, { top: C.hazard, left: C.hazard2, right: C.hazard3 })
// a dark slab: the foundation something runs on (a kernel, a host, a cloud)
const slab = (x, y, z, w, d, h) => box(x, y, z, w, d, h, { top: C.ink, topHatch: C.steel, left: C.steel, leftHatch: C.ink, right: C.ink })
// a flat outline on a plane at height z (a socket, a footprint, a zone)
function footprint(x, y, z, w, d, c = C.hazard, width = 2.5, dash = []) {
  stroke(poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]), c, width, dash)
}
// a dashed wireframe box: an isolation or trust boundary
function cage(x, y, z, w, d, h, c = C.line) {
  const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]
  stroke(poly(t), c, 1.4, [7, 6])
  for (const [a, b] of [[x + w, y], [x + w, y + d], [x, y + d]]) seg(P(a, b, z), P(a, b, z + h), c, 1.4, [7, 6])
  seg(P(x + w, y, z), P(x + w, y + d, z), c, 1.4, [7, 6]); seg(P(x, y + d, z), P(x + w, y + d, z), c, 1.4, [7, 6])
}
// a leader from a point on the drawing to a label: dot, line, knee, text
function callout(from, to, label, side = 'right') {
  const knee = [to[0] + (side === 'right' ? -40 : 40), to[1]]
  dot(from[0], from[1])
  seg(from, knee, C.line, 1.2); seg(knee, to, C.line, 1.2)
  text(label, to[0] + (side === 'right' ? 10 : -10), to[1], 13, C.line, side === 'right' ? 'left' : 'right')
}
// a route between isometric points, drawn in the accent, with an arrowhead at the end
function route(pts, c = C.hazard, w = 2.5, dash = [10, 7]) {
  const s = pts.map((p) => P(...p)); path(s, c, w, dash)
  const [a, b] = s.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0])
  const head = poly([b, [b[0] - 13 * Math.cos(t - 0.45), b[1] - 13 * Math.sin(t - 0.45)], [b[0] - 13 * Math.cos(t + 0.45), b[1] - 13 * Math.sin(t + 0.45)]])
  fill(head, c)
}

// ---------- the sheet: paper, grid, border, registration ticks, title block ----------
function sheet(part, total, title, note) {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 1600, 900)
  ctx.fillStyle = C.grid
  for (let x = 0; x <= 1600; x += 40) ctx.fillRect(x, 0, 1, 900)
  for (let y = 10; y <= 900; y += 40) ctx.fillRect(0, y, 1600, 1)
  stroke(poly([[96, 96], [1504, 96], [1504, 804], [96, 804]]), C.line, 2)
  stroke(poly([[104, 104], [1496, 104], [1496, 796], [104, 796]]), C.line, 0.8)
  const bx = 1180, by = 716
  fill(poly([[bx, by], [1496, by], [1496, 796], [bx, 796]]), C.paper)
  stroke(poly([[bx, by], [1496, by], [1496, 796], [bx, 796]]), C.line, 1.4)
  seg([bx, by + 40], [1496, by + 40], C.line, 1); seg([1400, by], [1400, 796], C.line, 1)
  text(SHEET.series || '', bx + 16, by + 20, 13, C.line)
  text(title, bx + 16, by + 60, 13, C.sub)
  text('SHEET', 1448, by + 14, 9, C.sub, 'center', 2)
  text(String(part).padStart(2, '0') + '/' + String(total - 1).padStart(2, '0'), 1448, by + 46, 17, C.line, 'center', 1)
  fill(poly([[1400, by + 64], [1496, by + 64], [1496, 796], [1400, 796]]), C.hazard)
  for (const [x, y] of [[96, 450], [1504, 450], [800, 96], [800, 804]]) {
    seg([x - (y === 450 ? 12 : 0), y - (y === 450 ? 0 : 12)], [x + (y === 450 ? 12 : 0), y + (y === 450 ? 0 : 12)], C.line, 1.4)
  }
  if (note) text(note, 140, 140, 12, C.sub, 'left', 3)
}

window.printPart = (i) => {
  const p = window.PARTS[i]
  sheet(p.part, SHEET.total || window.PARTS.length, p.title, p.note)
  p.draw()
  return ctx.canvas.toDataURL('image/png').split(',')[1]
}
window.partSlugs = () => window.PARTS.map((p) => p.slug)
