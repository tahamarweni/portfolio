'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Field } from '@/lib/wordfield'
import { focusOn } from '@/lib/focus'

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; item: number; seed: number }
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
// the text colour of the current theme (off-white on dark, slate on blanc cassé), as [r, g, b]
const paperRgb = () => hex(getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim() || '#f7f2ee')
const TOP = 34, BOTTOM = 22 // room above the letters for the arcs, below for the years
const WAVE = 9 // seconds between the slow waves that run oldest → newest

/**
 * The page's word in dots, one vertical slice per item, oldest left.
 * - arrival: the dots drift in from a scatter and settle, left to right
 * - alone: a slow shimmer, a soft wave along the timeline every few seconds, the newest slice breathing
 * - cursor: the dots part around it; the slice under it lifts and lights, its relatives light softly and are
 *   joined to it by thin arcs above the word, and a hairline drops to the caption
 * - click: the slice unravels toward the cursor, then the page opens
 * Focus mode and reduced motion hold it still.
 */
export function WordField({ field }: { field: Field }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const [hover, setHover] = useState<number | null>(null)
  const [lineX, setLineX] = useState<number | null>(null)
  const hoverRef = useRef<number | null>(null)
  const n = field.items.length
  const related = hover === null ? 0 : field.items.filter((it, i) => i !== hover && it.group === field.items[hover].group).length

  useEffect(() => {
    const el = wrap.current!, c = cvs.current!, ctx = c.getContext('2d')!
    const colors = field.items.map((i) => hex(i.color))
    let paper = paperRgb()
    let rest = colors.map((col) => col.map((v, k) => Math.round(v * 0.68 + paper[k] * 0.32)))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let dots: Dot[] = [], W = 0, H = 0, dpr = 1, step = 4, raf = 0, visible = true, t0 = performance.now(), last = t0
    let edges: number[] = [], tops: number[] = [], base = 0, mono = 'monospace'
    const mouse = { x: -1e4, y: -1e4, on: false }
    const lift = new Float32Array(n) // per-slice eased hover amount, so lighting fades rather than snaps
    let burst: { item: number; t: number; x: number; y: number } | null = null

    const build = async () => {
      await document.fonts.ready
      paper = paperRgb(); rest = colors.map((col) => col.map((v, k) => Math.round(v * 0.68 + paper[k] * 0.32)))
      W = el.clientWidth; dpr = Math.min(2, devicePixelRatio || 1)
      if (!W) return // The compact mobile header hides the canvas.
      step = W < 500 ? 3 : 3.5
      const css = getComputedStyle(document.documentElement)
      const family = css.getPropertyValue('--font-baskerville').trim() || 'serif'
      mono = css.getPropertyValue('--font-geist-mono').trim() || 'monospace'
      const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true })!
      let size = 100; o.font = `italic 400 ${size}px ${family}`
      size = Math.min((size * (W * 0.96)) / o.measureText(field.word).width, W * 0.5)
      o.font = `italic 400 ${size}px ${family}`
      const m = o.measureText(field.word)
      const textH = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + size * 0.16)
      H = TOP + textH + BOTTOM
      off.width = W; off.height = H
      o.font = `italic 400 ${size}px ${family}`; o.fillStyle = '#fff'
      o.fillText(field.word, (W - m.width) / 2, TOP + m.actualBoundingBoxAscent + size * 0.08)
      base = TOP + textH
      const px = o.getImageData(0, 0, W, H).data
      const pts: [number, number][] = []
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 120) pts.push([x, y])
      const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0])) + 1
      edges = Array.from({ length: n + 1 }, (_, i) => minX + ((maxX - minX) * i) / n)
      tops = Array(n).fill(H)
      const old = dots
      dots = pts.map(([x, y], i) => {
        const item = Math.min(n - 1, Math.floor(((x - minX) / (maxX - minX)) * n))
        tops[item] = Math.min(tops[item], y)
        const prev = old[i]
        const sx = prev ? prev.x : x + (Math.random() - 0.5) * W * 0.5, sy = prev ? prev.y : y + (Math.random() - 0.5) * H * 1.4
        return { hx: x, hy: y, x: reduce ? x : sx, y: reduce ? y : sy, vx: 0, vy: 0, item, seed: Math.random() * 6.28 }
      })
      c.width = W * dpr; c.height = H * dpr; c.style.height = `${H}px`
      t0 = performance.now()
      kick()
    }

    const mid = (i: number) => (edges[i] + edges[i + 1]) / 2
    const rgba = (col: number[], a: number) => `rgba(${col[0]},${col[1]},${col[2]},${a})`

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const t = (now - t0) / 1000, still = reduce || focusOn()
      const hv = hoverRef.current
      const group = hv === null ? null : field.items[hv].group
      let easing = false
      for (let i = 0; i < n; i++) {
        const goal = hv === i ? 1 : group !== null && field.items[i].group === group ? 0.5 : 0
        const next = still ? goal : lift[i] + (goal - lift[i]) * Math.min(1, dt * 7)
        if (Math.abs(next - goal) > 0.004) easing = true
        lift[i] = next
      }
      const dim = Math.max(...lift) // how much the rest of the word steps back
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H)

      // arcs above the word, from the lit slice to each relative
      if (hv !== null) {
        const col = colors[hv]
        for (let i = 0; i < n; i++) {
          if (i === hv || lift[i] < 0.05) continue
          const x0 = mid(hv), x1 = mid(i), y0 = tops[hv] - 6, y1 = tops[i] - 6
          const peak = Math.min(y0, y1) - Math.min(TOP - 6, 10 + Math.abs(x1 - x0) * 0.12)
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, peak, x1, y1)
          ctx.strokeStyle = rgba(col, 0.35 * lift[i] * 2); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([])
          ctx.fillStyle = rgba(col, 0.7 * lift[i] * 2); ctx.fillRect(x1 - 1.5, y1 - 1.5, 3, 3)
        }
      }

      // the dots
      const s = step <= 3 ? 1.7 : 2, R = 60
      const wave = still ? -1e4 : (((t - 2.5) % WAVE) / (WAVE * 0.45)) * (W + 160) - 80
      let moving = false
      for (const d of dots) {
        const L = lift[d.item]
        if (!still) {
          const rise = d.item === hv ? -5 : 0
          // arrival: a stiff, near-critically damped pull for the first second (word forms in ~1s), then the
          // usual soft spring so hover and the cursor keep their slow, elastic feel
          const boost = Math.min(1, Math.max(0, 2.2 - t))
          const K = 7 + 38 * boost
          let ax = (d.hx - d.x) * K, ay = (d.hy + rise - d.y) * K
          if (mouse.on) {
            const dx = d.x - mouse.x, dy = d.y - mouse.y, q = dx * dx + dy * dy
            if (q < R * R && q > 0.01) { const f = 1 - Math.sqrt(q) / R, k = (f * f * 900) / Math.sqrt(q); ax += dx * k; ay += dy * k }
          }
          if (burst && d.item === burst.item) { // unravel toward the cursor
            const bt = (now - burst.t) / 1000
            ax += (burst.x - d.x) * 18 * bt + Math.sin(d.seed * 9) * 300; ay += (burst.y - d.y) * 18 * bt - 260
          }
          const arrive = Math.min(1, Math.max(0, (t - (d.hx / W) * 0.25) / 0.45))
          const damp = Math.exp(-dt * (6 + 6 * boost + 3 * (1 - arrive)))
          const k = dt * (0.6 + 0.4 * arrive)
          d.vx = (d.vx + ax * k) * damp; d.vy = (d.vy + ay * k) * damp
          d.x += d.vx * dt; d.y += d.vy * dt
          if (Math.abs(d.vx) + Math.abs(d.vy) > 0.5 || Math.abs(d.hx - d.x) > 0.3) moving = true
        } else { d.x = d.hx; d.y = d.hy }
        // the slow wave: a soft swell travelling oldest → newest
        const wv = Math.exp(-(((d.hx - wave) / 46) ** 2))
        const shimmer = still ? 1 : 0.8 + 0.16 * Math.sin(t * 0.9 + d.hx * 0.018 + d.seed * 0.35) + 0.25 * wv
        const newest = d.item === n - 1 && !still ? 0.12 * (1 + Math.sin(t * 1.6)) : 0
        const a = Math.min(1, (0.8 * shimmer + newest) * (1 - dim * 0.72) + L * 0.95)
        const col = L > 0.5 ? colors[d.item] : rest[d.item]
        ctx.fillStyle = rgba(col, a)
        const z = s * (1 + L * 0.3 + wv * 0.15)
        ctx.fillRect(d.x - z / 2, d.y - z / 2 - wv * 1.5, z, z)
      }

      // under the word: year marks where the year turns, and the newest slice marked
      ctx.font = `500 9px ${mono}`; ctx.textBaseline = 'top'
      let prevYear: number | undefined
      field.items.forEach((it, i) => {
        if (it.year === undefined) return
        if (it.year !== prevYear) {
          const x = edges[i]
          ctx.fillStyle = `rgba(${paper},0.22)`; ctx.fillRect(x, base + 4, 1, 6)
          ctx.fillStyle = `rgba(${paper},0.4)`; ctx.textAlign = i === 0 ? 'left' : 'center'; ctx.fillText(String(it.year), x + (i === 0 ? 0 : 0), base + 11)
          prevYear = it.year
        }
      })
      const ln = n - 1, nx = mid(ln)
      ctx.textAlign = 'center'; ctx.fillStyle = `rgba(${rest[ln].join(',')},${0.45 + (still ? 0 : 0.2 * Math.sin(t * 1.6))})`
      ctx.fillText('latest', Math.min(W - 18, nx), Math.max(2, tops[ln] - 16))

      if (visible && (!still || moving || easing)) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

    const pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const sliceAt = (x: number, y: number) => {
      if (y < TOP - 14 || y > base + 8) return null
      for (let i = 0; i < n; i++) if (x >= edges[i] && x < edges[i + 1]) return i
      return null
    }
    const pick = (k: number | null) => {
      if (k === hoverRef.current) return
      hoverRef.current = k; setHover(k); setLineX(k === null ? null : mid(k))
    }
    const move = (e: PointerEvent) => { const [x, y] = pos(e); mouse.x = x; mouse.y = y; mouse.on = true; pick(sliceAt(x, y)); kick() }
    const leave = () => { mouse.on = false; pick(null); kick() }
    let armed: number | null = null
    const click = (e: PointerEvent) => {
      const [x, y] = pos(e); const k = sliceAt(x, y)
      if (k === null || burst) return
      // on touch the first tap names the slice, a second tap opens it
      if (matchMedia('(hover: none)').matches && armed !== k) { armed = k; pick(k); kick(); return }
      const href = field.items[k].href
      if (reduce || focusOn() || href.startsWith('#')) { router.push(href); return }
      burst = { item: k, t: performance.now(), x, y }; kick()
      setTimeout(() => { burst = null; router.push(href) }, 380)
    }
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave); c.addEventListener('click', click as EventListener)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() })
    io.observe(c)
    const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - W) > 2) build() })
    ro.observe(el)
    const onFocus = () => kick()
    addEventListener('ravens:toggle', onFocus)
    addEventListener('theme:change', build)
    build()
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('ravens:toggle', onFocus); removeEventListener('theme:change', build)
      c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); c.removeEventListener('click', click as EventListener)
    }
  }, [field, n, router])

  const shown = hover !== null ? field.items[hover] : null
  return (
    <div ref={wrap} className="relative w-full">
      <canvas ref={cvs} className={`block w-full ${hover !== null ? 'cursor-pointer' : ''}`} aria-hidden />
      <div className="relative mt-2 min-h-[3.25rem] border-t border-paper/[0.07] pt-3">
        {/* a hairline from the lit slice down to its caption */}
        <span aria-hidden className="absolute -top-2 h-2 w-px transition-[left,opacity] duration-300 ease-out"
          style={{ left: lineX ?? 0, opacity: lineX === null ? 0 : 0.6, background: shown?.color }} />
        {shown ? (
          <div key={hover} className="min-w-0 animate-[wf-in_0.35s_ease-out]">
            <div className="truncate text-sm text-paper">{shown.title}</div>
            <div className="mt-0.5 font-mono text-[0.75rem] uppercase tracking-[0.18em]" style={{ color: shown.color }}>
              {shown.meta}{related > 0 && <span className="text-dim"> · {related} more, {field.relation}</span>}
            </div>
          </div>
        ) : (
          <div className="font-mono text-[0.75rem] uppercase leading-relaxed tracking-[0.18em] text-dim">
            <span className="text-paper/70">{n}</span> {field.noun} · one slice each · oldest → newest
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-dim">
        {field.legend.map((l) => <span key={l.label} className="flex items-center gap-1.5"><span className="size-1.5" style={{ background: l.color }} />{l.label}</span>)}
      </div>
      {/* the same items for keyboards and screen readers */}
      <ul className="sr-only">{field.items.map((i) => <li key={i.href}><a href={i.href}>{i.title}</a></li>)}</ul>
    </div>
  )
}
