'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

export type GraphNode = {
  id: string
  label: string
  /** hub = big labelled anchor, group = medium labelled, leaf = small, label on hover */
  kind: 'hub' | 'group' | 'leaf'
  color: string
  href?: string
  meta?: string
}
export type GraphLink = { source: string; target: string }

type Sim = GraphNode & { x: number; y: number; vx: number; vy: number; r: number; tw: number; fixed?: boolean }
type Packet = { link: number; t: number; speed: number; reverse: boolean }

const R = { hub: 9, group: 5.5, leaf: 3.2 }
const LEN = { hub: 160, group: 90, leaf: 52 }

/**
 * A live, interactive map of the page's content: a small force simulation on a 2D canvas.
 * Nodes drift, packets travel along links, hover highlights a neighbourhood, click navigates,
 * drag repositions. Pauses when off-screen; settles and stops for reduced motion.
 */
export function ContentGraph({ nodes, links, className }: { nodes: GraphNode[]; links: GraphLink[]; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const [hover, setHover] = useState<{ node: GraphNode; x: number; y: number } | null>(null)

  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1
    // canvas can't resolve CSS variables, so read the actual mono font family once
    const mono = getComputedStyle(document.body).getPropertyValue('--font-geist-mono').trim() || 'monospace'
    const fontHub = `600 11px ${mono}`, fontSmall = `10px ${mono}`
    const textOf = (n: GraphNode) => n.kind === 'hub' ? n.label.toUpperCase() : n.label.length > 28 ? n.label.slice(0, 27) + '…' : n.label

    const index = new Map<string, number>()
    const sim: Sim[] = nodes.map((n, i) => {
      index.set(n.id, i)
      const a = (i / nodes.length) * Math.PI * 2
      ctx.font = n.kind === 'hub' ? fontHub : fontSmall
      return { ...n, x: Math.cos(a) * 120 * Math.random(), y: Math.sin(a) * 120 * Math.random(), vx: 0, vy: 0, r: R[n.kind], tw: n.kind === 'leaf' ? 0 : ctx.measureText(textOf(n)).width + R[n.kind] + 10 }
    })
    const L = links.map((l) => [index.get(l.source), index.get(l.target)] as const)
      .filter((l): l is readonly [number, number] => l[0] !== undefined && l[1] !== undefined)
    const neighbours = sim.map(() => new Set<number>())
    L.forEach(([a, b]) => { neighbours[a].add(b); neighbours[b].add(a) })
    const packets: Packet[] = []

    const resize = () => {
      const r = el.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height
      cv.width = W * dpr; cv.height = H * dpr
      cv.style.width = `${W}px`; cv.style.height = `${H}px`
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let hot = -1, drag = -1, alpha = 1, t = 0, raf = 0, visible = true
    const mouse = { x: -1e4, y: -1e4 }
    const toWorld = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      return { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H / 2 }
    }
    const pick = (x: number, y: number) => {
      let best = -1, bd = 22 * 22
      sim.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < Math.max(bd, (n.r + 6) ** 2) && d < bd + n.r * n.r) { bd = d; best = i } })
      return best
    }

    const step = () => {
      // forces
      for (let i = 0; i < sim.length; i++) {
        const a = sim[i]
        for (let j = i + 1; j < sim.length; j++) {
          const b = sim[j]
          let dx = b.x - a.x, dy = b.y - a.y
          let d2 = dx * dx + dy * dy
          if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1 }
          // labelled nodes push harder so their text doesn't collide
          const k = (a.kind === 'hub' && b.kind === 'hub' ? 12000 : a.kind !== 'leaf' && b.kind !== 'leaf' ? 5000 : a.kind !== 'leaf' || b.kind !== 'leaf' ? 1800 : 1100) / d2
          const d = Math.sqrt(d2)
          a.vx -= (dx / d) * k * alpha; a.vy -= (dy / d) * k * alpha
          b.vx += (dx / d) * k * alpha; b.vy += (dy / d) * k * alpha
        }
      }
      for (const [ai, bi] of L) {
        const a = sim[ai], b = sim[bi]
        const dx = b.x - a.x, dy = b.y - a.y
        const d = Math.sqrt(dx * dx + dy * dy) || 1
        const want = LEN[a.kind === 'leaf' || b.kind === 'leaf' ? 'leaf' : a.kind === 'group' || b.kind === 'group' ? 'group' : 'hub']
        const f = ((d - want) / d) * 0.035 * alpha
        a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f
      }
      const aspect = W / Math.max(H, 1)
      for (const n of sim) {
        // centre gravity, stretched to the box, plus a gentle drift so it never fully freezes
        n.vx -= n.x * 0.004 / Math.max(aspect, 1) * alpha
        n.vy -= n.y * 0.004 * Math.max(aspect, 1) * alpha
        if (!reduce) { n.vx += Math.sin(t * 0.0007 + n.r * 13 + n.x * 0.01) * 0.012; n.vy += Math.cos(t * 0.0006 + n.r * 7 + n.y * 0.01) * 0.012 }
        // the cursor pushes leaves away slightly
        const mx = n.x - mouse.x, my = n.y - mouse.y, md = mx * mx + my * my
        if (md < 90 * 90 && md > 1 && drag < 0) { const k = 0.6 / Math.sqrt(md); n.vx += mx * k * 0.05; n.vy += my * k * 0.05 }
        if (n.fixed) { n.vx = 0; n.vy = 0; continue }
        n.vx *= 0.86; n.vy *= 0.86
        n.x += n.vx; n.y += n.vy
        const px = W / 2 - 24, py = H / 2 - 24
        n.x = Math.max(-px, Math.min(px - n.tw, n.x)); n.y = Math.max(-py, Math.min(py, n.y))
      }
      alpha = Math.max(reduce ? 0 : 0.12, alpha * 0.985)
      // packets
      if (!reduce && L.length && Math.random() < 0.09) packets.push({ link: (Math.random() * L.length) | 0, t: 0, speed: 0.006 + Math.random() * 0.01, reverse: Math.random() < 0.5 })
      for (let i = packets.length - 1; i >= 0; i--) { packets[i].t += packets[i].speed; if (packets[i].t >= 1) packets.splice(i, 1) }
    }

    const draw = () => {
      // the page theme, read each frame: the graph is drawn in the page's ink on the page's ground
      const LT = document.documentElement.dataset.theme === 'light', INK = LT ? '29,27,30' : '247,242,238'
      ctx.setTransform(dpr, 0, 0, dpr, W * dpr / 2, H * dpr / 2)
      ctx.clearRect(-W / 2, -H / 2, W, H)
      const focus = drag >= 0 ? drag : hot
      const lit = (i: number) => focus < 0 || i === focus || neighbours[focus].has(i)
      // links
      for (const [ai, bi] of L) {
        const a = sim[ai], b = sim[bi]
        const on = focus >= 0 && (ai === focus || bi === focus)
        ctx.strokeStyle = on ? b.kind === 'hub' ? b.color : a.color : 'rgba(' + INK + ',' + (focus < 0 ? (LT ? 0.16 : 0.13) : 0.04) + ')'
        ctx.lineWidth = on ? 1.4 : 1
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      // packets
      for (const p of packets) {
        const [ai, bi] = L[p.link]
        const a = sim[p.reverse ? bi : ai], b = sim[p.reverse ? ai : bi]
        if (!lit(ai) && !lit(bi)) continue
        const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t
        ctx.fillStyle = (sim[bi].kind === 'hub' ? sim[bi] : sim[ai]).color
        ctx.globalAlpha = Math.sin(p.t * Math.PI)
        ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill()
        ctx.globalAlpha = 1
      }
      // nodes
      ctx.textBaseline = 'middle'
      sim.forEach((n, i) => {
        const on = lit(i)
        ctx.globalAlpha = on ? 1 : 0.18
        if (n.kind !== 'leaf') {
          const pulse = n.kind === 'hub' ? 4 + Math.sin(t * 0.003 + i) * 2.5 : 2.5
          ctx.strokeStyle = n.color; ctx.lineWidth = 1
          ctx.globalAlpha = (on ? 0.35 : 0.06)
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r + pulse, 0, Math.PI * 2); ctx.stroke()
          ctx.globalAlpha = on ? 1 : 0.18
        }
        ctx.shadowColor = n.color; ctx.shadowBlur = i === focus ? 18 : n.kind === 'hub' ? 12 : 0
        ctx.fillStyle = n.kind === 'leaf' && i !== focus ? (LT ? '#ebe5de' : '#0e0e10') : n.color
        ctx.strokeStyle = n.color; ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.arc(n.x, n.y, i === focus ? n.r + 2 : n.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        ctx.shadowBlur = 0
        if (n.kind === 'hub' || (n.kind === 'group' && (focus < 0 || on)) || (focus >= 0 && on && n.kind === 'leaf' && neighbours[focus].size < 9)) {
          ctx.font = n.kind === 'hub' ? fontHub : fontSmall
          ctx.fillStyle = n.kind === 'hub' ? n.color : 'rgba(' + INK + ',.75)'
          ctx.strokeStyle = LT ? 'rgba(243,238,232,.9)' : 'rgba(9,9,10,.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'
          ctx.strokeText(textOf(n), n.x + n.r + 7, n.y)
          ctx.fillText(textOf(n), n.x + n.r + 7, n.y)
        }
        ctx.globalAlpha = 1
      })
    }

    const loop = (now: number) => {
      t = now
      if (visible) { step(); draw() }
      raf = requestAnimationFrame(loop)
    }
    // warm up so the first frame is already laid out
    for (let i = 0; i < 160; i++) step()
    raf = requestAnimationFrame(loop)

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)

    const onMove = (e: PointerEvent) => {
      const p = toWorld(e)
      mouse.x = p.x; mouse.y = p.y
      if (drag >= 0) { sim[drag].x = p.x; sim[drag].y = p.y; alpha = Math.max(alpha, 0.3); return }
      const i = pick(p.x, p.y)
      if (i !== hot) {
        hot = i
        cv.style.cursor = i >= 0 ? (sim[i].href ? 'pointer' : 'grab') : 'default'
        setHover(i >= 0 ? { node: sim[i], x: sim[i].x + W / 2, y: sim[i].y + H / 2 } : null)
      }
    }
    let downAt = { x: 0, y: 0 }
    const onDown = (e: PointerEvent) => {
      const p = toWorld(e); downAt = p
      const i = pick(p.x, p.y)
      if (i >= 0) { drag = i; sim[i].fixed = true; cv.setPointerCapture(e.pointerId) }
    }
    const onUp = (e: PointerEvent) => {
      const p = toWorld(e)
      if (drag >= 0) {
        const n = sim[drag]
        n.fixed = false
        if (Math.hypot(p.x - downAt.x, p.y - downAt.y) < 4 && n.href) {
          const url = new URL(n.href, window.location.href)
          // same-page anchors (e.g. a blog topic) switch the view in place
          if (url.pathname === window.location.pathname && url.hash) window.location.hash = url.hash
          else router.push(n.href)
        }
        drag = -1
      }
    }
    const onLeave = () => { mouse.x = mouse.y = -1e4; hot = -1; setHover(null) }
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerdown', onDown)
    cv.addEventListener('pointerup', onUp)
    cv.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointerleave', onLeave)
    }
  }, [nodes, links, router])

  return (
    <div ref={wrap} className={className} style={{ position: 'relative', touchAction: 'pan-y' }}>
      <canvas ref={canvas} aria-label="Interactive map of the content on this page" className="absolute inset-0" />
      {hover && (
        <div className="pointer-events-none absolute z-10 max-w-64 -translate-x-1/2 -translate-y-full rounded-sm border border-line-2 bg-ink/90 px-3 py-2 backdrop-blur"
          style={{ left: hover.x, top: hover.y - 14 }}>
          <div className="text-sm leading-snug text-paper">{hover.node.label}</div>
          {(hover.node.meta || hover.node.href) && (
            <div className="mt-1 font-mono text-[0.62rem] uppercase tracking-widest" style={{ color: hover.node.color }}>
              {hover.node.meta}{hover.node.href ? ' · open →' : ''}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
