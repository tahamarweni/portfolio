'use client'
import { useEffect, useRef } from 'react'

type Bird = { x: number; y: number; vx: number; vy: number; phase: number; size: number; depth: number }

/**
 * A murder of ravens: a small boids flock drawn as flapping silhouettes.
 * They wander, keep together loosely, and scatter from the cursor.
 */
export function Ravens({ count = 22, className, rim = 'rgba(247,242,238,0.22)' }: { count?: number; className?: string; rim?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true
    const mouse = { x: -1e4, y: -1e4 }
    const resize = () => {
      const r = cv.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height
      cv.width = W * dpr; cv.height = H * dpr
    }
    resize()
    const n = Math.round(count * Math.min(1, Math.max(0.45, W / 1400)))
    const birds: Bird[] = Array.from({ length: n }, () => {
      const depth = 0.45 + Math.random() * 0.55
      return { x: Math.random() * W, y: Math.random() * H * 0.8, vx: 1 + Math.random(), vy: (Math.random() - 0.5) * 0.6, phase: Math.random() * 6.28, size: 9 + depth * 11, depth }
    }).sort((a, b) => a.depth - b.depth)

    const drawRaven = (b: Bird) => {
      const ang = Math.atan2(b.vy, b.vx)
      const flap = Math.sin(b.phase)
      const s = b.size
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(ang)
      ctx.globalAlpha = 0.55 + b.depth * 0.45
      ctx.fillStyle = '#070708'
      ctx.strokeStyle = rim
      ctx.lineWidth = 0.8
      ctx.beginPath()
      // tail (wedge-shaped, the raven tell)
      ctx.moveTo(-s * 0.55, 0)
      ctx.lineTo(-s * 1.05, -s * 0.22)
      ctx.lineTo(-s * 1.12, 0)
      ctx.lineTo(-s * 1.05, s * 0.22)
      ctx.closePath()
      // body + head + beak
      ctx.ellipse(0, 0, s * 0.6, s * 0.17, 0, 0, Math.PI * 2)
      ctx.moveTo(s * 0.55, -s * 0.1)
      ctx.lineTo(s * 0.95, 0)
      ctx.lineTo(s * 0.55, s * 0.1)
      ctx.fill(); ctx.stroke()
      // wings: span and sweep follow the flap
      for (const side of [-1, 1]) {
        const tipY = side * s * (0.25 + 0.95 * (0.5 + flap * 0.5))
        const tipX = -s * (0.15 + 0.35 * Math.abs(flap))
        ctx.beginPath()
        ctx.moveTo(s * 0.25, side * s * 0.06)
        ctx.quadraticCurveTo(s * 0.1, tipY * 0.7, tipX, tipY)
        // fingered primaries
        ctx.lineTo(tipX - s * 0.12, tipY * 0.82)
        ctx.lineTo(tipX - s * 0.05, tipY * 0.74)
        ctx.quadraticCurveTo(-s * 0.2, tipY * 0.35, -s * 0.25, side * s * 0.05)
        ctx.closePath()
        ctx.fill(); ctx.stroke()
      }
      ctx.restore()
    }

    const step = () => {
      for (const b of birds) {
        let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, k = 0
        for (const o of birds) {
          if (o === b) continue
          const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy
          if (d2 < 160 * 160) { cx += o.x; cy += o.y; ax += o.vx; ay += o.vy; k++ }
          if (d2 < 34 * 34) { sx -= dx / (d2 || 1); sy -= dy / (d2 || 1) }
        }
        if (k) { b.vx += ((cx / k - b.x) * 0.0006 + (ax / k - b.vx) * 0.03); b.vy += ((cy / k - b.y) * 0.0006 + (ay / k - b.vy) * 0.03) }
        b.vx += sx * 0.9; b.vy += sy * 0.9
        const mx = b.x - mouse.x, my = b.y - mouse.y, md = mx * mx + my * my
        if (md < 140 * 140) { b.vx += mx / Math.sqrt(md || 1) * 0.5; b.vy += my / Math.sqrt(md || 1) * 0.5; b.phase += 0.35 }
        // soft ceiling/floor, constant eastward drift, speed clamp
        if (b.y < H * 0.08) b.vy += 0.05
        if (b.y > H * 0.85) b.vy -= 0.05
        b.vx += 0.012
        const sp = Math.hypot(b.vx, b.vy), max = 2.6 * b.depth + 0.6, min = 0.8
        if (sp > max) { b.vx *= max / sp; b.vy *= max / sp } else if (sp < min) { b.vx *= min / sp; b.vy *= min / sp }
        b.x += b.vx; b.y += b.vy
        b.phase += 0.16 + sp * 0.04
        if (b.x > W + 40) { b.x = -40; b.y = Math.random() * H * 0.7 + H * 0.1 }
        if (b.x < -60) b.x = W + 30
      }
    }
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      birds.forEach(drawRaven)
    }
    const loop = () => { if (visible) { step(); draw() } raf = requestAnimationFrame(loop) }
    if (reduce) draw(); else raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(resize); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(cv)
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const onLeave = () => { mouse.x = mouse.y = -1e4 }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave) }
  }, [count, rim])
  return <canvas ref={ref} aria-hidden className={className} style={{ width: '100%', height: '100%', display: 'block' }} />
}
