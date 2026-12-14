/**
 * A realistic raven with a tech skin, in software 3D on a 2D canvas.
 * Anatomy: jointed wing with individual secondaries and fingered primaries, wedge tail with coverts,
 * deep-chested body, heavy hooked beak. Tech: emissive traces on the outer primaries, a glowing seam
 * along the back, an occasional scan band that reveals the wireframe, and an emissive eye.
 *
 * World: x right, y down (screen px at z = 0), z into the screen, camera at z = -FOCAL.
 * Model: x forward, y up, z span.
 */
export const FOCAL = 900
export type V3 = { x: number; y: number; z: number }
export type Flyer = {
  p: V3; v: V3; size: number
  phase: number; glide: number; fold: number
  bank: number; roll: number; head: number; tailSpread: number
  color: string                  // emissive colour (#rrggbb)
  scan: number                   // −1 none, else 0…1 position of the scan band
  alpha: number
  up?: V3                        // carried up vector (for loops); world up if absent
  ground?: number                // perched: world y of the surface under the feet (legs drawn down to it)
  perch?: number                 // 0 in the air … 1 standing (legs out)
  caw?: number                   // 0 … 1 beak open
  hackle?: number                // 0 … 1 throat feathers raised
  stare?: number                 // 0 … 1 eye intensity boost
  blink?: number                 // 0 open … 1 shut, the eye nearer the camera
  droop?: number
  stretch?: number
  foot?: number
  blink2?: number                // the far eye (a wink is one without the other)
  sit?: number                   // 0 … 1 perched posture: wings packed short over the back, tail angled down
  onLight?: boolean              // a light page: light can't be added to it, so glows are painted instead
}

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const norm = (v: V3): V3 => { const l = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / l, y: v.y / l, z: v.z / l } }
const cross = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x })
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z
export const scaleAt = (z: number) => FOCAL / Math.max(40, FOCAL + z)
export const unproject = (X: number, Y: number, z: number, cx: number, cy: number): V3 => { const k = scaleAt(z); return { x: cx + (X - cx) / k, y: cy + (Y - cy) / k, z } }

function basis(b: Flyer) {
  let f = norm(b.v)
  let r = cross(f, b.up ?? { x: 0, y: -1, z: 0 })
  if (Math.hypot(r.x, r.y, r.z) < 1e-3) r = { x: 0, y: 0, z: -1 }
  r = norm(r)
  let u = cross(r, f)
  const ro = b.bank + b.roll
  if (ro) {
    const c = Math.cos(ro), s = Math.sin(ro)
    const r2 = { x: r.x * c + u.x * s, y: r.y * c + u.y * s, z: r.z * c + u.z * s }
    u = { x: u.x * c - r.x * s, y: u.y * c - r.y * s, z: u.z * c - r.z * s }
    r = r2
  }
  void f
  f = norm(f)
  return { f, u, r }
}

const LIGHT_X = 0.45, LIGHT_Y = -0.75, LIGHT_Z = -0.5
const LIGHT = norm({ x: LIGHT_X, y: LIGHT_Y, z: LIGHT_Z })
const PRIM_LEN = [0.4, 0.44, 0.48, 0.52, 0.55, 0.56, 0.54, 0.47]

/**
 * The raven's build, from field guides and specimen measurements (Common Raven, Corvus corax: ~63 cm
 * long, tail ~24 cm and wedge-shaped, exposed culmen ~67 mm, bill ~26 mm deep at the nostril; a massive,
 * thick-necked bird with a straight back and a deep chest). Cross-sections along the body, in units of
 * the bird's size: [x, centre height, half height, half width].
 */
const BODY: [number, number, number, number][] = [
  [-0.37, 0.025, 0.035, 0.045], [-0.3, 0.012, 0.07, 0.085], [-0.2, 0.0, 0.11, 0.12], [-0.08, -0.008, 0.145, 0.145],
  [0.03, -0.004, 0.162, 0.152], [0.12, 0.012, 0.152, 0.14], [0.19, 0.04, 0.122, 0.112], [0.25, 0.066, 0.096, 0.088], [0.3, 0.082, 0.088, 0.08],
]
/** the head, in the head's own frame: blocky, a flat crown, the forehead running straight into the bill */
const HEAD: [number, number, number, number][] = [
  [0.25, 0.1, 0.092, 0.084], [0.29, 0.108, 0.094, 0.084], [0.34, 0.112, 0.09, 0.079], [0.38, 0.11, 0.08, 0.071], [0.415, 0.106, 0.062, 0.057], [0.44, 0.102, 0.05, 0.045],
]
const section = (T: typeof BODY, x: number) => {
  if (x <= T[0][0]) return T[0]
  for (let i = 1; i < T.length; i++) if (x <= T[i][0]) {
    const a = T[i - 1], b = T[i], t = smooth(0, 1, (x - a[0]) / (b[0] - a[0]))
    return [x, lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)] as [number, number, number, number]
  }
  return T[T.length - 1]
}
export const bodyHalfWidth = (x: number) => section(BODY, x)[3]
/** convex hull (monotone chain) of [x, y, x, y, …] */
function hull(p: number[]) {
  const n = p.length / 2, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => p[2 * a] - p[2 * b] || p[2 * a + 1] - p[2 * b + 1])
  const cr = (o: number, a: number, b: number) => (p[2 * a] - p[2 * o]) * (p[2 * b + 1] - p[2 * o + 1]) - (p[2 * a + 1] - p[2 * o + 1]) * (p[2 * b] - p[2 * o])
  const lo: number[] = [], up: number[] = []
  for (const i of idx) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], i) <= 0) lo.pop(); lo.push(i) }
  for (let k = idx.length - 1; k >= 0; k--) { const i = idx[k]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], i) <= 0) up.pop(); up.push(i) }
  const h = lo.slice(0, -1).concat(up.slice(0, -1)), out: number[] = []
  for (const i of h) out.push(p[2 * i], p[2 * i + 1])
  return out
}

