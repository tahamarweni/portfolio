'use client'
import { useEffect, useRef, useSyncExternalStore } from 'react'

const QUERY = '(pointer: fine) and (prefers-reduced-motion: no-preference)'
const INTERACTIVE = 'a, button, [role="button"], summary, label, select, .cursor-target'
const TEXT = 'input, textarea, [contenteditable="true"]'

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/**
 * A quiet cursor: a dot exactly on the pointer and a thin ring that follows with a soft lag. Over anything
 * clickable the ring opens up and takes a faint wash of that element's accent (its stance colour), the dot
 * shrinks; a press tightens it. Theme-aware through the paper token. Text fields keep the native I-beam.
 * Fine pointers only, and off with reduced motion.
 */
export function Cursor() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!fine || !dot.current || !ring.current) return
    const d = dot.current, r = ring.current, root = document.documentElement
    root.classList.add('has-cursor')
    const p = { x: -100, y: -100 }, q = { x: -100, y: -100 }
    let size = 30, goal = 30, raf = 0, shown = false, down = false

    const tick = () => {
      q.x += (p.x - q.x) * 0.2; q.y += (p.y - q.y) * 0.2
      size += (goal * (down ? 0.82 : 1) - size) * 0.2
      r.style.transform = `translate3d(${q.x - size / 2}px, ${q.y - size / 2}px, 0)`
      r.style.width = r.style.height = `${size}px`
      const settled = Math.abs(p.x - q.x) < 0.1 && Math.abs(p.y - q.y) < 0.1 && Math.abs(goal * (down ? 0.82 : 1) - size) < 0.1
      raf = settled ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      p.x = e.clientX; p.y = e.clientY
      d.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
      if (!shown) { shown = true; q.x = p.x; q.y = p.y; root.classList.add('cursor-in') }
      wake()
    }
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element
      const text = t.closest?.(TEXT)
      const hit = !text && t.closest?.(INTERACTIVE)
      root.classList.toggle('cursor-text', Boolean(text))
      root.classList.toggle('cursor-hover', Boolean(hit))
      if (hit) root.style.setProperty('--cursor-accent', getComputedStyle(hit).getPropertyValue('--accent').trim() || 'var(--color-paper)')
      goal = hit ? 46 : 30
      wake()
    }
    const onDown = () => { down = true; wake() }
    const onUp = () => { down = false; wake() }
    const onLeave = () => { shown = false; root.classList.remove('cursor-in') }

    addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    addEventListener('pointerdown', onDown, { passive: true })
    addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('has-cursor', 'cursor-in', 'cursor-hover', 'cursor-text')
      removeEventListener('pointermove', onMove); document.removeEventListener('pointerover', onOver)
      removeEventListener('pointerdown', onDown); removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [fine])

  if (!fine) return null
  return (
    <div aria-hidden className="cursor-layer">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}
