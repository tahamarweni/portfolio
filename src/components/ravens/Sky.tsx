'use client'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { type Flyer, type V3, drawRaven3d, scaleAt, unproject } from './sky/raven3d'

const KEY = 'ravens'
export const ravensOn = () => typeof window !== 'undefined' && localStorage.getItem(KEY) !== 'off'
export function setRavens(on: boolean) { localStorage.setItem(KEY, on ? 'on' : 'off'); window.dispatchEvent(new CustomEvent('ravens:toggle', { detail: on })) }

const subscribe = (f: () => void) => { addEventListener('ravens:toggle', f); return () => removeEventListener('ravens:toggle', f) }

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
const len = (v: V3) => Math.hypot(v.x, v.y, v.z)
const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const add = (a: V3, b: V3, k = 1): V3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k })
const scale = (a: V3, k: number): V3 => ({ x: a.x * k, y: a.y * k, z: a.z * k })
const cap = (a: V3, m: number): V3 => { const l = len(a); return l > m ? scale(a, m / l) : a }
const unit = (a: V3): V3 => { const l = len(a) || 1; return scale(a, 1 / l) }

/** surfaces they can land on: cards and panels (anything bordered and rounded), or an explicit data-perch */
const PERCH_SEL = '[data-perch], .border.rounded-md, .border.rounded-lg, .border.rounded-xl, .border.rounded-2xl'
const TRAIL_S = 2.4

type Perch = { el: Element; fx: number }
type Goal =
  | { kind: 'wander'; to: V3; until: number }
  | { kind: 'chase'; who: Bird; until: number }
  | { kind: 'evade'; from: Bird; until: number }
  | { kind: 'follow'; who: Bird; side: number; until: number }
  | { kind: 'orbit'; a: number; until: number }
  | { kind: 'harass'; who: Bird; until: number }
  | { kind: 'seek'; perch: Perch; face: 1 | -1; via: boolean }
  | { kind: 'mob'; phase: 'circle' | 'dive' | 'pull'; t0: number; a: number; side: 1 | -1; passes: number }
type Act = { kind: 'look' | 'cock' | 'caw' | 'hop' | 'flick' | 'fluff' | 'shuffle' | 'preen' | 'bob' | 'flinch'; t0: number; dur: number; arg: number }
type Bird = Flyer & {
  id: number; mul: number; vel: V3
  mode: 'fly' | 'land' | 'perch'
  goal: Goal; perchAt?: Perch; face: 1 | -1; yaw: number
  leaveAt: number; nextAct: number; act?: Act; takeoff: number; landT: number
  g: number; rollT0: number; rollDir: number; rollAmt: number; cawT: number; nextCaw: number
  trail: { a: [number, number]; b: [number, number]; t: number }[]; tipS?: [number, number, number, number]
  vapour: { x: number; y: number; r: number; a: number; vx: number; vy: number }[]
  busyUntil: number; scanNext: number; pitch?: number
  flapUntil: number; glideUntil: number; blinkT: number; blinkNext: number; winkT: number; legs: number
}
type Bank = { fx: number; fy: number; z: number; fw: number; fh: number; drift: number; sprite: HTMLCanvasElement }
type Feather = { x: number; y: number; vx: number; vy: number; r: number; vr: number; a: number; s: number; t: number }

function cloudSprite(seed: number, dark: boolean) {
  let s = seed
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const c = document.createElement('canvas'); c.width = 640; c.height = 260
  const x = c.getContext('2d')!
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r())
    const px = 320 + Math.cos(a) * d * 250, py = 140 + Math.sin(a) * d * 70 - (1 - d) * 20
    const R = 40 + r() * 70 * (1.2 - d)
    const g = x.createRadialGradient(px, py - R * 0.2, 0, px, py, R)
    const col = dark ? '70,78,104' : py < 130 ? '178,188,214' : '110,120,150'
    g.addColorStop(0, `rgba(${col},${0.07 + r() * 0.05})`); g.addColorStop(0.55, `rgba(${col},0.03)`); g.addColorStop(1, `rgba(${col},0)`)
    x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, Math.PI * 2); x.fill()
  }
  return c
}