type Shape =
  | { pts: number[]; shade: number; spec?: number; hue?: number; stroke: boolean }
  | { c: [number, number, number]; shade: number }
  | { glow: number[]; w: number }
  | { ln: number[]; a: number }            // a feather's shaft or a contour line, drawn in depth order
  | { mass: number[][]; hl: [number, number, number] }   // a smooth volume (body, head): one silhouette, lit as a whole
// the half vector between the light and the eye: where plumage throws its sheen
const HALF = norm({ x: LIGHT_X, y: LIGHT_Y, z: LIGHT_Z - 1 })

export function drawRaven3d(ctx: CanvasRenderingContext2D, b: Flyer, cx: number, cy: number, rim: string) {
  const out = { tips: [] as [number, number][], sx: 0, sy: 0, k: scaleAt(b.p.z), visible: false }
  const k0 = out.k
  out.sx = cx + (b.p.x - cx) * k0; out.sy = cy + (b.p.y - cy) * k0
  if (FOCAL + b.p.z < 80 || b.alpha < 0.01) return out
  const { f, u, r } = basis(b)
  const S = b.size
  const world = (mx: number, my: number, mz: number): V3 => ({
    x: b.p.x + S * (mx * f.x + my * u.x + mz * r.x),
    y: b.p.y + S * (mx * f.y + my * u.y + mz * r.y),
    z: b.p.z + S * (mx * f.z + my * u.z + mz * r.z),
  })
  const scr = (w: V3): [number, number] => { const k = FOCAL / Math.max(30, FOCAL + w.z); return [cx + (w.x - cx) * k, cy + (w.y - cy) * k] }
  const rad = (w: V3, m: number) => m * S * FOCAL / Math.max(30, FOCAL + w.z)
  const shapes: Shape[] = []
  const glowLines = { push: (l: number[], w = 1) => { if (w > 0.02) shapes.push({ glow: l, w }) } }
  const ink = (a: V3, c: V3, alpha: number) => { const A = scr(a), C = scr(c); shapes.push({ ln: [A[0], A[1], C[0], C[1]], a: alpha }) }
  const sit = b.sit ?? 0
  const poly = (ws: V3[], stroke = true, tone = 1) => {
    const a = ws[0], bb = ws[1], c = ws[2]
    let n = norm(cross({ x: bb.x - a.x, y: bb.y - a.y, z: bb.z - a.z }, { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z }))
    if (n.z > 0) n = { x: -n.x, y: -n.y, z: -n.z }     // the face we see
    const pts: number[] = []
    for (const w of ws) { const [x, y] = scr(w); pts.push(x, y) }
    shapes.push({ pts, shade: Math.abs(dot(n, LIGHT)) * tone, spec: Math.pow(Math.max(0, dot(n, HALF)), 22) * tone, hue: n.x * 0.5 + 0.5, stroke })
    return pts
  }

  // ---------- wing pose ----------
  // A corvid wingbeat: a long, powerful downstroke (58 % of the cycle) with the hand lagging and then
  // whipping through at the bottom; a quick upstroke with the wrist folded, primaries closed and swept,
  // the hand trailing low and flicking up at the top. Gliding: wings flat, hand a touch low, fingers splayed.
  const g = b.glide, fold = b.fold, ph = b.phase
  const tc = (((ph / (Math.PI * 2)) % 1) + 1) % 1, DS = 0.58
  const ez = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1))
  let A: number, Hn: number, kfl: number, spr: number, bob: number
  if (tc < DS) {
    const s = tc / DS
    A = lerp(0.72, -0.5, ez(s)); Hn = lerp(0.9, -0.8, ez((s - 0.12) / 0.88)); kfl = 0.04; spr = 0.95; bob = Math.sin(Math.PI * s)
  } else {
    const s = (tc - DS) / (1 - DS)
    A = lerp(-0.5, 0.72, ez(s)); Hn = lerp(-0.8, 0.9, ez((s - 0.3) / 0.7)); kfl = 0.04 + 0.52 * Math.sin(Math.PI * s); spr = lerp(0.95, 0.2, Math.sin(Math.PI * s)); bob = -0.6 * Math.sin(Math.PI * s)
  }
  const base = lerp(lerp(A, 0.08, g), -0.06, fold)
  const flex = lerp(lerp(Hn - A, -0.1, g), 0, fold)
  const elev = (uu: number) => base + flex * smooth(0.28, 0.8, uu)
  const spread = lerp(lerp(spr, 0.9, g), 0, fold)

  // the folded wing of a sitting raven: it lies along the flank, coverts in front, the long primaries
  // crossing over the back to stop short of the tail's tip
  const foldedWing = (side: 1 | -1) => {
    const Z = (x: number, y: number) => world(x, y, side * ((x > -0.37 ? bodyHalfWidth(x) : 0.045) + 0.012))
    const top: [number, number][] = [[0.17, 0.125], [0.06, 0.148], [-0.1, 0.14], [-0.28, 0.1], [-0.45, 0.062], [-0.6, 0.03]]
    const bot: [number, number][] = [[-0.565, 0.006], [-0.4, -0.004], [-0.22, -0.018], [-0.05, -0.04], [0.08, -0.03], [0.16, 0.045]]
    poly([...top, ...bot].map(([x, y]) => Z(x, y)), false, 0.85)
    poly(([[0.17, 0.125], [0.06, 0.148], [-0.1, 0.14], [-0.17, 0.07], [-0.06, -0.005], [0.08, -0.02], [0.16, 0.045]] as [number, number][]).map(([x, y]) => Z(x, y)), false, 0.7)
    for (let k = 0; k < 6; k++) ink(Z(-0.17 - k * 0.055, 0.06 - k * 0.011), Z(-0.6 + k * 0.025, 0.028 - k * 0.003), 0.08 + 0.03 * (k % 2))   // primaries, stacked
    for (let k = 0; k < 5; k++) ink(Z(-0.06 - k * 0.04, -0.03 + k * 0.004), Z(-0.12 - k * 0.04, 0.03 + k * 0.004), 0.07)                  // secondaries' tips
    ink(Z(0.12, 0.0), Z(-0.17, 0.07), 0.12)                                                                                               // edge of the coverts
    glowLines.push([...scr(Z(-0.22, -0.018)), ...scr(Z(-0.4, -0.004)), ...scr(Z(-0.565, 0.006))], 0.35)
    const t = scr(Z(-0.6, 0.03)); out.tips.push([t[0], t[1]])
  }
  const wing = (side: 1 | -1) => {
    if (sit > 0.5 && fold > 0.8) { foldedWing(side); return }
    const extension = side === 1 ? (b.stretch ?? 0) : 0
    const kf = clamp(Math.max(fold, lerp(kfl, 0.1, g)) - extension * 0.88, 0, 1)
    const lift = (uu: number, ww: number) => { const a = elev(uu) - (b.droop ?? 0) * 0.42 - extension * 0.22; return world(0.07 + ww, 0.05 - fold * 0.07 + uu * Math.sin(a), side * (0.085 + fold * 0.06 + uu * Math.cos(a))) }
    const feather = (u0: number, w0: number, du: number, dw: number, L: number, w1: number, w2: number, glow: boolean, shaft = true, tone = 1) => {
      const pu = -dw, pw = du
      const pts = poly([
        lift(u0 + pu * w1 / 2, w0 + pw * w1 / 2),
        lift(u0 + du * L * 0.78 + pu * w2 / 2, w0 + dw * L * 0.78 + pw * w2 / 2),
        lift(u0 + du * L, w0 + dw * L),
        lift(u0 + du * L * 0.78 - pu * w2 / 2, w0 + dw * L * 0.78 - pw * w2 / 2),
        lift(u0 - pu * w1 / 2, w0 - pw * w1 / 2),
      ], true, tone)
      const sh = (shapes[shapes.length - 1] as { shade: number }).shade
      if (shaft) ink(lift(u0, w0), lift(u0 + du * L * 0.9, w0 + dw * L * 0.9), 0.06 + 0.26 * sh)
      if (glow) glowLines.push([pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]], 1 - fold * 0.8)
      return pts
    }
    const Eu = lerp(0.3, 0.05, kf), Ew = lerp(-0.02, -0.1, kf)
    const Wu = lerp(0.6, 0.09, kf), Ww = lerp(0.06, -0.16, kf)
    const Hu = Wu + lerp(0.12, 0.015, kf), Hw = Ww - lerp(0.02, 0.12, kf)
    for (let i = 0; i < 9; i++) {
      const t = i / 8
      const ru = t < 0.5 ? lerp(0.02, Eu, t * 2) : lerp(Eu, Wu, (t - 0.5) * 2)
      const rw = (t < 0.5 ? lerp(0, Ew, t * 2) : lerp(Ew, Ww - 0.04, (t - 0.5) * 2)) - 0.02
      const th = lerp(lerp(0.05, 0.42, t), 0.02, kf)
      feather(ru, rw, Math.sin(th), -Math.cos(th), lerp(0.3, 0.27, t) * lerp(1, 0.95, fold) * lerp(1, 0.85, sit), 0.115, 0.1, false)
    }
    let tip: number[] = []
    for (let i = 0; i < PRIM_LEN.length; i++) {
      const t = i / (PRIM_LEN.length - 1)
      const ru = lerp(Wu, Hu, t), rw = lerp(Ww - 0.02, Hw, t)
      let th = lerp(lerp(1.3, 0.75, t), lerp(1.25, 0.12, t), spread)
      th = lerp(th, lerp(1.62, 1.5, t), fold)
      const finger = t > 0.35
      const pts = feather(ru, rw, Math.cos(th), -Math.sin(th), PRIM_LEN[i] * lerp(1, 0.82, fold) * lerp(1, 0.74, sit), lerp(0.09, 0.12, fold), lerp(finger ? lerp(0.06, 0.036, t) : 0.085, 0.11, fold), t > 0.5)
      if (i === PRIM_LEN.length - 2) tip = [pts[4], pts[5]]
    }
    // coverts, in overlapping rows like roof tiles: greater coverts over the secondaries' bases, the
    // primary coverts over the hand, a median row, then the small marginal coverts along the leading edge
    for (let i = 0; i < 9; i++) {
      const t = i / 8
      const ru = t < 0.5 ? lerp(0.02, Eu, t * 2) : lerp(Eu, Wu, (t - 0.5) * 2)
      const rw = (t < 0.5 ? lerp(0, Ew, t * 2) : lerp(Ew, Ww - 0.04, (t - 0.5) * 2)) + 0.01
      const th = lerp(lerp(0.05, 0.42, t), 0.02, kf)
      feather(ru, rw, Math.sin(th), -Math.cos(th), 0.135, 0.11, 0.1, false, true, 0.8)
    }
    for (let i = 0; i < 6; i++) {
      const t = i / 5, ru = lerp(Wu - 0.02, lerp(Wu, Hu, 0.8), t), rw = lerp(Ww + 0.02, Hw + 0.01, t)
      const th = lerp(lerp(lerp(1.3, 0.75, t), lerp(1.25, 0.2, t), spread), lerp(1.62, 1.5, t), fold)
      feather(ru, rw, Math.cos(th), -Math.sin(th), 0.13, 0.09, 0.075, false, true, 0.8)
    }
    for (let i = 0; i < 8; i++) {
      const t = i / 7
      const ru = lerp(0.03, Wu - 0.02, t), rw = lerp(0.035, lerp(Ew, Ww, t) + 0.035, t)
      feather(ru, rw, lerp(0.15, 0.5, t) * (1 - kf * 0.8), -1, 0.08, 0.09, 0.08, false, false, 0.65)
    }
    poly([lift(0, 0.08), lift(Eu, Ew + 0.07), lift(Wu, Ww + 0.02), lift(Hu, Hw - 0.01), lift(Wu - 0.02, Ww - 0.02), lift(Eu, Ew + 0.01), lift(0, 0.01)], false)
    // leading-edge trace (arm → wrist → hand)
    const le = [lift(0, 0.08), lift(Eu, Ew + 0.07), lift(Wu, Ww + 0.02), lift(Hu, Hw - 0.01)].flatMap((w) => scr(w))
    glowLines.push(le, 1 - fold * 0.75)
    out.tips.push([tip[0], tip[1]])
  }

  const nearSide: 1 | -1 = r.z < 0 ? 1 : -1
  const farSide = (nearSide * -1) as 1 | -1

  // tail + coverts
  // the raven's wedge tail: twelve feathers, the middle pair longest; it angles down when the bird sits
  const tdn = sit * 0.32, tc0 = Math.cos(tdn), ts0 = Math.sin(tdn)
  const TT = (x: number, y: number, z: number) => { const dx = x + 0.3, dy = y - 0.01; return world(-0.3 + dx * tc0 - dy * ts0, 0.01 + dx * ts0 + dy * tc0, z) }
  for (let i = 0; i < 12; i++) {
    const n = (i / 11) * 2 - 1, beta = n * b.tailSpread
    const L = (0.48 - 0.16 * Math.pow(Math.abs(n), 1.15)) * lerp(1, 0.94, sit)
    const dx = -Math.cos(beta), dz = Math.sin(beta), px = Math.sin(beta), pz = Math.cos(beta)
    const ox = -0.3, w1 = 0.06, w2 = 0.075, dy = 0.06
    poly([
      TT(ox + px * w1 / 2, 0.01, pz * w1 / 2),
      TT(ox + dx * L * 0.85 + px * w2 / 2, 0.01 + dy * L * 0.85, dz * L * 0.85 + pz * w2 / 2),
      TT(ox + dx * L, 0.01 + dy * L, dz * L),
      TT(ox + dx * L * 0.85 - px * w2 / 2, 0.01 + dy * L * 0.85, dz * L * 0.85 - pz * w2 / 2),
      TT(ox - px * w1 / 2, 0.01, -pz * w1 / 2),
    ])
    const sh = (shapes[shapes.length - 1] as { shade: number }).shade
    ink(TT(ox, 0.01, 0), TT(ox + dx * L * 0.9, 0.01 + dy * L * 0.9, dz * L * 0.9), 0.06 + 0.24 * sh)
  }
  poly([TT(-0.25, 0.05, 0), TT(-0.52, 0.04, 0), TT(-0.58, 0.022, 0), TT(-0.52, -0.004, 0), TT(-0.25, -0.06, 0)], false, 0.8)

  wing(farSide)

  // legs: from the hips straight down to the perch, toes gripping its edge
  const pe = b.perch ?? 0
  if (pe > 0.02) {
    const fh = norm({ x: f.x, y: 0, z: f.z })
    for (const sd of [1, -1]) {
      const hip = world(0.0, -0.12, sd * 0.05)
      const gy = b.ground ?? hip.y + S * 0.26
      const len = Math.max(0, gy - hip.y) * pe
      const foot = { x: hip.x + fh.x * S * 0.03, y: hip.y + len, z: hip.z + fh.z * S * 0.03 }
      if (sd === 1 && b.foot) {
        foot.x += fh.x * S * b.foot * 0.31
        foot.y -= S * Math.abs(b.foot) * (b.foot > 0 ? 0.42 : 0.12)
      }
      const knee = { x: lerp(hip.x, foot.x, 0.5) - fh.x * S * 0.03, y: lerp(hip.y, foot.y, 0.45), z: lerp(hip.z, foot.z, 0.5) - fh.z * S * 0.03 }
      const seg = (a: V3, c: V3, w0: number, w1: number) => {
        const A = scr(a), C = scr(c), dx = C[0] - A[0], dy = C[1] - A[1], l = Math.hypot(dx, dy) || 1
        const nx = -dy / l, ny = dx / l, ra = rad(a, w0), rc = rad(c, w1)
        shapes.push({ pts: [A[0] + nx * ra, A[1] + ny * ra, C[0] + nx * rc, C[1] + ny * rc, C[0] - nx * rc, C[1] - ny * rc, A[0] - nx * ra, A[1] - ny * ra], shade: 0.25, stroke: false })
      }
      seg(hip, knee, 0.03, 0.016); seg(knee, foot, 0.016, 0.012)
      if (pe > 0.6) for (const [tx, tz] of [[0.11, 0.025], [0.12, 0], [0.11, -0.025], [-0.07, 0]]) {
        const toe = { x: foot.x + S * (fh.x * tx - fh.z * tz), y: foot.y + S * 0.008, z: foot.z + S * (fh.z * tx + fh.x * tz) }
        seg(foot, toe, 0.01, 0.006)
      }
    }
  }

  // ---------- body: one smooth volume ----------
  const ps = bob * (1 - g) * (1 - fold) * 0.022
  // in flight the neck stretches and the head goes forward; sitting, the head comes up onto the shoulders
  const nx = lerp(0.045, 0, sit), ny = lerp(-0.025, 0.01, sit)
  const ring = (F: (x: number, y: number, z: number) => V3, x: number, cy: number, hh: number, hw: number, sq: number) => {
    const pts: number[] = []
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a)
      const [X, Y] = scr(F(x, cy + hh * Math.sign(sn) * Math.pow(Math.abs(sn), sq), hw * Math.sign(c) * Math.pow(Math.abs(c), sq)))
      pts.push(X, Y)
    }
    return pts
  }
  const volume = (F: (x: number, y: number, z: number) => V3, T: typeof BODY, steps: number, sq: number, hlAt: V3, hlR: number) => {
    const rings: number[][] = []
    for (let k = 0; k <= steps; k++) { const [x, cy, hh, hw] = section(T, lerp(T[0][0], T[T.length - 1][0], k / steps)); rings.push(ring(F, x, cy, hh, hw, sq)) }
    const mass: number[][] = []
    for (let k = 1; k < rings.length; k++) mass.push(hull(rings[k - 1].concat(rings[k])))
    const [hx, hy2] = scr(hlAt)
    shapes.push({ mass, hl: [hx, hy2, rad(hlAt, hlR)] })
  }
  const B = (x: number, y: number, z: number) => world(x + (x > 0.15 ? nx * smooth(0.15, 0.3, x) : 0), y + ps + (x > 0.15 ? ny * smooth(0.15, 0.3, x) : 0), z)
  volume(B, BODY, 22, 0.85, world(0.06 + LIGHT_X * 0.1, 0.1, -0.08), 0.32)

  // ---------- head ----------
  const hy = b.head
  const Hd = (mx: number, my: number, mz: number) => { const dx = mx - 0.25; return world(0.25 + nx + dx * Math.cos(hy) - mz * Math.sin(hy), my + ps + ny, dx * Math.sin(hy) + mz * Math.cos(hy)) }
  const caw = b.caw ?? 0, hk = Math.max(b.hackle ?? 0, caw * 0.8)
  // the shaggy throat: long pointed hackles hanging from the chin back down the neck; raised, they
  // bristle into the raven's beard
  for (let i = 0; i < 14; i++) {
    const x = 0.42 - i * 0.014, j = ((i * 7) % 5) / 5, zz = ((i % 3) - 1) * 0.026
    const y0 = 0.03 - i * 0.003, L = 0.045 + j * 0.025 + hk * 0.045, dn = 0.3 + j * 0.25 + hk * 0.5
    poly([Hd(x + 0.012, y0 + 0.012, zz - 0.012), Hd(x - L * Math.cos(dn), y0 - L * Math.sin(dn), zz), Hd(x + 0.012, y0 + 0.012, zz + 0.012)], false, 0.55)
  }
  volume(Hd, HEAD, 8, 0.7, Hd(0.33, 0.17, -0.05), 0.11)
  // "ear tufts": the feathers at the back of the crown, raised into horns when it threatens or calls
  if (hk > 0.2) for (const side of [-1, 1]) {
    const rise = (hk - 0.2) * 0.07
    poly([Hd(0.34, 0.2, side * 0.045), Hd(0.25, 0.2 + rise, side * 0.06), Hd(0.29, 0.18, side * 0.065)], false, 0.5)
  }

  // ---------- the bill ----------
  // Upper mandible: deep at the base, the culmen arched the whole way down to a slight hook over the
  // lower mandible. The gape line runs back under the eye. Calling, the lower mandible drops open on a
  // dark mouth and the upper lifts a little; both hinge at the corner of the gape.
  const open = caw * 0.55, lift = caw * 0.08
  const hinge = (x: number, y: number, a: number): [number, number] => { const dx = x - 0.425, dy = y - 0.08; return [0.425 + dx * Math.cos(a) - dy * Math.sin(a), 0.08 + dx * Math.sin(a) + dy * Math.cos(a)] }
  const UP = (x: number, y: number, z: number) => { const [X, Y] = hinge(x, y, lift); return Hd(X, Y, z) }
  const LO = (x: number, y: number, z: number) => { const [X, Y] = hinge(x, y, -open); return Hd(X, Y, z) }
  const CUL: [number, number][] = [[0.425, 0.152], [0.47, 0.148], [0.52, 0.135], [0.56, 0.113], [0.588, 0.086], [0.606, 0.058]]
  const GAPE: [number, number, number][] = [[0.425, 0.08, 0.042], [0.47, 0.077, 0.034], [0.52, 0.072, 0.024], [0.56, 0.065, 0.014], [0.59, 0.057, 0.006]]
  const GONYS: [number, number][] = [[0.425, 0.038], [0.48, 0.041], [0.54, 0.047], [0.584, 0.053]]
  const nearZ = (r.z < 0 ? 1 : -1) * Math.cos(hy) >= 0 ? 1 : -1
  // lower mandible, then the mouth inside, then the upper mandible over both
  for (const sd of [-nearZ, nearZ]) poly([...GAPE.map(([x, y, z]) => LO(x, y, sd * z)), LO(0.594, 0.052, 0), ...[...GONYS].reverse().map(([x, y]) => LO(x, y, sd * 0.012))], true, 0.75)
  if (caw > 0.08) {
    const mouth = [...GAPE.map(([x, y]) => UP(x, y, 0)), UP(0.598, 0.046, 0), LO(0.594, 0.052, 0), ...[...GAPE].reverse().map(([x, y]) => LO(x, y, 0))]
    const pts: number[] = []; for (const w of mouth) pts.push(...scr(w))
    shapes.push({ pts, shade: 0.02, stroke: false })
    const t0 = scr(Hd(0.44, 0.076 - open * 0.04, 0)), t1 = scr(Hd(0.53, 0.07 - open * 0.08, 0))
    shapes.push({ glow: [t0[0], t0[1], t1[0], t1[1]], w: 0.9 * caw })                       // the tongue, lit from inside
  }
  for (const sd of [-nearZ, nearZ]) poly([...CUL.map(([x, y]) => UP(x, y, 0)), UP(0.598, 0.044, 0), ...[...GAPE].reverse().map(([x, y, z]) => UP(x, y, sd * z))], true)
  ink(UP(0.425, 0.152, 0), UP(0.588, 0.086, 0), 0.32)                                        // the culmen ridge
  ink(UP(0.47, 0.077, nearZ * 0.034), UP(0.59, 0.057, nearZ * 0.006), 0.2)                   // the cutting edge
  // nasal bristles: stiff feathers lying forward over the base half of the bill
  for (const side of [-nearZ, nearZ]) {
    poly([Hd(0.4, 0.158, side * 0.02), Hd(0.5, 0.14, side * 0.012), Hd(0.49, 0.112, side * 0.03), Hd(0.415, 0.098, side * 0.05)], false, 0.6)
    for (let i = 0; i < 4; i++) ink(Hd(0.41, 0.15 - i * 0.013, side * (0.025 + i * 0.006)), Hd(0.495, 0.138 - i * 0.008, side * (0.014 + i * 0.004)), 0.18)
  }
  const e1 = Hd(0.375, 0.128, 0.068), e2 = Hd(0.375, 0.128, -0.068)
  const eyeW = e1.z < e2.z ? e1 : e2, eyeF = e1.z < e2.z ? e2 : e1
  const eyeP = scr(eyeW), eyeR = Math.max(1.1, rad(eyeW, 0.026))
  const hA = scr(Hd(0.3, 0.128, 0)), hB = scr(Hd(0.46, 0.128, 0)), eyeAng = Math.atan2(hB[1] - hA[1], hB[0] - hA[0])
  // the far eye shows too once the head turns toward you
  const farVis = clamp(1 - (eyeF.z - eyeW.z) / (S * 0.05), 0, 1), eyeQ = scr(eyeF)
  // breast and flank: rows of contour feathers lying on the body, each overlapping the one behind it
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
    const j = ((i * 5 + row * 3) % 7) / 7
    const x = 0.19 - i * 0.09 - (row % 2) * 0.045 + j * 0.02, y = -0.02 - row * 0.045 - j * 0.012
    // on the surface: the body's width at that height
    const surf = (px: number, py: number) => { const [, cy, hh, hw] = section(BODY, px); return nearSide * hw * Math.sqrt(Math.max(0, 1 - ((py - cy) / hh) ** 2)) * 0.98 }
    const L = 0.08 + j * 0.035
    const q = [[x, y], [x - L * 0.7, y + 0.018], [x - L, y - 0.008], [x - L * 0.6, y - 0.032]].map(([px, py]) => B(px, py, surf(px, py)))
    // body feathers lie smooth: only their edges show, as faint overlapping scallops
    ink(q[1], q[2], 0.07); ink(q[2], q[3], 0.05)
  }
  // dorsal seam
  const seam = [Hd(0.33, 0.2, 0), B(0.2, 0.165, 0), B(0.02, 0.158, 0), B(-0.18, 0.112, 0), TT(-0.34, 0.06, 0), TT(lerp(-0.66, -0.46, sit), 0.05, 0)].flatMap((w) => scr(w))
  glowLines.push(seam, 0.55 * (1 - sit * 0.5))

  wing(nearSide)
  out.visible = true

  // ---------- render ----------
  const ADD: GlobalCompositeOperation = b.onLight ? 'source-over' : 'lighter'
  const off = clamp(k0 * S / 60, 0.4, 2)
  const path = (sh: Shape) => {
    ctx.beginPath()
    if ('c' in sh) ctx.arc(sh.c[0], sh.c[1], Math.max(0.3, sh.c[2]), 0, Math.PI * 2)
    else if ('pts' in sh) { const p = sh.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath() }
    else if ('mass' in sh) for (const p of sh.mass) { ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath() }
  }
  ctx.save()
  ctx.globalAlpha = b.alpha
  ctx.translate(off, -off); ctx.fillStyle = rim
  for (const sh of shapes) { if ('glow' in sh || 'ln' in sh) continue; path(sh); ctx.fill() }
  ctx.translate(-off, off)
  const thin = clamp(k0 * S / 140, 0.3, 1), glowW = clamp(k0 * S / 90, 0.5, 1.4)
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  // one pass in depth order so the body hides the far wing's traces
  for (const sh of shapes) {
    if ('glow' in sh) {
      const l = sh.glow
      ctx.globalCompositeOperation = ADD; ctx.globalAlpha = b.alpha * 0.55 * sh.w
      ctx.strokeStyle = b.color; ctx.lineWidth = glowW
      ctx.beginPath(); ctx.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) ctx.lineTo(l[i], l[i + 1]); ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = b.alpha
      continue
    }
    if ('mass' in sh) {
      // one silhouette, filled raven-black, then lit as a whole: a soft sheen where the light falls,
      // blue-violet at its heart
      path(sh); ctx.fillStyle = '#0a0b10'; ctx.fill()
      ctx.save(); ctx.clip()
      const [hx, hy, hr] = sh.hl
      const g1 = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr)
      g1.addColorStop(0, 'rgba(150,140,215,0.30)'); g1.addColorStop(0.35, 'rgba(90,100,160,0.14)'); g1.addColorStop(1, 'rgba(40,50,80,0)')
      ctx.fillStyle = g1; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2)
      ctx.restore()
      continue
    }
    if ('ln' in sh) {
      const l = sh.ln
      ctx.strokeStyle = `rgba(190,200,240,${sh.a})`; ctx.lineWidth = thin * 0.7
      ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke()
      continue
    }
    path(sh)
    const s = Math.pow(sh.shade, 1.7) * 0.8
    if ('pts' in sh && sh.spec !== undefined && sh.hue !== undefined) {
      // raven black: blue-violet where the light glances, green-blue where it turns away
      const q = sh.spec * 0.32, h = sh.hue
      ctx.fillStyle = `rgb(${(7 + 38 * s + q * lerp(70, 120, h)) | 0},${(8 + 42 * s + q * lerp(130, 80, h)) | 0},${(13 + 55 * s + q * lerp(170, 210, h)) | 0})`
    } else ctx.fillStyle = `rgb(${(7 + 38 * s) | 0},${(8 + 42 * s) | 0},${(13 + 55 * s) | 0})`
    ctx.fill()
    if ('pts' in sh && sh.stroke) { ctx.lineWidth = thin; ctx.strokeStyle = `rgba(160,175,220,${0.075 + 0.22 * sh.shade})`; ctx.stroke() }
  }
  ctx.globalCompositeOperation = ADD; ctx.globalAlpha = b.alpha
  // scan band: wireframe revealed as it passes
  if (b.scan >= 0) {
    let minY = 1e9, maxY = -1e9
    for (const sh of shapes) if ('pts' in sh) for (let i = 1; i < sh.pts.length; i += 2) { minY = Math.min(minY, sh.pts[i]); maxY = Math.max(maxY, sh.pts[i]) }
    const by = lerp(minY - 4, maxY + 4, b.scan), bh = Math.max(3, (maxY - minY) * 0.12)
    ctx.save(); ctx.beginPath(); ctx.rect(0, by - bh, 1e5, bh * 2); ctx.clip()
    ctx.strokeStyle = b.color; ctx.globalAlpha = b.alpha * 0.7; ctx.lineWidth = 0.6
    for (const sh of shapes) { if (!('pts' in sh)) continue; path(sh); ctx.stroke() }
    ctx.restore()
  }
  // eyes: big, lit from inside, a black slit for a pupil; the lids close over them (blink, or wink)
  const st = 1 + (b.stare ?? 0) * 0.7 + caw * 0.4
  const eye = (P: [number, number], a: number, shut: number) => {
    if (a < 0.02) return
    const open = 1 - clamp(shut, 0, 1), R = eyeR
    ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(eyeAng); if (Math.cos(eyeAng) < 0) ctx.scale(1, -1)
    // glow (dims as the lid closes)
    ctx.globalCompositeOperation = ADD; ctx.globalAlpha = b.alpha * a * (0.25 + 0.75 * open) * (b.onLight ? 0.55 : 1)
    const G = R * 3.4 * st, gr = ctx.createRadialGradient(0, 0, 0, 0, 0, G)
    gr.addColorStop(0, b.color + 'dd'); gr.addColorStop(0.18, b.color + '55'); gr.addColorStop(1, b.color + '00')
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, G, 0, Math.PI * 2); ctx.fill()
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = b.alpha * a
    // socket
    ctx.fillStyle = '#040406'; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.55, R * 1.2, 0, 0, Math.PI * 2); ctx.fill()
    if (open > 0.06) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R * 1.3, R * 1.05 * open, 0, 0, Math.PI * 2); ctx.clip()
      // iris: hot rim, brighter core
      const ig = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.3)
      ig.addColorStop(0, '#fff2ea'); ig.addColorStop(0.35, b.color); ig.addColorStop(1, b.color + '99')
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, Math.PI * 2); ctx.fill()
      // slit pupil, widening when it stares
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(R * 0.1, 0, R * (0.22 + 0.2 * (b.stare ?? 0)), R * 1.1, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(-R * 0.45, -R * 0.4, Math.max(0.35, R * 0.22), 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    } else {
      // shut: a lit seam
      ctx.strokeStyle = b.color; ctx.lineWidth = Math.max(0.5, R * 0.3); ctx.beginPath(); ctx.moveTo(-R * 1.2, 0); ctx.quadraticCurveTo(0, R * 0.35, R * 1.2, 0); ctx.stroke()
    }
    // the brow: a heavy ridge over the eye, sloping down toward the bill; it is what makes the stare
    const frown = 0.25 + (b.stare ?? 0) * 0.35 + (b.hackle ?? 0) * 0.2
    ctx.fillStyle = '#090b10'; ctx.beginPath()
    ctx.moveTo(-R * 1.7, -R * 1.45); ctx.quadraticCurveTo(0, -R * 1.75, R * 1.9, -R * 1.2); ctx.lineTo(R * 1.75, -R * (0.55 - frown)); ctx.lineTo(-R * 1.5, -R * (1.15 - frown * 0.3)); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = b.color; ctx.globalAlpha = b.alpha * a * 0.45; ctx.lineWidth = Math.max(0.4, R * 0.16)
    ctx.beginPath(); ctx.moveTo(-R * 1.5, -R * (1.15 - frown * 0.3)); ctx.lineTo(R * 1.75, -R * (0.55 - frown)); ctx.stroke()
    ctx.restore()
  }
  eye(eyeQ, farVis * 0.95, b.blink2 ?? b.blink ?? 0); eye(eyeP, 1, b.blink ?? 0)
  ctx.restore()
  return out
}
