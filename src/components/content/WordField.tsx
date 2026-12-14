'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Field } from '@/lib/wordfield'
import { focusOn } from '@/lib/focus'

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; item: number; seed: number }
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))

/**
 * The page's word in dots. Each item owns a vertical slice of the letters (oldest left), in its colour.
 * On arrival the dots drift in from a scatter and settle; the cursor parts them softly and they ease back;
 * hovering a slice lights that item and names it, clicking opens it. A slow shimmer is all it does alone.
 */
export function WordField({ field }: { field: Field }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const [hover, setHover] = useState<number | null>(null)
  const hoverRef = useRef<number | null>(null)
  const n = field.items.length

  useEffect(() => {
    const el = wrap.current!, c = cvs.current!, ctx = c.getContext('2d')!
    const colors = field.items.map((i) => hex(i.color))
    // at rest the dots are lifted a little toward paper, so the word reads; the lit slice shows its true colour
    const rest = colors.map((c) => c.map((v, k) => Math.round(v * 0.68 + [247, 242, 238][k] * 0.32)))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let dots: Dot[] = [], W = 0, H = 0, dpr = 1, step = 4, raf = 0, visible = true, t0 = performance.now(), last = t0
    const mouse = { x: -1e4, y: -1e4, on: false }
    let edges: number[] = []

    const build = async () => {
      await document.fonts.ready
      W = el.clientWidth; dpr = Math.min(2, devicePixelRatio || 1)
      step = W < 500 ? 3 : 3.5
      const family = getComputedStyle(document.documentElement).getPropertyValue('--font-baskerville').trim() || 'serif'
      // fit the word to the width
      const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true })!
      let size = 100; o.font = `italic 400 ${size}px ${family}`
      size = Math.min(size * (W * 0.96) / o.measureText(field.word).width, W * 0.5)
      o.font = `italic 400 ${size}px ${family}`
      const m = o.measureText(field.word)
      H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + size * 0.16)
      off.width = W; off.height = H
      o.font = `italic 400 ${size}px ${family}`; o.fillStyle = '#fff'; o.textBaseline = 'alphabetic'
      const x0 = (W - m.width) / 2 - m.actualBoundingBoxLeft * 0, y0 = m.actualBoundingBoxAscent + size * 0.08
      o.fillText(field.word, x0, y0)
      const px = o.getImageData(0, 0, W, H).data
      const pts: [number, number][] = []
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 120) pts.push([x, y])
      const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0])) + 1
      edges = Array.from({ length: n + 1 }, (_, i) => minX + ((maxX - minX) * i) / n)
      const old = dots
      dots = pts.map(([x, y], i) => {
        const item = Math.min(n - 1, Math.floor(((x - minX) / (maxX - minX)) * n))
        const prev = old[i]
        const sx = prev ? prev.x : x + (Math.random() - 0.5) * W * 0.5, sy = prev ? prev.y : y + (Math.random() - 0.5) * H * 1.6
        return { hx: x, hy: y, x: reduce ? x : sx, y: reduce ? y : sy, vx: 0, vy: 0, item, seed: Math.random() * 6.28 }
      })
      c.width = W * dpr; c.height = H * dpr; c.style.height = `${H}px`
      t0 = performance.now()
      kick()
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const t = (now - t0) / 1000, still = reduce || focusOn()
      const hv = hoverRef.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H)
      const s = step <= 3 ? 1.7 : 2, R = 60
      let moving = false
      for (const d of dots) {
        if (!still) {
          // spring home, parted by the cursor
          let ax = (d.hx - d.x) * 7, ay = (d.hy - d.y) * 7
          if (mouse.on) {
            const dx = d.x - mouse.x, dy = d.y - mouse.y, q = dx * dx + dy * dy
            if (q < R * R && q > 0.01) { const f = 1 - Math.sqrt(q) / R, k = (f * f * 900) / Math.sqrt(q); ax += dx * k; ay += dy * k }
          }
          // arrival: a slow ease, staggered by place in the word
          const arrive = Math.min(1, Math.max(0, (t - (d.hx / W) * 0.5) / 1.4))
          const damp = Math.exp(-dt * (6 + 4 * (1 - arrive)))
          d.vx = (d.vx + ax * dt * (0.25 + 0.75 * arrive)) * damp; d.vy = (d.vy + ay * dt * (0.25 + 0.75 * arrive)) * damp
          d.x += d.vx * dt; d.y += d.vy * dt
          if (Math.abs(d.vx) + Math.abs(d.vy) > 0.5 || Math.abs(d.hx - d.x) > 0.3) moving = true
        } else { d.x = d.hx; d.y = d.hy }
        const [r, g, b] = hv === d.item ? colors[d.item] : rest[d.item]
        const shimmer = still ? 1 : 0.82 + 0.18 * Math.sin(t * 0.9 + d.hx * 0.018 + d.seed * 0.35)
        const a = hv === null ? 0.8 * shimmer : hv === d.item ? 1 : 0.22
        ctx.fillStyle = `rgba(${r},${g},${b},${a})`
        const z = hv === d.item ? s * 1.25 : s
        ctx.fillRect(d.x - z / 2, d.y - z / 2, z, z)
      }
      // keep going while anything moves or the shimmer is wanted; stop when idle in focus
      if (visible && (!still || moving)) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

    const pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const sliceAt = (x: number, y: number) => {
      if (y < -10 || y > H + 10) return null
      for (let i = 0; i < n; i++) if (x >= edges[i] && x < edges[i + 1]) return i
      return null
    }
    const move = (e: PointerEvent) => {
      const [x, y] = pos(e); mouse.x = x; mouse.y = y; mouse.on = true
      const k = sliceAt(x, y); if (k !== hoverRef.current) { hoverRef.current = k; setHover(k) }
      kick()
    }
    const leave = () => { mouse.on = false; hoverRef.current = null; setHover(null); kick() }
    // on touch the first tap names the slice, a second tap on it opens it
    let armed: number | null = null
    const click = (e: PointerEvent) => {
      const [x, y] = pos(e); const k = sliceAt(x, y)
      if (k === null) return
      if (matchMedia('(hover: none)').matches && armed !== k) { armed = k; hoverRef.current = k; setHover(k); kick(); return }
      router.push(field.items[k].href)
    }
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave); c.addEventListener('click', click as EventListener)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() })
    io.observe(c)
    const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - W) > 2) build() })
    ro.observe(el)
    const onFocus = () => kick()
    addEventListener('ravens:toggle', onFocus)
    build()
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('ravens:toggle', onFocus); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); c.removeEventListener('click', click as EventListener) }
  }, [field, n, router])

  const shown = hover !== null ? field.items[hover] : null
  return (
    <div ref={wrap} className="relative w-full">
      <canvas ref={cvs} className={`block w-full ${hover !== null ? 'cursor-pointer' : ''}`} aria-hidden />
      <div className="mt-4 min-h-[2.75rem] border-t border-paper/[0.07] pt-3">
        {shown ? (
          <div key={hover} className="min-w-0 animate-[wf-in_0.35s_ease-out]">
            <div className="truncate text-sm text-paper">{shown.title}</div>
            <div className="mt-0.5 font-mono text-[0.62rem] uppercase tracking-[0.18em]" style={{ color: shown.color }}>{shown.meta}</div>
          </div>
        ) : (
          <div className="font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.18em] text-dim">
            <span className="text-paper/70">{n}</span> {field.noun} · one slice each · oldest → newest
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-dim">
          {field.legend.map((l) => <span key={l.label} className="flex items-center gap-1.5"><span className="size-1.5" style={{ background: l.color }} />{l.label}</span>)}
      </div>
      {/* the same items for keyboards and screen readers */}
      <ul className="sr-only">{field.items.map((i) => <li key={i.href}><a href={i.href}>{i.title}</a></li>)}</ul>
    </div>
  )
}
