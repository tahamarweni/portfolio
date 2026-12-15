import { useId } from 'react'

/**
 * Dhu al-Fiqar as an abstract mark: the curved blade that widens toward its split tip, drawn in fine
 * line like a technical plate rather than illustrated. Steel is a faint tint; the cutting edge is the
 * brightest line; the upper point carries red (offense), the lower mint (defense). Hilt left, tips right.
 */

// ---------- geometry (computed once, deterministic) ----------
type P = [number, number]
const cubic = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]
}
const sample = (segs: [P, P, P, P][], n = 120) => segs.flatMap((s) => Array.from({ length: n }, (_, i) => cubic(s[0], s[1], s[2], s[3], i / (n - 1))))

const SPINE: [P, P, P, P][] = [[[330, 111], [600, 116], [840, 110], [990, 76]], [[990, 76], [1075, 54], [1150, 30], [1196, 4]]]
const EDGE: [P, P, P, P][] = [[[330, 149], [450, 162], [620, 170], [820, 165]], [[820, 165], [1010, 158], [1132, 120], [1190, 60]]]
const NOTCH: [P, P, P, P][] = [[[1196, 4], [1170, 34], [1142, 54], [1110, 68]], [[1110, 68], [1142, 72], [1168, 68], [1190, 60]]]

const spinePts = sample(SPINE)
const edgePts = sample(EDGE)
const yAt = (pts: P[], x: number) => {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    if ((x0 <= x && x <= x1) || (x1 <= x && x <= x0)) return x1 === x0 ? y0 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
  }
  return pts[pts.length - 1][1]
}
const sY = (x: number) => yAt(spinePts, x)
const eY = (x: number) => yAt(edgePts, x)
/** point across the blade: v = 0 spine, v = 1 edge */
const at = (x: number, v: number): P => { const s = sY(x); return [x, s + v * (eY(x) - s)] }

const f = (n: number) => Math.round(n * 10) / 10
const line = (pts: P[]) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')
const cpath = (segs: [P, P, P, P][], move = true) => segs.map((s, i) => `${i === 0 && move ? `M${s[0][0]} ${s[0][1]}` : ''}C${s[1][0]} ${s[1][1]} ${s[2][0]} ${s[2][1]} ${s[3][0]} ${s[3][1]}`).join('')
const rev = (segs: [P, P, P, P][]) => segs.slice().reverse().map(([a, b, c, d]) => [d, c, b, a] as [P, P, P, P])

const BLADE = cpath(SPINE) + cpath(NOTCH, false) + cpath(rev(EDGE), false) + 'Z'
const range = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step)
const FULLER = line(range(372, 1010, 6).map((x) => at(x, 0.3)))
const GRIND = line([...range(380, 1120, 6).map((x) => at(x, 0.8)), [1164, 80] as P])
/** sparse construction ticks along the spine, like a drafting plate */
const TICKS = range(420, 1060, 64).map((x) => { const [, y] = at(x, 0); return `M${x} ${f(y - 5)}L${x} ${f(y - 11)}` }).join('')

