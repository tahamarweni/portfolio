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
  blink2?: number                // the far eye (a wink is one without the other)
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

const LIGHT = norm({ x: 0.45, y: -0.75, z: -0.5 })
const PRIM_LEN = [0.4, 0.44, 0.48, 0.52, 0.55, 0.56, 0.54, 0.47]

type Shape = { pts: number[]; shade: number; stroke: boolean } | { c: [number, number, number]; shade: number } | { glow: number[]; w: number }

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
  const glowLines = { push: (l: number[], w = 1) => { shapes.push({ glow: l, w }) } }
  const poly = (ws: V3[], stroke = true) => {
    const a = ws[0], bb = ws[1], c = ws[2]
    const n = norm(cross({ x: bb.x - a.x, y: bb.y - a.y, z: bb.z - a.z }, { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z }))
    const pts: number[] = []
    for (const w of ws) { const [x, y] = scr(w); pts.push(x, y) }
    shapes.push({ pts, shade: Math.abs(dot(n, LIGHT)), stroke })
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
  const kf = clamp(Math.max(fold, lerp(kfl, 0.1, g)), 0, 1)
  const spread = lerp(lerp(spr, 0.9, g), 0, fold)

  const wing = (side: 1 | -1) => {
    const lift = (uu: number, ww: number) => { const a = elev(uu); return world(0.07 + ww, 0.05 - fold * 0.07 + uu * Math.sin(a), side * (0.085 + fold * 0.06 + uu * Math.cos(a))) }
    const feather = (u0: number, w0: number, du: number, dw: number, L: number, w1: number, w2: number, glow: boolean) => {
      const pu = -dw, pw = du
      const pts = poly([
        lift(u0 + pu * w1 / 2, w0 + pw * w1 / 2),
        lift(u0 + du * L * 0.78 + pu * w2 / 2, w0 + dw * L * 0.78 + pw * w2 / 2),
        lift(u0 + du * L, w0 + dw * L),
        lift(u0 + du * L * 0.78 - pu * w2 / 2, w0 + dw * L * 0.78 - pw * w2 / 2),
        lift(u0 - pu * w1 / 2, w0 - pw * w1 / 2),
      ])
      if (glow) glowLines.push([pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]])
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
      feather(ru, rw, Math.sin(th), -Math.cos(th), lerp(0.3, 0.27, t) * lerp(1, 0.95, fold), 0.115, 0.1, false)
    }
    let tip: number[] = []
    for (let i = 0; i < PRIM_LEN.length; i++) {
      const t = i / (PRIM_LEN.length - 1)
      const ru = lerp(Wu, Hu, t), rw = lerp(Ww - 0.02, Hw, t)
      let th = lerp(lerp(1.3, 0.75, t), lerp(1.25, 0.12, t), spread)
      th = lerp(th, lerp(1.62, 1.5, t), fold)
      const finger = t > 0.35
      const pts = feather(ru, rw, Math.cos(th), -Math.sin(th), PRIM_LEN[i] * lerp(1, 0.82, fold), lerp(0.09, 0.12, fold), lerp(finger ? lerp(0.06, 0.036, t) : 0.085, 0.11, fold), t > 0.5)
      if (i === PRIM_LEN.length - 2) tip = [pts[4], pts[5]]
    }
    poly([lift(0, 0.08), lift(Eu, Ew + 0.07), lift(Wu, Ww + 0.02), lift(Hu, Hw - 0.01), lift(Wu - 0.02, Ww - 0.12), lift(Eu, Ew - 0.14), lift(0, -0.12)], false)
    // leading-edge trace (arm → wrist → hand)
    const le = [lift(0, 0.08), lift(Eu, Ew + 0.07), lift(Wu, Ww + 0.02), lift(Hu, Hw - 0.01)].flatMap((w) => scr(w))
    glowLines.push(le)
    out.tips.push([tip[0], tip[1]])
  }

  const nearSide: 1 | -1 = r.z < 0 ? 1 : -1
  const farSide = (nearSide * -1) as 1 | -1

  // tail + coverts
  for (let i = 0; i < 9; i++) {
    const n = (i / 8) * 2 - 1, beta = n * b.tailSpread
    const L = 0.38 - 0.11 * Math.pow(Math.abs(n), 1.2)
    const dx = -Math.cos(beta), dz = Math.sin(beta), px = Math.sin(beta), pz = Math.cos(beta)
    const ox = -0.3, w1 = 0.07, w2 = 0.085, dy = 0.06
    poly([
      world(ox + px * w1 / 2, 0.01, pz * w1 / 2),
      world(ox + dx * L * 0.85 + px * w2 / 2, 0.01 + dy * L * 0.85, dz * L * 0.85 + pz * w2 / 2),
      world(ox + dx * L, 0.01 + dy * L, dz * L),
      world(ox + dx * L * 0.85 - px * w2 / 2, 0.01 + dy * L * 0.85, dz * L * 0.85 - pz * w2 / 2),
      world(ox - px * w1 / 2, 0.01, -pz * w1 / 2),
    ])
  }
  poly([world(-0.2, 0.07, 0), world(-0.6, 0.04, 0), world(-0.68, 0.02, 0), world(-0.6, -0.01, 0), world(-0.2, -0.09, 0)], false)

  wing(farSide)

  // legs: from the hips straight down to the perch, toes gripping its edge
  const pe = b.perch ?? 0
  if (pe > 0.02) {
    const fh = norm({ x: f.x, y: 0, z: f.z })
    for (const sd of [1, -1]) {
      const hip = world(-0.03, -0.09, sd * 0.045)
      const gy = b.ground ?? hip.y + S * 0.26
      const len = Math.max(0, gy - hip.y) * pe
      const foot = { x: hip.x + fh.x * S * 0.03, y: hip.y + len, z: hip.z + fh.z * S * 0.03 }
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

  // body
  const ps = bob * (1 - g) * (1 - fold) * 0.022
  for (let i = 0; i <= 12; i++) {
    const x = lerp(-0.36, 0.22, i / 12)
    const q = (x - 0.04) / (x < 0.04 ? 0.44 : 0.3)
    const w = world(x, 0.015 + x * 0.06 + ps, 0)
    const [sx, sy] = scr(w)
    shapes.push({ c: [sx, sy, rad(w, Math.max(0.055, 0.165 * Math.pow(Math.max(0, 1 - q * q), 0.55)))], shade: 0.13 })
  }
  poly([[0.12, -0.08], [0.17, -0.12], [0.19, -0.085], [0.23, -0.115], [0.245, -0.07], [0.29, -0.09], [0.3, -0.04], [0.35, 0.0], [0.27, 0.03], [0.15, -0.02]].map(([x, y]) => world(x, y + ps, 0)), false)
  // head + beak
  const hy = b.head
  const Hd = (mx: number, my: number, mz: number) => { const dx = mx - 0.25; return world(0.25 + dx * Math.cos(hy) - mz * Math.sin(hy), my + ps, dx * Math.sin(hy) + mz * Math.cos(hy)) }
  for (const [mx, my, m] of [[0.25, 0.045, 0.105], [0.3, 0.062, 0.098], [0.36, 0.072, 0.085]]) { const w = Hd(mx, my, 0); const [sx, sy] = scr(w); shapes.push({ c: [sx, sy, rad(w, m)], shade: 0.14 }) }
  // the raven's beak: heavy, deep at the base, the culmen arched down to a hook
  const Bt = Hd(0.41, 0.112, 0), Cul = Hd(0.5, 0.1, 0), Tip = Hd(0.59, 0.052, 0), Hook = Hd(0.584, 0.03, 0)
  const Lo1 = Hd(0.5, 0.044, 0.022), Lo2 = Hd(0.5, 0.044, -0.022), Bs1 = Hd(0.4, 0.034, 0.04), Bs2 = Hd(0.4, 0.034, -0.04)
  const caw = b.caw ?? 0, hk = Math.max(b.hackle ?? 0, caw * 0.8)
  // shaggy throat: the raven's hackles, raised when it calls
  // lanceolate throat feathers, lying back along the neck; raised, they bristle out and down
  for (let i = 0; i < 6; i++) {
    const x = 0.33 - i * 0.03, zz = (i % 2 ? 1 : -1) * 0.025
    poly([Hd(x + 0.02, 0.035, zz), Hd(x - 0.025, 0.03, zz), Hd(x - 0.05 - hk * 0.01, 0.0 - hk * 0.03 - (i % 2) * 0.008, zz)], false)
  }
  const lift = caw * 0.02
  const U = (w: V3) => ({ x: w.x + u.x * S * lift, y: w.y + u.y * S * lift, z: w.z + u.z * S * lift })
  if (caw > 0.05) {
    // lower mandible swings open; a hot glow in the gape
    const Lj = Hd(0.56, 0.04 - caw * 0.08, 0), Lb1 = Hd(0.41, 0.03, 0.034), Lb2 = Hd(0.41, 0.03, -0.034)
    const g0 = scr(Hd(0.47, 0.055 - caw * 0.02, 0))
    shapes.push({ glow: [g0[0], g0[1], g0[0] + 0.01, g0[1]], w: 2.5 * caw })
    poly([Lb1, Lj, Lb2], false)
  }
  poly([U(Bt), U(Cul), U(Tip), U(Hook), U(Lo1), U(Bs1)]); poly([U(Bt), U(Cul), U(Tip), U(Hook), U(Lo2), U(Bs2)])
  const e1 = Hd(0.37, 0.078, 0.048), e2 = Hd(0.37, 0.078, -0.048)
  const eyeW = e1.z < e2.z ? e1 : e2, eyeF = e1.z < e2.z ? e2 : e1
  const eyeP = scr(eyeW), eyeR = Math.max(1.1, rad(eyeW, 0.032))
  const hA = scr(Hd(0.3, 0.075, 0)), hB = scr(Hd(0.46, 0.075, 0)), eyeAng = Math.atan2(hB[1] - hA[1], hB[0] - hA[0])
  // the far eye shows too once the head turns toward you
  const farVis = clamp(1 - (eyeF.z - eyeW.z) / (S * 0.05), 0, 1), eyeQ = scr(eyeF)
  // dorsal seam
  const seam = [world(0.34, 0.11, 0), world(0.2, 0.13, 0), world(0.02, 0.16, 0), world(-0.18, 0.12, 0), world(-0.34, 0.06, 0), world(-0.62, 0.05, 0)].flatMap((w) => scr(w))
  glowLines.push(seam, 0.55)

  wing(nearSide)
  out.visible = true

  // ---------- render ----------
  const off = clamp(k0 * S / 60, 0.4, 2)
  const path = (sh: Shape) => {
    ctx.beginPath()
    if ('c' in sh) ctx.arc(sh.c[0], sh.c[1], Math.max(0.3, sh.c[2]), 0, Math.PI * 2)
    else if ('pts' in sh) { const p = sh.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath() }
  }
  ctx.save()
  ctx.globalAlpha = b.alpha
  ctx.translate(off, -off); ctx.fillStyle = rim
  for (const sh of shapes) { if ('glow' in sh) continue; path(sh); ctx.fill() }
  ctx.translate(-off, off)
  const thin = clamp(k0 * S / 140, 0.3, 1), glowW = clamp(k0 * S / 90, 0.5, 1.4)
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  // one pass in depth order so the body hides the far wing's traces
  for (const sh of shapes) {
    if ('glow' in sh) {
      const l = sh.glow
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = b.alpha * 0.55 * sh.w
      ctx.strokeStyle = b.color; ctx.lineWidth = glowW
      ctx.beginPath(); ctx.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) ctx.lineTo(l[i], l[i + 1]); ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = b.alpha
      continue
    }
    path(sh)
    const s = Math.pow(sh.shade, 1.7) * 0.85
    ctx.fillStyle = `rgb(${(4 + 34 * s) | 0},${(5 + 37 * s) | 0},${(8 + 56 * s) | 0})`
    ctx.fill()
    if ('pts' in sh && sh.stroke) { ctx.lineWidth = thin; ctx.strokeStyle = `rgba(160,175,220,${0.04 + 0.18 * sh.shade})`; ctx.stroke() }
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = b.alpha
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
    ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(eyeAng)
    // glow (dims as the lid closes)
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = b.alpha * a * (0.25 + 0.75 * open)
    const G = R * 6.5 * st, gr = ctx.createRadialGradient(0, 0, 0, 0, 0, G)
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
    ctx.restore()
  }
  eye(eyeQ, farVis * 0.95, b.blink2 ?? b.blink ?? 0); eye(eyeP, 1, b.blink ?? 0)
  ctx.restore()
  return out
}