/**
 * A mated pair of ravens with a tech skin, living behind the page. No script: they fly in bouts of deep
 * beats and long glides, fly wingtip to wingtip, play (rolls, a flip onto the back, chases), land on the
 * top edges of the page's cards and panels and stay a while: head-cocks, hops, calls with a bow, wing
 * flicks, blinks. They watch the pointer. Come at them and they mob it like a hawk: circle, dive talons
 * first, pass close beside it, climb, come round again. It never quite touches one.
 * Every motion is steered with bounded acceleration, so nothing snaps.
 */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)
  const on = useSyncExternalStore(subscribe, ravensOn, () => false)
  useEffect(() => {
    if (!on) return
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const debug = new URLSearchParams(location.search).has('skydebug')
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), clock = 0, scrollY = window.scrollY
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr }
    resize()
    const mobile = () => W < 700
    const U = () => (mobile() ? 28 : 44) * clamp(W / 1440, 0.8, 1.15)

    // ---------- the pointer: watched, and kept at a distance ----------
    let mouse: { x: number; y: number; t: number; vx: number; vy: number } | null = null
    const onMove = (e: PointerEvent) => {
      const m = mouse, dtm = m ? Math.max(0.016, clock - m.t) : 1
      mouse = { x: e.clientX, y: e.clientY, t: clock, vx: m ? lerp(m.vx, (e.clientX - m.x) / dtm, 0.5) : 0, vy: m ? lerp(m.vy, (e.clientY - m.y) / dtm, 0.5) : 0 }
    }
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget) mouse = null }

    // ---------- fog ----------
    const banks: Bank[] = [
      [0.7, 0.62, 1000, 0.9, 0.34, 4, false], [0.4, 0.5, 1400, 1.1, 0.3, -3, true], [0.15, 0.3, 2000, 1.2, 0.3, 2, true],
      [0.9, 0.18, 1700, 0.8, 0.24, -2, false], [0.25, 0.75, 600, 0.7, 0.22, 6, false], [0.55, 0.12, 2600, 1.4, 0.3, 1.5, true],
      [0.08, 0.5, 850, 0.6, 0.3, 5, false],
    ].map(([fx, fy, z, fw, fh, drift, dark], i) => ({ fx: fx as number, fy: fy as number, z: z as number, fw: fw as number, fh: fh as number, drift: drift as number, sprite: cloudSprite(1234 + i * 977, dark as boolean) }))
    const bankPx = (k: Bank) => { const w = k.fw * W * (mobile() ? 1.8 : 1); return { w, h: Math.min(k.fh * H, w * 0.42) } }
    const bankWorld = (k: Bank) => {
      const kk = scaleAt(k.z)
      const sx = ((k.fx * W + clock * k.drift * kk) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3
      const c = unproject(sx, k.fy * H - scrollY * 0.06 * kk, k.z, W / 2, H / 2)
      const { w, h } = bankPx(k)
      return { x: c.x, y: c.y, w: w / kk, h: h / kk }
    }
    const fogAt = (p: V3) => {
      let d = 0
      for (const k of banks) {
        const c = bankWorld(k)
        d += Math.max(0, 1 - (((p.x - c.x) / (c.w * 0.45)) ** 2 + ((p.y - c.y) / (c.h * 0.4)) ** 2 + ((p.z - k.z) / 220) ** 2))
      }
      return Math.min(1, d)
    }

    // ---------- projection helpers ----------
    const toScreen = (p: V3): [number, number] => { const k = scaleAt(p.z); return [W / 2 + (p.x - W / 2) * k, H / 2 + (p.y - H / 2) * k] }
    const fromScreen = (x: number, y: number, z: number) => unproject(x, y, z, W / 2, H / 2)
    const randomSpot = (zMin = -20, zMax = 650): V3 => fromScreen(rnd(0.08, 0.92) * W, rnd(0.14, 0.8) * H, rnd(zMin, zMax))

    // ---------- perches ----------
    let perches: Element[] = [], perchScan = -1
    const rectOk = (r: DOMRect) => r.width >= 140 && r.height >= 40 && r.top > 96 && r.top < H - 70 && r.left > -10 && r.right < W + 10
    const scanPerches = () => {
      // only edges you can see: a perch on an invisible border reads as standing on air
      const seen = (el: Element) => {
        if (el.hasAttribute('data-perch')) return true
        const cs = getComputedStyle(el), w = parseFloat(cs.borderTopWidth), m = cs.borderTopColor.match(/[\d.]+/g)
        return w > 0 && !!m && (m.length < 4 || Number(m[3]) > 0.04)
      }
      perches = [...document.querySelectorAll(PERCH_SEL)].filter((el) => (el.hasAttribute('data-perch') || !el.closest('header, footer, nav')) && rectOk(el.getBoundingClientRect()) && seen(el))
    }
    const bodyH = (b: Bird) => b.size * 0.34
    const perchPoint = (pc: Perch) => {
      const r = pc.el.getBoundingClientRect()
      return { x: r.left + pc.fx * r.width, y: r.top, ok: pc.el.isConnected && rectOk(r) }
    }
    const takenNear = (el: Element, x: number, me: Bird) => birds.some((o) => o !== me && (o.perchAt?.el === el || (o.goal.kind === 'seek' && o.goal.perch.el === el)) &&
      Math.abs(perchPoint(o.perchAt ?? (o.goal as { perch: Perch }).perch).x - x) < o.size * 1.3)
    const findPerch = (b: Bird, near?: Bird): Perch | null => {
      if (near?.perchAt) {
        const r = near.perchAt.el.getBoundingClientRect()
        for (const d of [1, -1].sort(() => Math.random() - 0.5)) {
          const fx = near.perchAt.fx + (d * b.size * rnd(1.25, 1.6)) / r.width
          if (fx > 0.06 && fx < 0.94 && !takenNear(near.perchAt.el, r.left + fx * r.width, b)) return { el: near.perchAt.el, fx }
        }
        return null
      }
      for (let i = 0; i < 6 && perches.length; i++) {
        const el = pick(perches), r = el.getBoundingClientRect()
        const fx = rnd(0.12, 0.88)
        if (!takenNear(el, r.left + fx * r.width, b)) return { el, fx }
      }
      return null
    }

    // ---------- the pair ----------
    const COLORS = ['#ff4040', '#55a185']
    const MULS = [1, 0.93]
    const birds: Bird[] = []
    for (let i = 0; i < 2; i++) {
      const p = fromScreen(W * (0.3 + i * 0.08), H * (0.3 + i * 0.05), 260 + i * 40)
      birds.push({
        id: i, mul: MULS[i], p, v: { x: 1, y: 0, z: 0 }, vel: { x: 170, y: -10, z: 10 },
        size: U() * MULS[i], phase: i * 2.1, glide: 0, fold: 0, bank: 0, roll: 0, head: 0, tailSpread: 0.3,
        color: COLORS[i], scan: -1, alpha: 1, perch: 0, caw: 0, hackle: 0, stare: 0, blink: 0, blink2: 0,
        mode: 'fly', goal: i === 0 ? { kind: 'wander', to: randomSpot(), until: 5 } : { kind: 'follow', who: null as unknown as Bird, side: 1, until: 12 },
        face: 1, yaw: 0, leaveAt: 0, nextAct: 0, takeoff: -10, landT: 0, g: 0, rollT0: -10, rollDir: 1, rollAmt: 1, cawT: -10, nextCaw: rnd(5, 10),
        trail: [], vapour: [], busyUntil: 0, scanNext: rnd(4, 12), flapUntil: 0, glideUntil: 0, blinkT: -10, blinkNext: rnd(1, 4), winkT: -10, legs: 0,
      })
    }
    ;(birds[1].goal as { who: Bird }).who = birds[0]
    const other = (b: Bird) => birds[1 - b.id]
    const feathers: Feather[] = []
    const shed = (x: number, y: number, k: number, count: number) => {
      for (let i = 0; i < count; i++) feathers.push({ x: x + rnd(-8, 8) * k, y: y + rnd(-6, 6) * k, vx: rnd(-30, 30), vy: rnd(-40, 5), r: rnd(0, 6), vr: rnd(-3, 3), a: 0.9, s: rnd(5, 9) * k, t: 0 })
    }
    const caw = (b: Bird) => { if (clock - b.cawT > 0.9) b.cawT = clock }
    const roll = (b: Bird, amt = 1, dir = Math.random() < 0.5 ? 1 : -1) => { if (clock - b.rollT0 > 2.5) { b.rollT0 = clock; b.rollAmt = amt; b.rollDir = dir } }
    const wander = (b: Bird, up = false) => {
      const to = randomSpot(up ? 80 : -20, up ? 750 : 600)
      if (up) to.y = Math.min(to.y, fromScreen(0, H * 0.4, to.z).y)
      b.goal = { kind: 'wander', to, until: clock + rnd(4, 8) }
    }
    const screenDist = (b: Bird) => { if (!mouse) return 1e9; const [x, y] = toScreen(b.p); return Math.hypot(x - mouse.x, y - mouse.y) }
    /** the pointer coming at it: close, and closing */
    const threatened = (b: Bird) => {
      if (!mouse || clock - mouse.t > 0.4) return screenDist(b) < 120
      const [x, y] = toScreen(b.p), dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy) || 1
      const closing = (mouse.vx * dx + mouse.vy * dy) / d
      return d < 150 || (d < 340 && closing > 140)
    }
    const mob = (b: Bird) => {
      if (b.goal.kind === 'mob') return
      b.goal = { kind: 'mob', phase: 'circle', t0: clock, a: Math.random() * Math.PI * 2, side: Math.random() < 0.5 ? 1 : -1, passes: 0 }
      caw(b); b.stare = 1
    }

    const takeOff = (b: Bird, away?: { x: number; y: number }) => {
      b.mode = 'fly'; b.perchAt = undefined; b.takeoff = clock; b.act = undefined; b.ground = undefined
      if (away) { const l = Math.hypot(away.x, away.y) || 1; b.vel = { x: (away.x / l) * 300, y: -220, z: 40 } }
      else b.vel = { x: b.face * rnd(140, 200), y: -rnd(180, 240), z: rnd(40, 120) }
      b.flapUntil = clock + rnd(1.2, 1.8)
      wander(b, true)
    }

    // what each one does next: realistic raven business, two at a time
    const direct = () => {
      for (const b of birds) {
        if (b.mode !== 'fly' || clock < b.busyUntil || clock - b.takeoff < 2.5) continue
        if (b.goal.kind !== 'wander' && b.goal.kind !== 'follow') continue
        const o = other(b), r = Math.random()
        const idle = mouse && clock - mouse.t > 2.5 && screenDist(b) < 900
        if (o.mode === 'perch' && r < 0.45) {
          // its mate is sitting: land beside it (most of the time), or swoop at it in play
          const pc = Math.random() < 0.75 ? findPerch(b, o) : null
          if (pc) b.goal = { kind: 'seek', perch: pc, face: (Math.sign(perchPoint(o.perchAt!).x - perchPoint(pc).x) || 1) as 1 | -1, via: true }
          else { b.goal = { kind: 'harass', who: o, until: clock + 6 }; b.busyUntil = clock + 6 }
          continue
        }
        if (r < 0.32 && perches.length) {
          const pc = findPerch(b)
          if (pc) { b.goal = { kind: 'seek', perch: pc, face: Math.random() < 0.5 ? 1 : -1, via: true }; continue }
        }
        if (r < 0.42) { roll(b, Math.random() < 0.6 ? 0.5 : 1); continue }               // a play roll: flip upside down, or right round
        if (r < 0.56 && o.mode === 'fly') {
          const d = rnd(4, 7)
          b.goal = { kind: 'chase', who: o, until: clock + d }; o.goal = { kind: 'evade', from: b, until: clock + d }
          b.busyUntil = o.busyUntil = clock + d; caw(b); continue
        }
        if (r < 0.68 && idle) { b.goal = { kind: 'orbit', a: Math.random() * Math.PI * 2, until: clock + rnd(6, 10) }; b.busyUntil = clock + 10; continue }
        if (r < 0.85 && o.mode === 'fly' && b.goal.kind !== 'follow' && o.goal.kind !== 'follow') {
          // pair flight: wingtip to wingtip, the mate mirroring every move
          const d = rnd(7, 12); b.goal = { kind: 'follow', who: o, side: Math.random() < 0.5 ? 1 : -1, until: clock + d }; b.busyUntil = clock + d; continue
        }
        if (r < 0.92) { const k = pick(banks.filter((k) => k.z < 1100)); const c = bankWorld(k); b.goal = { kind: 'wander', to: { x: c.x, y: c.y, z: k.z }, until: clock + 7 }; b.busyUntil = clock + 4 }
      }
    }
    let nextDirect = 1.5

    // ---------- flight ----------
    const steer = (b: Bird, dt: number) => {
      const G = b.goal, now = clock
      let target = b.p, speed = 200, acc = 420
      if (threatened(b) && G.kind !== 'mob') mob(b)
      if (G.kind === 'wander') {
        target = G.to; speed = 190
        if (len(sub(G.to, b.p)) < 80 || now > G.until) wander(b)
      } else if (G.kind === 'chase') {
        target = add(G.who.p, G.who.vel, 0.4); speed = 320; acc = 520
        if (now > G.until || G.who.mode !== 'fly') { wander(b); b.busyUntil = now + 2 }
        else if (len(sub(G.who.p, b.p)) < b.size * 1.6) caw(b)
      } else if (G.kind === 'evade') {
        const away = unit(sub(b.p, G.from.p)), jink = Math.sin(now * 1.5 + b.id) * 0.8
        target = add(b.p, { x: away.x * 280 - away.z * 180 * jink, y: away.y * 180 + Math.cos(now * 1.2) * 110, z: away.z * 280 + away.x * 180 * jink })
        speed = 320; acc = 520
        if (Math.random() < dt * 0.35) roll(b, 1)
        if (now > G.until) { wander(b); b.busyUntil = now + 2 }
      } else if (G.kind === 'follow') {
        const w = G.who, f = unit(w.vel)
        // beside and a touch behind: the mated pair's wingtip-to-wingtip flight
        target = add(add(w.p, f, -w.size * 0.7), { x: -f.z * G.side * w.size * 1.5, y: -w.size * 0.15, z: f.x * G.side * w.size * 1.5 })
        speed = Math.max(170, len(w.vel) * 1.08); acc = 520
        if (w.rollT0 > b.rollT0 + 0.2 && now - w.rollT0 < 0.5) roll(b, w.rollAmt, w.rollDir)  // mirrors the leader's roll
        if (now > G.until || w.mode !== 'fly') wander(b)
      } else if (G.kind === 'orbit') {
        // stalking: a slow circle round the pointer, watching it
        if (!mouse || now > G.until) wander(b, true)
        else {
          G.a += dt * 0.5
          const R = mobile() ? 160 : 260
          target = fromScreen(mouse.x + Math.cos(G.a) * R, mouse.y + Math.sin(G.a) * R * 0.55, 160 + Math.sin(G.a * 2) * 70)
          speed = 180; acc = 380
        }
      } else if (G.kind === 'harass') {
        const w = G.who
        if (w.mode !== 'perch' || now > G.until) wander(b, true)
        else {
          const hp = add(w.p, { x: -w.face * w.size * 0.2, y: -w.size * 0.55, z: 0 })
          target = hp; speed = 330; acc = 600
          if (len(sub(hp, b.p)) < b.size * 0.9) {
            caw(b)
            const [x, y] = toScreen(w.p)
            shed(x, y, w.size / 50, 2)
            w.act = { kind: 'flinch', t0: now, dur: 0.9, arg: 0 }; caw(w)
            if (Math.random() < 0.35) takeOff(w)
            wander(b, true); b.busyUntil = now + 3
          }
        }
      } else if (G.kind === 'seek') {
        const pp = perchPoint(G.perch)
        if (!pp.ok) wander(b)
        else {
          const final = { x: pp.x, y: pp.y - bodyH(b), z: 0 }
          const via = { x: pp.x - G.face * 180, y: pp.y - 130, z: 30 }
          if (G.via && len(sub(via, b.p)) < 90) G.via = false
          target = G.via ? via : final; speed = G.via ? 240 : 190; acc = 480
          if (!G.via && len(sub(final, b.p)) < 160) { b.mode = 'land'; b.perchAt = G.perch; b.face = G.face; b.landT = now }
        }
      } else if (G.kind === 'mob') {
        // mobbing the pointer the way crows and ravens mob a hawk: circle it, calling, then dive at it,
        // talons first, pass close beside it, climb away, come round again. Never quite making contact.
        if (!mouse || now - mouse.t > 4 && G.phase === 'circle' && now - G.t0 > 3) { wander(b, true); b.busyUntil = now + 3 }
        else {
          const m = mouse
          if (G.phase === 'circle') {
            G.a += dt * 0.9 * G.side
            const R = mobile() ? 130 : 190
            target = fromScreen(m.x + Math.cos(G.a) * R, m.y - 40 + Math.sin(G.a) * R * 0.5, 40)
            speed = 240; acc = 600
            if (now - G.t0 > rnd(1.2, 2.2)) { G.phase = 'dive'; G.t0 = now; caw(b) }
          } else if (G.phase === 'dive') {
            // aim to pass a little beside it, not through it
            const [x, y] = toScreen(b.p), dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 1
            const px = (-dy / d) * G.side * 64, py = (dx / d) * G.side * 64
            target = fromScreen(m.x + px + (dx / d) * 60, m.y + py + (dy / d) * 60, 0)
            speed = 360; acc = 900; b.stare = 1
            if (d < 95 || now - G.t0 > 2.2) { G.phase = 'pull'; G.t0 = now; G.passes++; caw(b); b.flapUntil = now + 0.9 }
          } else {
            const [x, y] = toScreen(b.p)
            target = fromScreen(x + b.vel.x * 0.6, Math.min(y, m.y) - 160, 120)
            speed = 280; acc = 700
            if (now - G.t0 > 0.9) {
              if (G.passes >= 3 + Math.floor(Math.random() * 2) || !threatened(b) && Math.random() < 0.4) { wander(b, true); b.busyUntil = now + 4 }
              else { G.phase = 'circle'; G.t0 = now; G.side = Math.random() < 0.6 ? G.side : -G.side as 1 | -1 }
            }
          }
        }
      }

      const to = sub(target, b.p), dist = len(to)
      let desired = scale(unit(to), Math.min(speed, dist * 2.2 + 80))
      // stay in the frame (softly), and apart from the other one
      const [sx, sy] = toScreen(b.p)
      const edge = { x: 0, y: 0, z: 0 }
      if (sx < W * 0.03) edge.x += 1; if (sx > W * 0.97) edge.x -= 1
      if (sy < H * 0.1) edge.y += 1; if (sy > H * 0.9) edge.y -= 1
      if (b.p.z < -60) edge.z += 1; if (b.p.z > 1300) edge.z -= 1
      desired = add(desired, edge, 240)
      const o = other(b)
      if (o.mode === 'fly') { const d = sub(b.p, o.p), l = len(d); if (l < b.size * 1.1 && l > 0.01) desired = add(desired, d, 140 / l) }
      // never touched: inside arm's reach it slips sideways, out of the pointer's line
      let top = G.kind === 'mob' ? 420 : 360
      if (mouse) {
        const k = scaleAt(b.p.z), dx = sx - mouse.x, dy = sy - mouse.y, d = Math.hypot(dx, dy) || 1
        const reach = 70 + b.size * k * 0.7
        if (d < reach) {
          const w = 1 - d / reach
          desired = add(desired, { x: dx / d / k, y: dy / d / k, z: 0 }, 1100 * w); acc = Math.max(acc, 2200); top = 700 / k
        }
      }
      const a = cap(sub(desired, b.vel), acc)
      b.vel = cap(add(b.vel, a, dt), top)
      if (len(b.vel) < 85) b.vel = scale(unit(b.vel), 85)
      b.p = add(b.p, b.vel, dt)
      // and a side-slip that scales with how deep inside its reach the pointer is: no contact, ever
      if (mouse) {
        const [x, y] = toScreen(b.p), k = scaleAt(b.p.z), dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy) || 1
        const reach = 70 + b.size * k * 0.7
        if (d < reach) b.p = add(b.p, { x: dx / d / k, y: dy / d / k, z: 0 }, (reach - d) * 10 * dt)
      }
      return a
    }

    const animateFlight = (b: Bird, a: V3, dt: number) => {
      const v = b.vel, sp = len(v) || 1
      const hd2 = v.x * v.x + v.z * v.z || 1
      const dh = (v.x * a.z - v.z * a.x) / hd2
      b.bank += (clamp(-dh * 0.4, -0.8, 0.8) - b.bank) * Math.min(1, dt * 3)
      // ravens fly in bouts: a run of deep beats, then a long glide on flat wings; climbing means flapping
      const climb = -v.y / sp, push = (a.x * v.x + a.y * v.y + a.z * v.z) / sp
      if (clock > b.glideUntil && clock > b.flapUntil) { b.flapUntil = clock + rnd(0.9, 1.8); b.glideUntil = b.flapUntil + rnd(1.2, 3.2) }
      const bout = clock < b.flapUntil
      const mustFlap = climb > 0.25 || push > 260
      const g = bout || mustFlap ? 0 : climb < -0.2 ? 1 : 0.9
      b.g += (g - b.g) * Math.min(1, dt * (g < b.g ? 6 : 2.5))
      b.glide = b.g
      // ~3 beats a second; finish a beat before settling into the glide (no frozen half-strokes)
      const beatHz = b.goal.kind === 'mob' || b.goal.kind === 'chase' || b.goal.kind === 'evade' ? 3.6 : 3.0
      const tc = (((b.phase / (Math.PI * 2)) % 1) + 1) % 1
      const coast = b.g > 0.6 && Math.abs(tc - 0.62) < 0.05
      if (!coast) b.phase += dt * Math.PI * 2 * beatHz * (b.g > 0.6 ? 0.6 : 1)
      b.fold = clamp(-climb - 0.55, 0, 0.6)              // a steep dive tucks the wings
      b.tailSpread = 0.2 + Math.abs(b.bank) * 0.4 + Math.max(0, climb) * 0.3
      const rt = (clock - b.rollT0) / (0.7 + 0.6 * b.rollAmt)
      b.roll = rt >= 0 && rt <= 1 ? (b.rollAmt < 1 ? Math.sin(Math.PI * rt) * Math.PI : easeIO(rt) * Math.PI * 2) * b.rollDir : 0
      // legs: tucked, except talons-first in the dive
      const talons = b.goal.kind === 'mob' && b.goal.phase === 'dive' ? 0.85 : 0
      b.legs += (talons - b.legs) * Math.min(1, dt * 5)
      b.perch = b.legs; b.ground = undefined
      b.v = v; b.up = undefined
      // head: glances, cocks, and in the stalk and the mob it fixes on the pointer
      const fix = b.goal.kind === 'orbit' || b.goal.kind === 'mob'
      const look = fix ? 0.9 : Math.sin(clock * 0.7 + b.id * 2) * 0.3
      b.head += (look - b.head) * Math.min(1, dt * 3)
      b.stare = lerp(b.stare ?? 0, fix || b.goal.kind === 'chase' ? 1 : 0, Math.min(1, dt * 2))
    }

    // landing: brake, flare (wings wide, body up), legs down, settle
    const land = (b: Bird, dt: number) => {
      const pp = perchPoint(b.perchAt!)
      if (!pp.ok) { takeOff(b); return }
      if (threatened(b)) { takeOff(b); mob(b); return }
      const target = { x: pp.x, y: pp.y - bodyH(b), z: 0 }
      const d = sub(target, b.p), dist = len(d)
      const a = cap(sub(scale(unit(d), Math.min(240, dist * 3.2)), b.vel), 900)
      b.vel = add(b.vel, a, dt)
      b.p = add(b.p, b.vel, dt)
      if (clock - b.landT > 1.2) b.p = add(b.p, d, Math.min(1, dt * 4 * (clock - b.landT)))
      const near = smooth(150, 10, dist)
      b.ground = pp.y; b.perch = near; b.legs = near
      b.glide = lerp(0.2, 0, near); b.g = 0; b.fold = 0
      b.phase += dt * Math.PI * 2 * lerp(3, 4.4, near)
      b.bank *= 1 - Math.min(1, dt * 4); b.roll = 0
      b.v = add(scale(unit(b.vel), 1 - near), { x: b.face * Math.cos(0.9), y: -Math.sin(0.9), z: 0.2 }, near)
      b.tailSpread = lerp(0.3, 0.65, near)
      if (dist < 6 && (len(b.vel) < 140 || clock - b.landT > 2)) {
        b.mode = 'perch'; b.p = target; b.vel = { x: 0, y: 0, z: 0 }
        b.leaveAt = clock + rnd(10, 26); b.nextAct = clock + rnd(0.4, 1.4); b.yaw = b.face > 0 ? 0 : Math.PI
      }
    }

    // perched: on the edge of the box, very much awake
    const perch = (b: Bird, dt: number) => {
      const pp = perchPoint(b.perchAt!)
      if (!pp.ok || clock > b.leaveAt) { takeOff(b); return }
      const md = screenDist(b)
      // the pointer coming: it calls at it first, and if it keeps coming, it goes for it
      if (threatened(b) && md < 170) { caw(b); takeOff(b, mouse ? { x: toScreen(b.p)[0] - mouse.x, y: -1 } : undefined); mob(b); return }
      if (md < 360 && !b.act && clock - b.cawT > 2.5 && Math.random() < dt * 1.2) b.act = { kind: 'caw', t0: clock, dur: 1.3, arg: 2 }
      if (!b.act && clock > b.nextAct) {
        const o = other(b), r = Math.random()
        if (o.mode === 'perch' && o.perchAt?.el === b.perchAt?.el && r < 0.4) {
          // the pair on one ledge: face each other, call back and forth, bow
          const want = (Math.sign(perchPoint(o.perchAt!).x - pp.x) || 1) as 1 | -1
          b.act = want !== b.face ? { kind: 'hop', t0: clock, dur: 0.42, arg: want } : { kind: 'caw', t0: clock, dur: 1.4, arg: 2 }
          if (want === b.face && !o.act) o.act = { kind: 'bob', t0: clock + 0.8, dur: 1.1, arg: 0 }
        } else {
          const kind = pick(['look', 'look', 'cock', 'cock', 'caw', 'hop', 'flick', 'fluff', 'shuffle', 'preen', 'bob'] as const)
          const dur = { look: rnd(1.4, 3), cock: rnd(0.8, 1.6), caw: rnd(1.1, 1.8), hop: 0.42, flick: 0.5, fluff: 1.6, shuffle: 0.55, preen: 1.8, bob: 1.1, flinch: 1 }[kind]
          b.act = { kind, t0: clock, dur, arg: kind === 'look' || kind === 'cock' ? rnd(-1.2, 1.2) : kind === 'caw' ? (Math.random() < 0.5 ? 2 : 3) : kind === 'shuffle' ? (Math.random() < 0.5 ? -1 : 1) : -b.face }
        }
      }
      const A = b.act, t = A ? clamp((clock - A.t0) / A.dur, 0, 1) : 0
      let pitch = 0.62, hop = 0, fold = 1, glide = 1, flap = 0, headT = 0, cawv = 0, hackle = 0.15
      if (A && clock >= A.t0) {
        const k = Math.sin(Math.PI * t)
        switch (A.kind) {
          case 'look': headT = A.arg * k; break
          case 'cock': headT = A.arg * Math.min(1, k * 2.5); pitch = 0.62 + 0.12 * k; break       // a sharp head-cock, held, then back
          case 'caw': { const ph = (t * A.arg) % 1; cawv = Math.sin(Math.PI * clamp(ph * 1.6, 0, 1)); pitch = lerp(0.62, 0.08, k); hackle = k; break }
          case 'hop': hop = Math.sin(Math.PI * t) * b.size * 0.28; fold = 1 - 0.3 * k; if (t > 0.5 && b.face !== A.arg) b.face = A.arg as 1 | -1; break
          case 'flick': fold = 1 - 0.55 * Math.sin(Math.PI * clamp(t * 2, 0, 1)); flap = 0.6; break   // the quick nervous wing-flick
          case 'fluff': hackle = k; pitch = 0.5; break
          case 'shuffle': {
            hop = Math.abs(Math.sin(Math.PI * t * 2)) * b.size * 0.12
            const r = b.perchAt!.el.getBoundingClientRect()
            b.perchAt!.fx = clamp(b.perchAt!.fx + (A.arg * b.size * 0.6 * dt / A.dur) / r.width, 0.05, 0.95)
            break
          }
          case 'preen': pitch = lerp(0.62, 1.05, k); headT = Math.sin(t * Math.PI * 4) * 0.9 * k; break
          case 'bob': pitch = 0.62 - Math.sin(t * Math.PI * 3) * 0.28 * k; hackle = 0.6 * k; break
          case 'flinch': fold = lerp(1, 0.1, k); glide = 0.4; pitch = lerp(0.62, 0.9, k); hop = k * b.size * 0.2; cawv = k * 0.8; break
        }
        if (t >= 1) { b.act = undefined; b.nextAct = clock + rnd(0.5, 2.4) }
      }
      // it watches the pointer: head round toward it (and toward you), eyes fixed, the odd slow wink
      if (mouse && !(A && (A.kind === 'preen' || A.kind === 'caw'))) {
        const [sx] = toScreen(b.p)
        if (md < 750) { const side = Math.sign(mouse.x - sx) === b.face ? 0.55 : 1.35; headT = lerp(headT, side, smooth(750, 300, md)) }
        b.stare = lerp(b.stare ?? 0, smooth(750, 250, md), Math.min(1, dt * 3))
        if (md < 600 && clock - b.winkT > 5 && Math.random() < dt * 0.25) b.winkT = clock
      } else b.stare = lerp(b.stare ?? 0, 0, Math.min(1, dt * 2))
      b.head += (headT - b.head) * Math.min(1, dt * 7)
      b.yaw += ((b.face > 0 ? 0 : Math.PI) - b.yaw) * Math.min(1, dt * 10)
      const target = { x: pp.x, y: pp.y - bodyH(b) - hop, z: 0 }
      b.p = add(b.p, sub(target, b.p), Math.min(1, dt * 18))
      b.ground = pp.y
      b.perch = Math.min(1, (b.perch ?? 0) + dt * 3); b.legs = b.perch
      b.caw = cawv; b.hackle = hackle
      b.fold = fold; b.glide = glide; b.g = 1
      b.phase += dt * Math.PI * 2 * 4 * flap
      b.bank = 0; b.roll = 0; b.tailSpread = 0.15 + (A?.kind === 'caw' ? 0.25 * Math.sin(Math.PI * t) : 0)
      const pt = (b.pitch = lerp(b.pitch ?? pitch, pitch, Math.min(1, dt * 6)))
      b.v = { x: Math.cos(b.yaw) * Math.cos(pt), y: -Math.sin(pt), z: Math.sin(b.yaw) * 0.6 + 0.22 }
    }

    const step = (dt: number) => {
      clock += dt
      if (clock > perchScan) { scanPerches(); perchScan = clock + 1 }
      if (clock > nextDirect) { direct(); nextDirect = clock + rnd(1.5, 3) }
      for (const b of birds) {
        b.size = U() * b.mul
        if (b.mode === 'fly') { const a = steer(b, dt); animateFlight(b, a, dt) }
        else if (b.mode === 'land') land(b, dt)
        else perch(b, dt)
        // calls: in flight now and then, and whenever something sets one off
        if (b.mode === 'fly' && clock > b.nextCaw) { caw(b); b.nextCaw = clock + rnd(7, 16) }
        const c = (clock - b.cawT) / 0.8
        if (c >= 0 && c <= 1) { const v = Math.sin(Math.PI * clamp(c * 2, 0, 1)) * (c < 0.5 ? 1 : 0) + (c > 0.5 ? 0.8 * Math.sin(Math.PI * (c - 0.5) * 2) : 0); b.caw = Math.max(b.caw ?? 0, v); b.hackle = Math.max(b.hackle ?? 0, v) }
        else if (b.mode !== 'perch') { b.caw = 0; b.hackle = 0 }
        // blinks (both lids, quick), and the wink (one lid, slow)
        if (clock > b.blinkNext) { b.blinkT = clock; b.blinkNext = clock + rnd(2, 6) }
        const bl = (clock - b.blinkT) / 0.16, wk = (clock - b.winkT) / 0.55
        const blink = bl >= 0 && bl <= 1 ? Math.sin(Math.PI * bl) : 0
        const wink = wk >= 0 && wk <= 1 ? Math.min(1, Math.sin(Math.PI * wk) * 1.6) : 0
        b.blink = Math.max(blink, wink); b.blink2 = blink
        // haze and fog
        const fog = fogAt(b.p)
        b.alpha = (1 - smooth(1400, 2400, b.p.z)) * (1 - 0.6 * fog) * 0.95
        if (fog > 0.15 && Math.random() < dt * 30 * fog) {
          const [x, y] = toScreen(b.p), k = scaleAt(b.p.z)
          b.vapour.push({ x, y, r: b.size * k * rnd(0.4, 1), a: 0.1 * fog, vx: rnd(-3, 3), vy: rnd(-3, 3) })
        }
        for (const q of b.vapour) { q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 14; q.a -= dt * 0.05 }
        b.vapour = b.vapour.filter((q) => q.a > 0)
        if (b.scan >= 0) { b.scan += dt / 1.4; if (b.scan > 1) { b.scan = -1; b.scanNext = clock + rnd(7, 13) } }
        else if (clock > b.scanNext) b.scan = 0
        while (b.trail.length && clock - b.trail[0].t > TRAIL_S) b.trail.shift()
      }
      for (const q of feathers) { q.t += dt; q.vy += (18 - q.vy) * dt * 1.5; q.vx *= 1 - dt * 0.8; q.x += (q.vx + Math.sin(q.t * 2.2 + q.r) * 14) * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.a -= dt * 0.12 }
      for (let i = feathers.length - 1; i >= 0; i--) if (feathers[i].a <= 0 || feathers[i].y > H + 20) feathers.splice(i, 1)
    }

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const items: { z: number; f: () => void }[] = []
      for (const k of banks) items.push({ z: k.z, f: () => {
        const c = bankWorld(k), [sx, sy] = toScreen({ x: c.x, y: c.y, z: k.z })
        ctx.globalAlpha = (1 - smooth(2200, 3200, k.z) * 0.5) * (mobile() ? 0.8 : 1)
        const { w, h } = bankPx(k)
        ctx.drawImage(k.sprite, sx - w / 2, sy - h / 2, w, h)
        ctx.globalAlpha = 1
      } })
      for (const b of birds) items.push({ z: b.p.z, f: () => {
        for (const q of b.vapour) {
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r)
          g.addColorStop(0, `rgba(170,182,210,${q.a})`); g.addColorStop(1, 'rgba(170,182,210,0)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill()
        }
        // wingtip trails: long, fading with age, a soft glow under a fine core
        const tr = b.trail
        if (tr.length > 2) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = b.color; ctx.lineCap = 'round'
          for (const pass of [{ w: 4, a: 0.1 }, { w: 1.1, a: 0.5 }]) {
            ctx.lineWidth = pass.w
            for (const s of ['a', 'b'] as const) {
              for (let i = 1; i < tr.length; i++) {
                const p0 = tr[i - 1][s], p1 = tr[i][s]
                if (Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) > 90) continue
                const age = 1 - (clock - tr[i].t) / TRAIL_S
                ctx.globalAlpha = age * age * pass.a * b.alpha
                ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke()
              }
            }
          }
          ctx.restore()
        }
        const out = drawRaven3d(ctx, b, W / 2, H / 2, `rgba(130,148,200,${0.3 + 0.2 * (b.perch ?? 0)})`)
        if (out.visible && out.tips.length === 2 && b.mode === 'fly') {
          // smooth the tips' offsets from the body over the wingbeat: the trail flows as a ribbon, not a scribble
          const [p, q] = out.tips, cx = out.sx, cy = out.sy, s0 = b.tipS, k = 0.1
          const o: [number, number, number, number] = [p[0] - cx, p[1] - cy, q[0] - cx, q[1] - cy]
          const T = (b.tipS = s0 ? [s0[0] + (o[0] - s0[0]) * k, s0[1] + (o[1] - s0[1]) * k, s0[2] + (o[2] - s0[2]) * k, s0[3] + (o[3] - s0[3]) * k] : o)
          tr.push({ a: [cx + T[0], cy + T[1]], b: [cx + T[2], cy + T[3]], t: clock })
        } else b.tipS = undefined
      } })
      items.sort((a, b) => b.z - a.z)
      for (const it of items) it.f()
      // shed feathers, drifting down
      for (const q of feathers) {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.globalAlpha = Math.min(1, q.a)
        ctx.fillStyle = '#0b0c11'; ctx.strokeStyle = 'rgba(150,165,210,0.35)'; ctx.lineWidth = 0.6
        ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(-q.s * 1.2, 0); ctx.lineTo(q.s, 0); ctx.stroke()
        ctx.restore()
      }
      const g = ctx.createLinearGradient(0, H * 0.72, 0, H)
      g.addColorStop(0, 'rgba(60,68,92,0)'); g.addColorStop(1, 'rgba(60,68,92,0.12)')
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.72, W, H * 0.28)
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!document.hidden) { step(dt); draw() }
      raf = requestAnimationFrame(loop)
    }
    const onScroll = () => { scrollY = window.scrollY }
    addEventListener('resize', resize); addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerdown', onMove, { passive: true })
    document.addEventListener('pointerout', onOut)
    if (debug) Object.assign(window, { __sky: { birds, perches: () => perches, land: (i: number) => { scanPerches(); const pc = findPerch(birds[i]); if (pc) { birds[i].goal = { kind: 'seek', perch: pc, face: 1, via: false } } return !!pc }, clock: () => clock } })
    if (still) { step(0.016); draw() } else raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onMove); document.removeEventListener('pointerout', onOut)
    }
  }, [on])
  if (!on) return null
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-dvh w-screen" />
}

export function RavenToggle() {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = ref.current!
    const paint = () => { el.textContent = ravensOn() ? 'ravens: aloft' : 'ravens: away' }
    paint(); addEventListener('ravens:toggle', paint)
    return () => removeEventListener('ravens:toggle', paint)
  }, [])
  return <button ref={ref} type="button" onClick={() => setRavens(!ravensOn())} className="font-mono text-[0.7rem] text-dim transition-colors hover:text-paper">ravens</button>
}