export function Zulfiqar({ className, glow = true, edges = true, live = true }: { className?: string; glow?: boolean; edges?: boolean; live?: boolean }) {
  const id = useId().replace(/[:«»]/g, '')
  const u = (n: string) => `url(#${n}-${id})`
  const ink = 'var(--color-paper)'
  return (
    <svg viewBox="0 0 1220 250" className={className} role="img" overflow="visible" aria-label="Dhu al-Fiqar, the two-pointed sword">
      <defs>
        <linearGradient id={`fill-${id}`} gradientUnits="userSpaceOnUse" x1="330" y1="0" x2="1194" y2="0">
          <stop offset="0" stopColor="#c9d2ea" stopOpacity="0.03" />
          <stop offset="0.7" stopColor="#c9d2ea" stopOpacity="0.07" />
          <stop offset="1" stopColor="#e6ecfb" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`face-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6ecfb" stopOpacity="0.1" />
          <stop offset="0.75" stopColor="#e6ecfb" stopOpacity="0" />
          <stop offset="0.8" stopColor="#e6ecfb" stopOpacity="0.08" />
          <stop offset="1" stopColor="#e6ecfb" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`edge-${id}`} gradientUnits="userSpaceOnUse" x1="330" y1="0" x2="1190" y2="0">
          <stop offset="0" style={{ stopColor: "var(--color-paper)" }} stopOpacity="0.35" />
          <stop offset="0.6" style={{ stopColor: "var(--color-paper)" }} stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <radialGradient id={`pool-${id}`}>
          <stop offset="0" stopColor="#e6ecfb" stopOpacity="0.16" />
          <stop offset="1" stopColor="#e6ecfb" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`clip-${id}`}><path d={BLADE} /></clipPath>
        <filter id={`soft-${id}`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`bloom-${id}`} x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      {edges && (
        <g aria-hidden filter={u('soft')} opacity="0.8" className={live ? 'zf-pulse' : undefined}>
          <circle cx="1192" cy="10" r="18" fill="var(--color-signal)" opacity="0.5" />
          <circle cx="1184" cy="58" r="18" fill="var(--color-mint)" opacity="0.5" />
        </g>
      )}

      {/* reflection: the blade's light pooled under it */}
      <ellipse cx="700" cy="206" rx="430" ry="9" fill={u('pool')} filter={u('soft')} />

      {/* ---------- blade ---------- */}
      <path d={BLADE} fill={u('fill')} />
      <g clipPath={u('clip')}>
        <path d={BLADE} fill={u('face')} />
        <path d={FULLER} fill="none" stroke={ink} strokeWidth="0.8" opacity="0.22" />
        <path d={GRIND} fill="none" stroke={ink} strokeWidth="0.6" opacity="0.16" />
      </g>
      <path d={TICKS} stroke={ink} strokeWidth="0.6" opacity="0.18" />
      <g fill="none" strokeLinecap="round" filter={glow ? u('bloom') : undefined}>
        <path d={cpath(SPINE)} stroke={ink} strokeWidth="1" opacity="0.5" />
        <path d={cpath(NOTCH)} stroke={ink} strokeWidth="0.9" opacity="0.55" />
        <path d={cpath(EDGE)} stroke={u('edge')} strokeWidth="1.3" />
        {edges && (
          <>
            <path d={cpath([SPINE[1]])} stroke="var(--color-signal)" strokeWidth="1.6" strokeDasharray="0 90 200" />
            <path d={cpath([EDGE[1]])} stroke="var(--color-mint)" strokeWidth="1.6" strokeDasharray="0 300 200" />
          </>
        )}
      </g>
      {live && (
        <g fill="none" strokeLinecap="round" aria-hidden>
          <path d={cpath(EDGE)} pathLength={1000} className="zf-glint" stroke="#ffffff" strokeWidth="2.2" filter={u('bloom')} />
          <path d={cpath(SPINE)} pathLength={1000} className="zf-glint zf-glint-late" stroke="#ffffff" strokeWidth="1.4" opacity="0.6" />
        </g>
      )}

      {/* ---------- hilt, reduced to lines ---------- */}
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {/* langet */}
        <path d="M350 120 L392 130 L350 140" strokeWidth="1" opacity="0.55" />
        {/* crescent guard, swept toward the blade */}
        <path d="M348 14 C322 46 318 92 322 130 C318 168 322 214 348 246" strokeWidth="1.4" opacity="0.75" />
        <path d="M338 30 C326 60 326 100 330 130 C326 160 326 200 338 230" strokeWidth="0.7" opacity="0.3" />
        <path d="M322 116 L336 130 L322 144 L308 130 Z" strokeWidth="1" opacity="0.8" />
        {/* grip */}
        <path d="M300 116 L112 119 M300 144 L112 141" strokeWidth="1" opacity="0.55" />
        {range(130, 290, 32).map((x) => <path key={x} d={`M${x} 120 L${x} 140`} strokeWidth="0.7" opacity="0.28" />)}
        {/* pommel + ring */}
        <path d="M112 116 C96 110 74 112 66 130 C74 148 96 150 112 144" strokeWidth="1.1" opacity="0.6" />
        <circle cx="40" cy="130" r="12" strokeWidth="1" opacity="0.45" />
      </g>
      <circle cx="322" cy="130" r="2.4" fill={ink} opacity="0.85" />
    </svg>
  )
}

/** the split tip alone, line-drawn, for small accents (the progress blade) */
export function ZulfiqarTip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 32" className={className} aria-hidden overflow="visible">
      <path fill="rgba(230,236,251,.12)" stroke="var(--color-paper)" strokeOpacity="0.5" strokeWidth="0.8"
        d="M0 10 C30 10 56 8 79 1 C66 9 56 13 46 16 C56 18 66 22 76 30 C54 25 30 22 0 22 Z" />
      <path fill="none" stroke="var(--color-signal)" strokeWidth="1.4" strokeLinecap="round" d="M40 9 C56 8 68 5 79 1" />
      <path fill="none" stroke="var(--color-mint)" strokeWidth="1.4" strokeLinecap="round" d="M44 23 C58 25 68 27 76 30" />
    </svg>
  )
}
