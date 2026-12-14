'use client'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { type Flyer, type V3, drawRaven3d, scaleAt, unproject } from './sky/raven3d'
import { createDitherFog } from './sky/ditherFog'

import { airScenes, ledgeScenes, isLedge, ledgePose, social, territorial, territoryMark, territoryPhases, type SceneName } from './sky/scenes'

const KEY = 'ravens'
export const ravensOn = () => typeof window !== 'undefined' && localStorage.getItem(KEY) !== 'off'
export function setRavens(on: boolean) { localStorage.setItem(KEY, on ? 'on' : 'off'); window.dispatchEvent(new CustomEvent('ravens:toggle', { detail: on })) }

const motionQuery = '(prefers-reduced-motion: reduce)'
const reducedMotion = () => matchMedia(motionQuery).matches
const subscribeMotion = (notify: () => void) => {
  const media = matchMedia(motionQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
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
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z
const cross = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x })
const wrapPi = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** surfaces they can land on: cards and panels (anything bordered and rounded), or an explicit data-perch */
const PERCH_SEL = '[data-perch], .border.rounded-md, .border.rounded-lg, .border.rounded-xl, .border.rounded-2xl'
const TRAIL_S = 0.7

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
  w: V3; leftFrom?: Element             // turn rate (angular velocity); the ledge it last left
}
type Bank = { fx: number; fy: number; z: number; fw: number; fh: number; drift: number; dark: boolean; sprite: HTMLCanvasElement }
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
    const k = 1
    g.addColorStop(0, `rgba(${col},${(0.07 + r() * 0.05) * k})`); g.addColorStop(0.55, `rgba(${col},${0.03 * k})`); g.addColorStop(1, `rgba(${col},0)`)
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
  const fogRef = useRef<HTMLCanvasElement>(null)
  const on = useSyncExternalStore(subscribe, ravensOn, () => false)
  const still = useSyncExternalStore(subscribeMotion, reducedMotion, () => true)
  useEffect(() => {
    if (!on) return
    const cv = ref.current!, ctx = cv.getContext('2d')!
    // the fog: dithered WebGL when it can, the old soft sprites when it cannot
    const fogCanvas = fogRef.current!, dfog = createDitherFog(fogCanvas), haze = dfog ? null : fogCanvas.getContext('2d')!
    let nextFog = -1
    const debug = new URLSearchParams(location.search).has('skydebug')
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), clock = 0, scrollY = window.scrollY
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5)
      W = innerWidth; H = innerHeight
      if (dfog) dfog.resize(W, H)
      else { fogCanvas.width = Math.ceil(W * 0.6); fogCanvas.height = Math.ceil(H * 0.6) }
      nextFog = -1
    }
    resize()
    const mobile = () => W < 700
    const U = () => (mobile() ? 30 : 50) * clamp(W / 1440, 0.8, 1.15)

    // ---------- the pointer: watched, and kept at a distance ----------
    let mouse: { x: number; y: number; t: number; vx: number; vy: number } | null = null
    let syntheticPointer = false
    const onMove = (e: PointerEvent) => {
      syntheticPointer = false
      const m = mouse, dtm = m ? Math.max(0.016, clock - m.t) : 1
      mouse = { x: e.clientX, y: e.clientY, t: clock, vx: m ? lerp(m.vx, (e.clientX - m.x) / dtm, 0.5) : 0, vy: m ? lerp(m.vy, (e.clientY - m.y) / dtm, 0.5) : 0 }
    }
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget) mouse = null }

    // ---------- fog ----------
    const banks: Bank[] = [
      [0.7, 0.62, 1000, 0.9, 0.34, 4, false], [0.4, 0.5, 1400, 1.1, 0.3, -3, true], [0.15, 0.3, 2000, 1.2, 0.3, 2, true],
      [0.9, 0.18, 1700, 0.8, 0.24, -2, false], [0.25, 0.75, 600, 0.7, 0.22, 6, false], [0.55, 0.12, 2600, 1.4, 0.3, 1.5, true],
      [0.08, 0.5, 850, 0.6, 0.3, 5, false],
    ].map(([fx, fy, z, fw, fh, drift, dark], i) => ({ fx: fx as number, fy: fy as number, z: z as number, fw: fw as number, fh: fh as number, drift: drift as number, dark: dark as boolean, sprite: cloudSprite(1234 + i * 977, dark as boolean) }))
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
      perches = [...document.querySelectorAll(PERCH_SEL)].filter((el) => (el.hasAttribute('data-perch') || !el.closest('header, footer, nav')) && (isEdge(el) || rectOk(el.getBoundingClientRect())) && seen(el))
    }
    const bodyH = (b: Bird) => b.size * 0.34
    const isEdge = (el: Element) => el.hasAttribute('data-screen-edge')
    const perchPoint = (pc: Perch) => {
      const r = pc.el.getBoundingClientRect()
      return { x: r.left + pc.fx * r.width, y: r.top, ok: pc.el.isConnected && (isEdge(pc.el) || rectOk(r)) }
    }
    const takenNear = (el: Element, x: number, me: Bird) => birds.some((o) => o !== me && (o.perchAt?.el === el || (o.goal.kind === 'seek' && o.goal.perch.el === el)) &&
      Math.abs(perchPoint(o.perchAt ?? (o.goal as { perch: Perch }).perch).x - x) < o.size * 1.3)
    const findPerch = (b: Bird, near?: Bird): Perch | null => {
      const seat = near ? near.perchAt ?? (near.goal.kind === 'seek' ? near.goal.perch : undefined) : undefined
      if (seat) {
        const r = seat.el.getBoundingClientRect()
        for (const d of [1, -1].sort(() => Math.random() - 0.5)) {
          const fx = seat.fx + (d * b.size * rnd(1.1, 1.35)) / r.width
          if (fx > 0.06 && fx < 0.94 && !takenNear(seat.el, r.left + fx * r.width, b)) return { el: seat.el, fx }
        }
        return null
      }
      // often the frame itself: the bottom edge of the screen, towards a corner, clear of the floating buttons
      const edge = perches.find(isEdge)
      if (edge && Math.random() < 0.45) {
        const r = edge.getBoundingClientRect(), fx = Math.random() < 0.5 ? rnd(0.14, 0.34) : rnd(0.66, 0.86)
        if (!takenNear(edge, r.left + fx * r.width, b)) return { el: edge, fx }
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
        trail: [], vapour: [], busyUntil: 0, scanNext: rnd(4, 12), flapUntil: 0, glideUntil: 0, blinkT: -10, blinkNext: rnd(1, 4), winkT: -10, legs: 0, w: { x: 0, y: 0, z: 0 },
      })
    }
    ;(birds[1].goal as { who: Bird }).who = birds[0]
    const other = (b: Bird) => birds[b.id === 0 ? 1 : 0]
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
    /** the pointer in its space: close, or coming closer. It is taken as a challenge, never as a reason to run */
    const threatened = (b: Bird) => {
      if (!mouse || clock - mouse.t > 0.4) return false
      const [x, y] = toScreen(b.p), dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy) || 1
      const closing = (mouse.vx * dx + mouse.vy * dy) / d
      return d < 220 || (d < 420 && closing > 100)
    }
    // a strike on the pointer: a call, a feather, a small ring where the bill landed
    const hits: { x: number; y: number; t: number }[] = []
    const peck = (b: Bird, x: number, y: number) => {
      caw(b); b.caw = 1; b.hackle = 1
      hits.push({ x, y, t: clock }); if (hits.length > 6) hits.shift()
      dfog?.ripple(x, y, 0.35)
      if (Math.random() < 0.5) { const [bx, by] = toScreen(b.p); shed(bx, by, b.size / 60, 1) }
      dispatchEvent(new CustomEvent('ravens:peck', { detail: { x, y } }))
    }
    const mob = (b: Bird) => {
      if (b.goal.kind === 'mob') return
      const side: 1 | -1 = Math.random() < 0.5 ? 1 : -1, a = Math.random() * Math.PI * 2
      b.goal = { kind: 'mob', phase: 'circle', t0: clock, a, side, passes: 0 }
      caw(b); b.stare = 1
      // a pair mobs together: the mate comes in from the opposite side, half a beat later
      const o = b.id < 2 ? birds[1 - b.id] : undefined
      if (o && o.mode === 'fly' && o.goal.kind !== 'mob') { o.goal = { kind: 'mob', phase: 'circle', t0: clock + 0.6, a: a + Math.PI, side: (-side) as 1 | -1, passes: 0 }; o.stare = 1 }
    }

    const takeOff = (b: Bird, away?: { x: number; y: number }) => {
      b.leftFrom = b.perchAt?.el
      b.mode = 'fly'; b.perchAt = undefined; b.takeoff = clock; b.act = undefined; b.ground = undefined; b.w = { x: 0, y: 0, z: 0 }
      // the first downstroke throws the fog out round it
      if (dfog) { const [x, y] = toScreen(b.p); dfog.ripple(x, y, 0.3) }
      if (away) { const l = Math.hypot(away.x, away.y) || 1; b.vel = { x: (away.x / l) * 300, y: -220, z: 40 } }
      else b.vel = { x: b.face * rnd(140, 200), y: -rnd(180, 240), z: rnd(40, 120) }
      b.flapUntil = clock + rnd(1.2, 1.8)
      wander(b, true)
    }

    type Scene = { actor: number; name: SceneName; started: number; acting: number; stage: number; since: number; strike: number; ledge?: Perch }
    let scene: Scene | undefined, nextScene = 6, nextIntruder = rnd(25, 45), wary = 0
    let cacheOwner = 0, previousActor = 1
    const energy = [0.75, 0.85]
    let timeApart = 0
    let hiddenCache: Perch | undefined, retrieveAfter = 0
    let glyph = '', carrier = 0, carryUntil = 0
    const residents = birds.slice()
    const animation = new Set<Animation>()
    const phase = () => territoryPhases[scene?.stage ?? 0]
    const finish = () => {
      birds.splice(2)
      for (const b of residents) {
        b.droop = 0; b.stretch = 0; b.foot = 0; b.act = undefined
        if (b.mode === 'fly') wander(b)
      }
      if (syntheticPointer) { mouse = null; syntheticPointer = false }
      scene = undefined
      nextScene = clock + rnd(6, 13)
    }
    const start = (name: SceneName) => {
      if (still || ![...airScenes, ...ledgeScenes].includes(name)) return false
      scanPerches()
      const needsEdge = isLedge(name) || name === 'eviction'
      const ledge = name === 'retrieve' ? hiddenCache : needsEdge && perches.length ? { el: pick(perches), fx: 0.48 } : undefined
      if (needsEdge && (!ledge || !perchPoint(ledge).ok)) return false
      finish()
      const actor = name === 'retrieve' ? cacheOwner : social(name) || !isLedge(name) ? 0 : 1 - previousActor
      if (isLedge(name)) previousActor = actor
      scene = { actor, name, started: clock, acting: -1, stage: 0, since: clock, strike: -1, ledge }
      for (const b of residents) {
        if (b.mode !== 'fly') takeOff(b)
        if (isLedge(name) && ledge && (b.id === actor || social(name))) {
          const gap = name === 'allopreen' ? 0.82 : 1.04
          const fx = ledge.fx + (social(name) ? b.id : 0) * b.size * gap / ledge.el.getBoundingClientRect().width
          const face = b.id && social(name) ? -1 : 1
          b.goal = { kind: 'seek', perch: { el: ledge.el, fx }, face, via: false }
        } else if (isLedge(name) && ledge) {
          // the mate comes down beside the one at work, and watches it
          const w = ledge.el.getBoundingClientRect().width, off = b.size * 1.25 / w
          const fx = ledge.fx + off < 0.92 ? ledge.fx + off : ledge.fx - off
          if (fx > 0.06) b.goal = { kind: 'seek', perch: { el: ledge.el, fx }, face: fx > ledge.fx ? -1 : 1, via: true }
        }
      }
      if (territorial(name)) {
        const p = fromScreen(-75, H * 0.36, 130)
        const juvenile: Bird = { ...birds[0], id: 2, color: '#897d71', mul: 0.89, p, vel: { x: 160, y: 10, z: 0 }, trail: [], vapour: [], tipS: undefined }
        birds.push(juvenile)
        if (name === 'eviction' && ledge) juvenile.goal = { kind: 'seek', perch: ledge, face: 1, via: false }
        nextIntruder = clock + rnd(90, 160)
      }
      if (name === 'mob') for (const b of residents) { b.goal = { kind: 'wander', to: b.p, until: clock }; mob(b) }
      if ((name === 'inspect' || name === 'mob' || name === 'scatter') && !mouse) {
        syntheticPointer = true
        mouse = { x: W * 0.5, y: H * 0.46, vx: 0, vy: 0, t: clock }
      }
      return true
    }
    const tickScene = (dt: number) => {
      const s = scene
      for (const b of residents) energy[b.id] = clamp(energy[b.id] + dt * (b.mode === 'perch' ? 0.035 : -0.007), 0, 1)
      timeApart = clamp(timeApart + dt * (len(sub(birds[0].p, birds[1].p)) > 140 ? 1 : -2), 0, 45)
      wary = Math.max(0, wary - dt * 0.035)
      if (!s) {
        if (mouse && residents.some(b => threatened(b)) && clock > nextAlarm) {
          start('mob'); nextAlarm = clock + 8
        } else if (clock > nextScene) {
          const choices: {name: SceneName; score: number}[] = [
            { name: pick(['thermal','courtship','away']), score: rnd(0, 1.1) },
            { name: pick(['allopreen','conversation']), score: rnd(0, 0.8) + timeApart / 48 },
            { name: pick(['sun','nap','scratch','stretch','shake']), score: rnd(0, 0.7) + (1 - Math.min(...energy)) * 0.68 },
            { name: pick(['peck','tug','drum','cache','snatch','wipe','walk']), score: rnd(0, 1.25) },
          ]
          let name = choices.reduce((best, choice) => choice.score > best.score ? choice : best).name
          if (hiddenCache && clock > retrieveAfter && perchPoint(hiddenCache).ok) name = 'retrieve'
          else if (clock > nextIntruder) name = perches.length && Math.random() < 0.4 ? 'eviction' : 'intruder'
          else if (mouse && clock - mouse.t > 3 && Math.random() < 0.4) name = 'inspect'
          if (!start(name)) start('thermal')
        }
        return
      }
      const t = clock - s.started
      if (!territorial(s.name) && s.name !== 'scatter' && s.name !== 'mob' && mouse && !syntheticPointer && clock - mouse.t < 0.4 && clock > nextAlarm && residents.some(b => threatened(b))) {
        start('mob'); nextAlarm = clock + 8; return
      }
      if (s.ledge && !perchPoint(s.ledge).ok) { finish(); return }
      if (isLedge(s.name)) {
        const ready = birds[s.actor].mode === 'perch' && (!social(s.name) || birds[1].mode === 'perch')
        if (ready && s.acting < 0) s.acting = clock
        if (s.acting < 0) { if (t > 18) finish(); return }
        const elapsed = clock - s.acting
        const beat = Math.floor(elapsed * (s.name === 'drum' ? 2 : 0.8) + 0.5)
        if (beat > 0 && beat !== s.strike) {
          s.strike = beat
          if (s.name === 'peck' || s.name === 'drum' || s.name === 'tug') {
            const a = s.ledge!.el.animate([{translate:'0 0'}, {translate:'0 1.5px', offset:0.25}, {translate:'0 0'}], {duration:135, composite:'add'})
            animation.add(a); a.onfinish = () => animation.delete(a)
          }
          if (beat === 1 && s.name === 'cache') { cacheOwner = s.actor; hiddenCache = { ...s.ledge! }; retrieveAfter = clock + 18; carryUntil = clock }
          if (beat === 1 && (s.name === 'retrieve' || s.name === 'snatch')) {
            glyph = s.name === 'retrieve' ? '◆' : s.ledge!.el.textContent?.match(/[A-Za-z0-9]/)?.[0] ?? 'λ'
            carrier = s.actor; carryUntil = clock + 9
            if (s.name === 'retrieve') hiddenCache = undefined
          }
        }
        if (elapsed > 6 || ((s.name === 'retrieve' || s.name === 'snatch' || s.name === 'cache') && elapsed > 1.4)) {
          if (!social(s.name)) takeOff(birds[s.actor])
          finish()
        }
      } else if (territorial(s.name)) {
        const j = birds[2], p = phase(), elapsed = clock - s.since
        const durations = [3.5, 1.8, 2.3, 2, 1.8, 0.3, 1.1, 3, 2.2, 4]
        if (elapsed < durations[s.stage]) return
        if (p === 'probe' && s.name === 'eviction' && j.mode !== 'perch' && elapsed < 15) return
        if (p === 'grapple' && len(sub(j.p, birds[0].p)) > j.size * 0.75) {
          if (elapsed > 7) { s.stage = territoryPhases.indexOf('expel'); s.since = clock }
          return
        }
        if (p === 'alert' && j.mode !== 'fly') takeOff(j)
        if (p === 'grapple') { const [x,y] = toScreen(j.p); shed(x,y,0.75,mobile() ? 2 : 5); roll(j); roll(birds[0],1,-1) }
        if (p === 'expel' && toScreen(j.p)[0] < W + 60) return
        if (p === 'reunion') { finish(); return }
        s.stage++; s.since = clock
      } else {
        if (s.name === 'mob' && mouse && clock - mouse.t < 0.3) wary = Math.min(1, wary + dt * 0.22)
        if (s.name === 'courtship' && t > 3 && s.stage === 0) { roll(birds[0],0.85); roll(birds[1],1,-1); s.stage++ }
        if (s.name === 'scatter' && t > 1.6) { start('inspect'); return }
        if (t > (s.name === 'away' ? 23 : s.name === 'mob' ? 18 : 10)) finish()
      }
    }
    let nextAlarm = 0
    const mark = (b: Bird): number[] | undefined => {
      const s = scene
      if (!s || isLedge(s.name)) return
      const t = clock - s.started, side = b.id === 0 ? -1 : 1
      if (territorial(s.name)) {
        if (b.id === 2 && s.name === 'eviction' && s.stage < 2) return
        const [jx,jy] = toScreen(birds[2].p)
        return territoryMark(phase(), b.id, t, W, H, jx, jy)
      }
      if (s.name === 'away' && t < 17) return [W + 160 + b.id * 60, H * 0.23, 180]
      if (s.name === 'mob') return
      if (mouse && (s.name === 'inspect' || s.name === 'scatter')) {
        const m = mouse
        if (s.name === 'scatter') return [m.x + side * W * 0.48, m.y - 220, 180]
        const pass = (t + b.id * 2.4) % 4.8
        const radius = 120 + 70 * wary
        return [m.x + side * radius, m.y - 75 + Math.cos((pass - 2) * Math.PI / 2.4) * 70, 30]
      }
      const a = t * (s.name === 'thermal' ? 0.47 : 0.67)
      return [W * (0.5 + 0.29 * Math.cos(a)) + side * U() * 0.62, H * (0.37 + 0.11 * Math.sin(a)), 180 + Math.sin(a) * 95 + side * 22]
    }
    const onDown = (e: PointerEvent) => {
      onMove(e)
      dfog?.ripple(e.clientX, e.clientY, 0.6)
      if (!still && residents.some(b => screenDist(b) < 260)) {
        wary = 1; start('mob'); nextAlarm = clock + 8
        for (const b of residents) if (b.goal.kind === 'mob') { b.goal.phase = 'dive'; b.goal.t0 = clock; caw(b) }
      }
    }

    // what each one does next. They are a pair and behave like one: the male leads, the female keeps
    // station off his wing; when one goes down to a ledge the other lands beside it, and they leave together.
    const direct = () => {
      for (const b of residents) {
        if (b.mode !== 'fly' || clock < b.busyUntil || clock - b.takeoff < 2) continue
        if (b.goal.kind !== 'wander' && b.goal.kind !== 'follow') continue
        const o = other(b), r = Math.random()
        if (o.mode !== 'fly' || o.goal.kind === 'seek') {
          const pc = findPerch(b, o)
          const seat = o.perchAt ?? (o.goal.kind === 'seek' ? o.goal.perch : undefined)
          if (pc && seat) { b.goal = { kind: 'seek', perch: pc, face: (Math.sign(perchPoint(seat).x - perchPoint(pc).x) || 1) as 1 | -1, via: true }; continue }
          if (o.mode === 'perch' && r < 0.3) { b.goal = { kind: 'harass', who: o, until: clock + 5 }; b.busyUntil = clock + 5; continue }
        }
        if (b.id === 1) {
          // the female: on his wing, mirroring him, with the odd playful chase
          if (o.mode === 'fly' && r < 0.05) {
            const d = rnd(3, 5); b.goal = { kind: 'chase', who: o, until: clock + d }; o.goal = { kind: 'evade', from: b, until: clock + d }
            b.busyUntil = o.busyUntil = clock + d; caw(b); continue
          }
          if (o.mode === 'fly' && b.goal.kind !== 'follow') b.goal = { kind: 'follow', who: o, side: Math.random() < 0.5 ? 1 : -1, until: clock + rnd(25, 45) }
          continue
        }
        // the male leads: a ledge, a play roll, a look at the pointer, a pass through the cloud, or on
        const idle = mouse && clock - mouse.t > 2.5 && screenDist(b) < 900
        if (r < 0.22 && perches.length) {
          const pc = findPerch(b)
          if (pc) { b.goal = { kind: 'seek', perch: pc, face: Math.random() < 0.5 ? 1 : -1, via: true }; continue }
        }
        if (r < 0.34) { roll(b, Math.random() < 0.6 ? 0.5 : 1); continue }
        if (r < 0.62 && idle) { b.goal = { kind: 'orbit', a: Math.random() * Math.PI * 2, until: clock + rnd(7, 11) }; b.busyUntil = clock + 11; continue }
        if (r < 0.56) { const k = pick(banks.filter((k) => k.z < 1100)); const c = bankWorld(k); b.goal = { kind: 'wander', to: { x: c.x, y: c.y, z: k.z }, until: clock + 7 }; b.busyUntil = clock + 4 }
      }
    }
    let nextDirect = 1.5

    // ---------- flight ----------
    /**
     * A bird does not slide its velocity toward where it wants to go: it holds a heading and an airspeed.
     * It turns at a rate it builds up and lets off smoothly (no snap at the start or end of a turn), turns
     * tighter when slow than when fast, gains speed diving and pays for it climbing. Banking is then the
     * consequence of the turn, not a decoration (see animateFlight).
     */
    const fly = (b: Bird, desired: V3, dt: number, agility: number, top: number) => {
      let sp = len(b.vel) || 1
      let dir = scale(b.vel, 1 / sp)
      const dl = len(desired), want = dl > 1 ? scale(desired, 1 / dl) : dir
      const axis = cross(dir, want), s = len(axis), c = dot(dir, want)
      const maxTurn = agility * clamp(560 / sp, 0.9, 3.4)
      const rate = Math.min(Math.atan2(s, c) * 2.4, maxTurn)
      const wDes = s > 1e-4 ? scale(axis, rate / s) : c < 0 ? { x: 0, y: -maxTurn, z: 0 } : { x: 0, y: 0, z: 0 }
      b.w = add(b.w, sub(wDes, b.w), Math.min(1, dt * 4.5))
      dir = unit(add(dir, cross(b.w, dir), dt))
      sp += ((clamp(dl, 90, top) - sp) * 1.3 * agility + dir.y * 240) * dt
      b.vel = scale(dir, clamp(sp, 80, top))
    }
    const steer = (b: Bird, dt: number) => {
      const G = b.goal, now = clock
      let target = b.p, speed = 200, acc = 420
      let formation: V3 | undefined
      const waypoint = mark(b)
      if (!scene && threatened(b) && G.kind !== 'mob') mob(b)
      if (waypoint) {
        target = fromScreen(waypoint[0], waypoint[1], waypoint[2])
        speed = scene?.name === 'thermal' ? 200 : 370
        acc = 850
      } else if (G.kind === 'wander') {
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
        // beside and a touch behind, wingtip to wingtip: match his velocity, close smoothly on the slot
        const slot = add(add(w.p, f, -w.size * 0.55), { x: -f.z * G.side * w.size * 1.35, y: -w.size * 0.12, z: f.x * G.side * w.size * 1.35 })
        formation = add(w.vel, cap(sub(slot, b.p), 260), 1.7)
        target = slot; speed = len(formation); acc = 560
        // and the same wingbeat: flap when he flaps, glide when he glides, in phase
        b.flapUntil = w.flapUntil; b.glideUntil = w.glideUntil
        b.phase += wrapPi(w.phase - b.phase - 0.35) * Math.min(1, dt * 1.5)
        if (w.rollT0 > b.rollT0 + 0.2 && now - w.rollT0 < 0.5) roll(b, w.rollAmt, w.rollDir)  // mirrors the leader's roll
        if (now > G.until || w.mode !== 'fly') wander(b)
      } else if (G.kind === 'orbit') {
        // stalking: a slow circle round the pointer, watching it
        if (!mouse || now > G.until) wander(b, true)
        else {
          G.a += dt * 0.5
          const R = mobile() ? 120 : 170
          target = fromScreen(mouse.x + Math.cos(G.a) * R, mouse.y + Math.sin(G.a) * R * 0.55, 60 + Math.sin(G.a * 2) * 40)
          // stalking turns into an attack now and then
          if (Math.random() < dt * 0.25) { mob(b); if (b.goal.kind === 'mob') { b.goal.phase = 'dive'; b.goal.t0 = now }; caw(b) }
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
        // mobbing the pointer the way crows and ravens mob a hawk: circle it, calling, then dive at it
        // bill first, strike it, climb away, come round again.
        if (!mouse || now - mouse.t > 8 && G.phase === 'circle' && now - G.t0 > 3) { wander(b, true); b.busyUntil = now + 3 }
        else {
          const m = mouse
          if (G.phase === 'circle') {
            G.a += dt * 0.9 * G.side
            const R = mobile() ? 110 : 150
            target = fromScreen(m.x + Math.cos(G.a) * R, m.y - 40 + Math.sin(G.a) * R * 0.5, 40)
            speed = 240; acc = 600
            if (now - G.t0 > rnd(0.8, 1.6)) { G.phase = 'dive'; G.t0 = now; caw(b) }
          } else if (G.phase === 'dive') {
            // straight at it, bill first, aiming a little past so it arrives at speed
            const [x, y] = toScreen(b.p), dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 1
            target = fromScreen(m.x + (dx / d) * 40, m.y + (dy / d) * 40, 0)
            speed = 420; acc = 1100; b.stare = 1; b.caw = Math.max(b.caw ?? 0, 0.6)
            const [bx, by] = toScreen(add(b.p, unit(b.vel), b.size * 0.64))
            if (Math.hypot(m.x - bx, m.y - by) < 30 + b.size * scaleAt(b.p.z) * 0.15) { peck(b, m.x, m.y); G.phase = 'pull'; G.t0 = now; G.passes++; b.flapUntil = now + 0.9 }
            else if (now - G.t0 > 2.6) { G.phase = 'pull'; G.t0 = now; G.passes++; b.flapUntil = now + 0.9 }
          } else {
            const [x, y] = toScreen(b.p)
            target = fromScreen(x + b.vel.x * 0.5, Math.min(y, m.y) - 120, 60)
            speed = 280; acc = 700
            if (now - G.t0 > 0.9) {
              if (G.passes >= 4 + Math.floor(Math.random() * 3) || !threatened(b) && Math.random() < 0.25) { wander(b, true); b.busyUntil = now + 4 }
              else { G.phase = 'circle'; G.t0 = now; G.side = Math.random() < 0.6 ? G.side : -G.side as 1 | -1 }
            }
          }
        }
      }

      const to = sub(target, b.p), dist = len(to)
      let desired = formation ?? scale(unit(to), Math.min(speed, dist * 2.2 + (waypoint ? 0 : 80)))
      // stay in the frame (softly), and apart from the other one
      const [sx, sy] = toScreen(b.p)
      const edge = { x: 0, y: 0, z: 0 }
      if (sx < W * 0.03) edge.x += 1; if (sx > W * 0.97) edge.x -= 1
      if (sy < H * 0.1) edge.y += 1; if (sy > H * 0.9) edge.y -= 1
      if (b.p.z < -60) edge.z += 1; if (b.p.z > 1300) edge.z -= 1
      if (!waypoint) desired = add(desired, edge, 240)
      const o = other(b)
      if (o.mode === 'fly' && !waypoint) { const d = sub(b.p, o.p), l = len(d); if (l < b.size * 1.1 && l > 0.01) desired = add(desired, d, 140 / l) }
      const top = G.kind === 'mob' ? 460 : 360
      const before = b.vel
      fly(b, desired, dt, clamp(acc / 470, 0.85, 2.6) * (waypoint ? 1.25 : 1), top)
      b.p = add(b.p, b.vel, dt)
      const a = scale(sub(b.vel, before), 1 / Math.max(dt, 1e-3))
      return a
    }

    const animateFlight = (b: Bird, a: V3, dt: number) => {
      const v = b.vel, sp = len(v) || 1
      // a coordinated turn: it banks just enough that lift points into the turn, so the bank builds and
      // eases with the turn itself
      b.bank += (clamp(Math.atan(sp * b.w.y / 620), -1.05, 1.05) - b.bank) * Math.min(1, dt * 4)
      b.sit = Math.max(0, (b.sit ?? 0) - dt * 4)
      // ravens fly in bouts: a run of deep beats, then a long glide on flat wings; climbing means flapping
      const climb = -v.y / sp, push = (a.x * v.x + a.y * v.y + a.z * v.z) / sp
      if (clock > b.glideUntil && clock > b.flapUntil) { b.flapUntil = clock + rnd(0.9, 1.6); b.glideUntil = b.flapUntil + rnd(1.8, 4.2) }
      const bout = clock < b.flapUntil
      const mustFlap = climb > 0.25 || push > 260
      const g = scene?.name === 'thermal' ? 0.98 : bout || mustFlap ? 0 : climb < -0.2 ? 1 : 0.9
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
      const intercept = scene && territorial(scene.name) && (phase() === 'grapple' || phase() === 'tumble')
      const talons = intercept ? 0.9 : b.goal.kind === 'mob' && b.goal.phase === 'dive' ? 0.85 : 0
      b.legs += (talons - b.legs) * Math.min(1, dt * 5)
      b.perch = b.legs; b.ground = undefined
      b.v = v; b.up = undefined
      // head: glances, cocks, and in the stalk and the mob it fixes on the pointer
      const fix = scene?.name === 'inspect' || scene?.name === 'mob' || b.goal.kind === 'orbit' || b.goal.kind === 'mob'
      const look = fix ? 0.9 : Math.sin(clock * 0.7 + b.id * 2) * 0.3
      b.head += (look - b.head) * Math.min(1, dt * 3)
      b.stare = lerp(b.stare ?? 0, fix || b.goal.kind === 'chase' ? 1 : 0, Math.min(1, dt * 2))
    }

    // landing: brake, flare (wings wide, body up), legs down, settle
    const land = (b: Bird, dt: number) => {
      const pp = perchPoint(b.perchAt!)
      if (!pp.ok) { takeOff(b); return }
      if (!scene && threatened(b)) { takeOff(b); mob(b); return }
      const target = { x: pp.x, y: pp.y - bodyH(b), z: 0 }
      const d = sub(target, b.p), dist = len(d)
      const a = cap(sub(scale(unit(d), Math.min(240, dist * 3.2)), b.vel), 900)
      b.vel = add(b.vel, a, dt)
      b.p = add(b.p, b.vel, dt)
      if (clock - b.landT > 1.2) b.p = add(b.p, d, Math.min(1, dt * 4 * (clock - b.landT)))
      const near = smooth(150, 10, dist)
      b.ground = pp.y; b.perch = near; b.legs = near; b.sit = near * 0.6
      b.glide = lerp(0.2, 0, near); b.g = 0; b.fold = 0
      b.phase += dt * Math.PI * 2 * lerp(3, 4.4, near)
      b.bank *= 1 - Math.min(1, dt * 4); b.roll = 0
      b.v = add(scale(unit(b.vel), 1 - near), { x: b.face * Math.cos(0.9), y: -Math.sin(0.9), z: 0.2 }, near)
      b.tailSpread = lerp(0.3, 0.65, near)
      if (dist < 6 && (len(b.vel) < 140 || clock - b.landT > 2)) {
        b.mode = 'perch'; b.p = target; b.vel = { x: 0, y: 0, z: 0 }
        b.leaveAt = clock + rnd(10, 26); b.nextAct = clock + rnd(0.4, 1.4); b.yaw = b.face > 0 ? 0 : Math.PI
        // landing beside its mate: they will go together
        const o = other(b)
        if (o.mode === 'perch' && o.perchAt?.el === b.perchAt?.el) b.leaveAt = o.leaveAt + rnd(0.4, 1.2)
      }
    }

    // perched: on the edge of the box, very much awake
    const perch = (b: Bird, dt: number) => {
      const pp = perchPoint(b.perchAt!)
      if (!pp.ok || clock > b.leaveAt) { takeOff(b); return }
      // its mate just left this ledge: follow it off, a beat behind
      const mate = b.id < 2 ? birds[1 - b.id] : undefined
      if (!scene && mate && mate.mode === 'fly' && mate.leftFrom === b.perchAt?.el && clock - mate.takeoff < 2) b.leaveAt = Math.min(b.leaveAt, mate.takeoff + 0.7)
      b.sit = Math.min(1, (b.sit ?? 0) + dt * 3)
      const md = screenDist(b)
      // the pointer coming: it calls at it, and if it comes close, it goes for it
      if (!scene && threatened(b) && md < 240) {
        caw(b); takeOff(b, mouse ? { x: mouse.x - toScreen(b.p)[0], y: -1 } : undefined); mob(b)
        if (b.goal.kind === 'mob') { b.goal.phase = 'dive'; b.goal.t0 = clock }
        return
      }
      if (md < 360 && !b.act && clock - b.cawT > 2.5 && Math.random() < dt * 1.2) b.act = { kind: 'caw', t0: clock, dur: 1.3, arg: 2 }
      if (!scene && !b.act && clock > b.nextAct) {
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
      const performing = scene && isLedge(scene.name) && scene.acting >= 0 && (b.id === scene.actor || social(scene.name))
      let sway = 0
      if (performing && scene && isLedge(scene.name)) {
        const pose = ledgePose(scene.name, clock - scene.acting, b.id)
        pitch = pose.pitch; headT = pose.head; fold = pose.fold; cawv = pose.gape; hackle = pose.hackle
        b.droop = pose.droop; b.stretch = pose.stretch; b.foot = pose.foot; sway = pose.bank
        if (pose.walk) {
          const pc = b.perchAt!
          pc.fx = clamp(pc.fx + dt * 0.1 * b.face * pose.walk, 0.08, 0.92)
          if (pc.fx >= 0.92 || pc.fx <= 0.08) b.face = pc.fx >= 0.92 ? -1 : 1
        }
      }
      b.head += (headT - b.head) * Math.min(1, dt * 7)
      b.yaw += ((b.face > 0 ? 0 : Math.PI) - b.yaw) * Math.min(1, dt * 10)
      const target = { x: pp.x, y: pp.y - bodyH(b) - hop, z: 0 }
      b.p = add(b.p, sub(target, b.p), Math.min(1, dt * 18))
      b.ground = pp.y
      b.perch = Math.min(1, (b.perch ?? 0) + dt * 3); b.legs = b.perch
      b.caw = cawv; b.hackle = hackle
      b.fold = fold; b.glide = glide; b.g = 1
      b.phase += dt * Math.PI * 2 * 4 * flap
      b.bank = sway; b.roll = 0; b.tailSpread = 0.15 + (A?.kind === 'caw' ? 0.25 * Math.sin(Math.PI * t) : 0)
      const pt = (b.pitch = lerp(b.pitch ?? pitch, pitch, Math.min(1, dt * 6)))
      b.v = { x: Math.cos(b.yaw) * Math.cos(pt), y: -Math.sin(pt), z: Math.sin(b.yaw) * 0.6 + 0.22 }
    }

    const step = (dt: number) => {
      clock += dt
      if (clock > perchScan) { scanPerches(); perchScan = clock + 1 }
      if (!still) tickScene(dt)
      if (!scene && clock > nextDirect) { direct(); nextDirect = clock + rnd(1.5, 3) }
      for (const b of birds) {
        b.size = U() * b.mul
        if (b.mode === 'fly') { const a = steer(b, dt); animateFlight(b, a, dt) }
        else if (b.mode === 'land') land(b, dt)
        else perch(b, dt)
        // calls: in flight now and then, and whenever something sets one off
        if (!scene && b.mode === 'fly' && clock > b.nextCaw) { caw(b); b.nextCaw = clock + rnd(7, 16) }
        const c = (clock - b.cawT) / 0.8
        if (c >= 0 && c <= 1) { const v = Math.sin(Math.PI * clamp(c * 2, 0, 1)) * (c < 0.5 ? 1 : 0) + (c > 0.5 ? 0.8 * Math.sin(Math.PI * (c - 0.5) * 2) : 0); b.caw = Math.max(b.caw ?? 0, v); b.hackle = Math.max(b.hackle ?? 0, v) }
        else if (b.mode !== 'perch') { b.caw = 0; b.hackle = 0 }
        // blinks (both lids, quick), and the wink (one lid, slow)
        if (clock > b.blinkNext) { b.blinkT = clock; b.blinkNext = clock + rnd(2, 6) }
        const bl = (clock - b.blinkT) / 0.16, wk = (clock - b.winkT) / 0.55
        const blink = bl >= 0 && bl <= 1 ? Math.sin(Math.PI * bl) : 0
        const wink = wk >= 0 && wk <= 1 ? Math.min(1, Math.sin(Math.PI * wk) * 1.6) : 0
        b.blink = Math.max(blink, wink); b.blink2 = blink
        if (scene && isLedge(scene.name) && scene.acting >= 0 && (b.id === scene.actor || social(scene.name))) {
          const lids = ledgePose(scene.name, clock - scene.acting, b.id).lids
          b.blink = Math.max(b.blink, lids); b.blink2 = Math.max(blink, lids)
        }
        if (scene && territorial(scene.name) && b.id < 2 && (phase() === 'alert' || phase() === 'victory') || scene?.name === 'mob') {
          const alarm = scene?.name === 'mob' || phase() === 'alert'
          const pulse = Math.max(0, Math.sin((clock - b.id * 0.4) * (alarm ? 9 : 4)))
          b.caw = pulse; b.hackle = 0.6 + pulse * 0.4; b.droop = pulse * 0.35
        } else if (b.mode === 'fly') b.droop = 0
        // haze and fog
        const fog = fogAt(b.p)
        b.alpha = (1 - smooth(1400, 2400, b.p.z)) * (1 - 0.6 * fog) * 0.95
        if (b.id === 2) b.alpha *= 0.74
        if (fog > 0.15 && Math.random() < dt * (mobile() ? 8 : 22) * fog) {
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

    // ---------- dithered fog: the ravens part it as they fly, the pointer brushes it, it closes again ----------
    let fogDrawnAt = -1
    const lastSeen = new Map<number, [number, number]>(), ravenWas = new Map<number, [number, number]>()
    let lastPointer: [number, number] | null = null
    const renderFog = () => {
      if (!dfog || (fogDrawnAt >= 0 && clock - fogDrawnAt < 1 / 30 && !still)) return
      const dt = fogDrawnAt < 0 ? 1 / 30 : Math.min(0.1, clock - fogDrawnAt); fogDrawnAt = clock
      // each flying raven carves a soft corridor, stamped along its path so a fast pass leaves no gaps
      for (const b of birds) {
        const [x, y] = toScreen(b.p), prev = lastSeen.get(b.id)
        lastSeen.set(b.id, [x, y])
        if (b.mode !== 'fly' || x < -80 || x > W + 80 || y < -80 || y > H + 80) continue
        const r = Math.max(22, b.size * scaleAt(b.p.z) * 1.15)
        const [px, py] = prev ?? [x, y], n = Math.min(24, Math.ceil(Math.hypot(x - px, y - py) / (r * 0.3)))
        for (let i = 1; i <= Math.max(1, n); i++) dfog.clear(lerp(px, x, i / Math.max(1, n)), lerp(py, y, i / Math.max(1, n)), r, 0.5 * b.alpha)
      }
      // the pointer only while it moves, and gently: a breath through the fog, not a spotlight
      if (mouse && clock - mouse.t < 0.15) {
        const sp = Math.hypot(mouse.vx, mouse.vy), s = sp < 60 ? 0 : Math.min(0.45, 0.2 + sp / 5000)
        if (s > 0) {
          const [px, py] = lastPointer ?? [mouse.x, mouse.y], n = Math.min(12, Math.ceil(Math.hypot(mouse.x - px, mouse.y - py) / 20))
          for (let i = 1; i <= Math.max(1, n); i++) dfog.clear(lerp(px, mouse.x, i / Math.max(1, n)), lerp(py, mouse.y, i / Math.max(1, n)), 80, s)
        }
        lastPointer = [mouse.x, mouse.y]
      } else lastPointer = null
      const moving = !!mouse && !syntheticPointer && clock - mouse.t < 0.1
      if (mouse && !syntheticPointer) dfog.pointer(mouse.x, mouse.y, moving ? mouse.vx : 0, moving ? mouse.vy : 0, true)
      else dfog.pointer(-1e4, -1e4, 0, 0, false)
      dfog.ravens(birds.slice(0, 2).map((b) => {
        const [x, y] = toScreen(b.p), prev = ravenWas.get(b.id) ?? [x, y]
        ravenWas.set(b.id, [x, y])
        return { x, y, vx: (x - prev[0]) / dt, vy: (y - prev[1]) / dt, s: b.mode === 'fly' ? b.alpha : 0 }
      }))
      const banksNow = banks.map((k) => {
        const c = bankWorld(k), [sx, sy] = toScreen({ x: c.x, y: c.y, z: k.z }), { w, h } = bankPx(k)
        return { x: sx / W, y: sy / H, rx: w / 2 / W, ry: h / 2 / H, a: (1 - smooth(2200, 3200, k.z) * 0.5) * (mobile() ? 0.8 : 1) }
      })
      dfog.render({
        dt, time: still ? 0 : clock, drift: [0, scrollY / H * 0.7], banks: banksNow,
        color: [158, 170, 206], alpha: 0.36,
      })
    }

    // Keep the animated surface near the flock. A full-screen transparent canvas
    // behind translucent cards makes the browser composite the entire viewport.
    const draw = () => {
      let left = W, right = 0, top = H, bottom = 0
      const include = (x: number, y: number, r: number) => {
        left = Math.min(left, x-r); right = Math.max(right, x+r)
        top = Math.min(top, y-r); bottom = Math.max(bottom, y+r)
      }
      for (const b of birds) {
        include(...toScreen(b.p), b.size * scaleAt(b.p.z) * 1.7 + 16)
        for (const tip of b.trail) { include(...tip.a,4); include(...tip.b,4) }
        for (const q of b.vapour) include(q.x,q.y,q.r+2)
      }
      for (const q of feathers) include(q.x,q.y,q.s*1.4+2)
      for (const h of hits) if (clock - h.t < 0.4) include(h.x, h.y, 26)
      // Quantize the bounds so the backing store can be reused between frames.
      const tile = 128
      const originX = Math.floor(clamp(left,0,W) / tile) * tile
      const originY = Math.floor(clamp(top,0,H) / tile) * tile
      const width = Math.max(1, Math.ceil(clamp(right,0,W)/tile)*tile-originX)
      const height = Math.max(1, Math.ceil(clamp(bottom,0,H)/tile)*tile-originY)
      const pixelsW = Math.ceil(width*dpr), pixelsH = Math.ceil(height*dpr)
      if (pixelsW !== cv.width || pixelsH !== cv.height) {
        cv.width = pixelsW; cv.height = pixelsH
        cv.style.width = width+'px'; cv.style.height = height+'px'
      }
      cv.style.transform = `translate3d(${originX}px,${originY}px,0)`
      ctx.setTransform(dpr,0,0,dpr,-originX*dpr,-originY*dpr)
      ctx.clearRect(originX,originY,width,height)
      const items: { z: number; f: () => void }[] = []
      // Fog has no sharp edges. Refresh its own low-resolution layer as the banks drift.
      if (dfog) renderFog()
      else if (haze && clock >= nextFog) {
        haze.setTransform(fogCanvas.width / W,0,0,fogCanvas.height / H,0,0)
        haze.clearRect(0,0,W,H)
        for (const k of banks) {
          const c = bankWorld(k), [sx,sy] = toScreen({x:c.x,y:c.y,z:k.z})
          const {w,h} = bankPx(k)
          haze.globalAlpha = (1 - smooth(2200,3200,k.z)*0.5) * (mobile() ? 0.8 : 1)
          haze.drawImage(k.sprite,sx-w/2,sy-h/2,w,h)
        }
        haze.globalAlpha = 1
        const wash = haze.createLinearGradient(0,H*0.72,0,H)
        const wc = '60,68,92'
        wash.addColorStop(0,`rgba(${wc},0)`); wash.addColorStop(1,`rgba(${wc},0.12)`)
        haze.fillStyle = wash; haze.fillRect(0,H*0.72,W,H*0.28)
        nextFog = clock + 0.42
      }
      for (const b of birds) items.push({ z: b.p.z, f: () => {
        for (const q of b.vapour) {
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r)
          const vc = '170,182,210'
          g.addColorStop(0, `rgba(${vc},${q.a})`); g.addColorStop(1, `rgba(${vc},0)`)
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill()
        }
        // wingtip trails: long, fading with age, a soft glow under a fine core
        const tr = b.trail
        if (tr.length > 2) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = b.color; ctx.lineCap = 'round'
          for (const pass of [{ w: 4, a: 0.1 }, { w: 1.1, a: 0.5 }]) {
            ctx.lineWidth = pass.w
            for (const s of ['a', 'b'] as const) {
              // Adjacent trail segments share a stroke as their opacity fades.
              let band = -1
              for (let i = 1; i < tr.length; i++) {
                const p0 = tr[i - 1][s], p1 = tr[i][s]
                if (Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) > 90) continue
                const age = 1 - (clock - tr[i].t) / TRAIL_S
                const level = Math.floor(age * age * 10)
                if (band !== level) {
                  if (band >= 0) ctx.stroke()
                  ctx.beginPath(); band = level
                  ctx.globalAlpha = (level + 0.3) / 10.3 * pass.a * b.alpha
                }
                ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1])
              }
              if (band >= 0) ctx.stroke()
            }
          }
          ctx.restore()
        }
        if ((b.id === carrier && carryUntil > clock) || (b.id === scene?.actor && scene.name === 'cache' && scene.strike < 1)) {
          const beak = add(b.p, unit(b.v), b.size * 0.64)
          const [x,y] = toScreen(beak)
          ctx.save(); ctx.fillStyle = '#b3cfc1'; ctx.font = '9px monospace'
          ctx.fillText(scene?.name === 'cache' ? '◆' : glyph, x, y); ctx.restore()
        }
        const [cx,cy] = toScreen(b.p), radius = b.size * scaleAt(b.p.z) * 1.7
        if (cx < -radius || cx > W+radius || cy < -radius || cy > H+radius) return
        const out = drawRaven3d(ctx,b,W/2,H/2,`rgba(130,148,200,${0.3+0.2*(b.perch??0)})`)
        if (out.visible && out.tips.length === 2 && b.mode === 'fly') {
          // smooth the tips' offsets from the body over the wingbeat: the trail flows as a ribbon, not a scribble
          const [p, q] = out.tips, cx = out.sx, cy = out.sy, s0 = b.tipS, k = 0.1
          const o: [number, number, number, number] = [p[0] - cx, p[1] - cy, q[0] - cx, q[1] - cy]
          const T = (b.tipS = s0 ? [s0[0] + (o[0] - s0[0]) * k, s0[1] + (o[1] - s0[1]) * k, s0[2] + (o[2] - s0[2]) * k, s0[3] + (o[3] - s0[3]) * k] : o)
          if (!tr.length || clock - tr[tr.length - 1].t >= (mobile() ? 0.085 : 0.055)) tr.push({ a: [cx + T[0], cy + T[1]], b: [cx + T[2], cy + T[3]], t: clock })
        } else b.tipS = undefined
      } })
      items.sort((a, b) => b.z - a.z)
      for (const it of items) it.f()
      // strikes on the pointer: a quick ring, gone in a third of a second
      for (const h of hits) {
        const k = (clock - h.t) / 0.35
        if (k < 0 || k > 1) continue
        ctx.save(); ctx.globalAlpha = (1 - k) * 0.85; ctx.strokeStyle = '#ff6b5b'; ctx.lineWidth = 1.4 * (1 - k) + 0.4
        ctx.beginPath(); ctx.arc(h.x, h.y, 5 + k * 18, 0, Math.PI * 2); ctx.stroke(); ctx.restore()
      }
      // shed feathers, drifting down
      for (const q of feathers) {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.globalAlpha = Math.min(1, q.a)
        ctx.fillStyle = '#0b0c11'; ctx.strokeStyle = 'rgba(150,165,210,0.35)'; ctx.lineWidth = 0.6
        ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(-q.s * 1.2, 0); ctx.lineTo(q.s, 0); ctx.stroke()
        ctx.restore()
      }
    }

    const samples: { work: number; interval: number }[] = []
    const loop = (now: number) => {
      const interval = now - last, dt = Math.min(0.05, interval / 1000); last = now
      if (!document.hidden) {
        const before = debug ? performance.now() : 0
        step(dt); draw()
        if (debug) { samples.push({work:performance.now()-before, interval}); if (samples.length > 900) samples.shift() }
      }
      raf = requestAnimationFrame(loop)
    }
    const visibility = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (!document.hidden && !still) raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', visibility)
    const onResize = () => { resize(); if (still) draw() }
    const onScroll = () => { scrollY = window.scrollY; nextFog = -1 }
    addEventListener('resize', onResize); addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerout', onOut)
    if (debug) Object.assign(window, { __sky: { birds, samples, scenes: [...airScenes, ...ledgeScenes], scene: start, state: () => ({...scene, phase: scene && territorial(scene.name) ? phase() : undefined, cached: !!hiddenCache, energy: [...energy], timeApart, wary}),
      positions: () => birds.map(b => toScreen(b.p)), fog: () => ({ wake: dfog?.peek(), mouse, modes: birds.map(b => b.mode) }),
      advance: (seconds: number) => { if (!still) for (let i = 0; i < Math.min(25,seconds)*60; i++) step(1/60); draw() },
      portrait: (i: number) => {
        const b = birds[i], cv = document.createElement('canvas'); cv.width = 300; cv.height = 220
        const p = {x:150, y:110, z:0}, size = 105
        drawRaven3d(cv.getContext('2d')!, {...b, p, size, ground: b.ground === undefined ? undefined : p.y + (b.ground-b.p.y)*size/b.size},150,110,'#51566a')
        return cv.toDataURL()
      }, perches: () => perches, land: (i: number) => { scanPerches(); const pc = findPerch(birds[i]); if (pc) { birds[i].goal = { kind: 'seek', perch: pc, face: 1, via: false } } return !!pc }, clock: () => clock } })
    if (still) { step(0.016); draw() } else visibility()
    return () => {
      if (debug) Reflect.deleteProperty(window, '__sky')
      dfog?.dispose()
      for (const a of animation) a.cancel()
      document.removeEventListener('visibilitychange', visibility)
      cancelAnimationFrame(raf); removeEventListener('resize', onResize); removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown); document.removeEventListener('pointerout', onOut)
    }
  }, [on, still])
  if (!on) return null
  return <>
    <canvas ref={fogRef} aria-hidden className="pointer-events-none transform-gpu fixed inset-0 -z-10 h-dvh w-screen [image-rendering:pixelated]" />
    <div data-perch data-screen-edge aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[3px]" />
    <canvas data-raven-sky ref={ref} aria-hidden className="pointer-events-none fixed top-0 left-0 -z-10 max-w-none" />
  </>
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
