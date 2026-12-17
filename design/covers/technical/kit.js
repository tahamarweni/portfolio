// The technical-sheet cover kit: an engineering sheet (paper, grid, double border, title block) with an
// engineering drawing of the article's real mechanism. Read design/covers/STYLE.md first.
// Two families of primitives: isometric (P, box, cage, route…) and flat drafting views in screen units
// (rect, circle, ring, arc, sector, cyl, arrow, dim, centerline, wave…). Mix them; vary the view per sheet.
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


// ---------- flat drafting views (screen units): elevations, sections, plans, schematics, radial diagrams ----------
// a rectangle: { fill, hatch: [colour, angle, gap], line, w, dash }
function rect(x, y, w, h, s = {}) {
  const p = poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])
  if (s.fill) fill(p, s.fill); if (s.hatch) hatch(p, ...s.hatch)
  if (s.line !== false) stroke(p, s.line ?? C.line, s.w ?? 1.5, s.dash ?? [])
  return p
}
// a circle (or ellipse with ry), same style object as rect
function circle(cx, cy, r, s = {}, ry = r) {
  const p = new Path2D(); p.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2)
  if (s.fill) fill(p, s.fill); if (s.hatch) hatch(p, ...s.hatch)
  if (s.line !== false) stroke(p, s.line ?? C.line, s.w ?? 1.5, s.dash ?? [])
  return p
}
// an annulus between r1 and r2 (a ring, a wall, a layer seen in section)
function ring(cx, cy, r1, r2, s = {}) {
  const p = new Path2D(); p.arc(cx, cy, r2, 0, Math.PI * 2); p.arc(cx, cy, r1, Math.PI * 2, 0, true)
  if (s.fill) fill(p, s.fill); if (s.hatch) hatch(p, ...s.hatch)
  if (s.line !== false) { stroke(circlePath(cx, cy, r2), s.line ?? C.line, s.w ?? 1.5, s.dash ?? []); stroke(circlePath(cx, cy, r1), s.line ?? C.line, s.w ?? 1.5, s.dash ?? []) }
  return p
}
function circlePath(cx, cy, r) { const p = new Path2D(); p.arc(cx, cy, r, 0, Math.PI * 2); return p }
// an annular sector from angle a0 to a1 (degrees, 0 = right, clockwise): pie slices, gauges, dials
function sector(cx, cy, r1, r2, a0, a1, s = {}) {
  const A = (d) => d * Math.PI / 180, p = new Path2D()
  p.arc(cx, cy, r2, A(a0), A(a1)); p.arc(cx, cy, r1, A(a1), A(a0), true); p.closePath()
  if (s.fill) fill(p, s.fill); if (s.hatch) hatch(p, ...s.hatch)
  if (s.line !== false) stroke(p, s.line ?? C.line, s.w ?? 1.5, s.dash ?? [])
  return p
}
// an open arc (degrees), optionally with an arrowhead at its end
function arc(cx, cy, r, a0, a1, c = C.line, w = 1.5, dash = [], head = false) {
  const A = (d) => d * Math.PI / 180, p = new Path2D(); p.arc(cx, cy, r, A(a0), A(a1), a1 < a0); stroke(p, c, w, dash)
  if (head) { const e = A(a1), b = [cx + r * Math.cos(e), cy + r * Math.sin(e)], t = e + (a1 < a0 ? -Math.PI / 2 : Math.PI / 2); arrowhead(b, t, c) }
}
function arrowhead(b, t, c = C.line, n = 12) {
  fill(poly([b, [b[0] - n * Math.cos(t - 0.45), b[1] - n * Math.sin(t - 0.45)], [b[0] - n * Math.cos(t + 0.45), b[1] - n * Math.sin(t + 0.45)]]), c)
}
// a flat polyline with an arrowhead at the end
function arrow(pts, c = C.line, w = 1.5, dash = []) {
  path(pts, c, w, dash); const [a, b] = pts.slice(-2); arrowhead(b, Math.atan2(b[1] - a[1], b[0] - a[0]), c, 8 + w * 2)
}
// a dimension line between two points, ticks at both ends, label centred above (offset px)
function dim(a, b, label, off = 14, c = C.sub) {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(t) * off, Math.cos(t) * off]
  const A = [a[0] + n[0], a[1] + n[1]], B = [b[0] + n[0], b[1] + n[1]]
  seg(a, [A[0] + n[0] * 0.4, A[1] + n[1] * 0.4], c, 0.8); seg(b, [B[0] + n[0] * 0.4, B[1] + n[1] * 0.4], c, 0.8)
  seg(A, B, c, 1); arrowhead(B, t, c, 7); arrowhead(A, t + Math.PI, c, 7)
  ctx.save(); ctx.translate((A[0] + B[0]) / 2 + n[0] * 0.8, (A[1] + B[1]) / 2 + n[1] * 0.8); ctx.rotate(Math.abs(t) > Math.PI / 2 ? t + Math.PI : t)
  text(label, 0, 0, 11, c, 'center', 2); ctx.restore()
}
// a dash-dot centre line (axes of symmetry, section planes)
const centerline = (a, b, c = C.sub) => seg(a, b, c, 0.9, [18, 4, 3, 4])
// a section mark: a cut line with arrows and a letter at each end (A–A)
function sectionMark(a, b, letter = 'A', c = C.line) {
  seg(a, b, c, 1.2, [18, 4, 3, 4]); for (const p of [a, b]) { dot(p[0], p[1], 2.5, c); text(letter, p[0], p[1] - 16, 13, c, 'center', 0) }
}
// a signal / waveform along a line from a to b: amplitude amp, wavelength lam
function wave(a, b, amp = 8, lam = 30, c = C.line, w = 1.5, dash = []) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), p = new Path2D()
  for (let i = 0; i <= L; i += 2) { const y = Math.sin(i / lam * Math.PI * 2) * amp, x = a[0] + i * Math.cos(t) - y * Math.sin(t), yy = a[1] + i * Math.sin(t) + y * Math.cos(t); i ? p.lineTo(x, yy) : p.moveTo(x, yy) }
  stroke(p, c, w, dash)
}
// an isometric cylinder standing on (x, y, z): a disk, a store, a drum. s: { top, side, sideHatch, line }
function cyl(x, y, z, r, h, s = {}) {
  const [cx, cy] = P(x, y, z), [, ty] = P(x, y, z + h), rx = r * K * 1.06, ry = r * K * 0.61
  const side = new Path2D(); side.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); side.lineTo(cx - rx, ty); side.ellipse(cx, ty, rx, ry, 0, Math.PI, 0, true); side.closePath()
  fill(side, s.side ?? C.fog); if (s.sideHatch) hatch(side, s.sideHatch, 90, 6, 1); stroke(side, s.line ?? C.line, 1.6)
  const top = new Path2D(); top.ellipse(cx, ty, rx, ry, 0, 0, Math.PI * 2); fill(top, s.top ?? C.pale); stroke(top, s.line ?? C.line, 1.6)
  return { top, side }
}
// a small text tag in a box (a field name, a header, a file name inside a drawing)
function tag(s, x, y, c = C.line, bg = C.paper, size = 11) {
  ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.letterSpacing = '2px'; const w = ctx.measureText(s).width + 16; ctx.restore()
  rect(x - w / 2, y - 11, w, 22, { fill: bg, line: c, w: 1 }); text(s, x, y + 1, size, c, 'center', 2); return w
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
  sheet(p.part, p.total || SHEET.total || window.PARTS.length, p.title, p.note)
  p.draw()
  return ctx.canvas.toDataURL('image/png').split(',')[1]
}
window.partSlugs = () => window.PARTS.map((p) => p.slug)
