import { useId } from 'react'

/**
 * The site's mark: a raven's mask, face-on, on a dark tile. Faceted brow, a long beak down the middle,
 * and two eyes: red on the left (offense), mint on the right (defense).
 * The same drawing is the favicon (src/app/icon.svg) and the touch/PNG icons in public/.
 */
const HEAD = 'M32 7.5L39 13.4L50.8 10.8L49.6 21.8L56.6 30.8L45 40.8L32 44.8L19 40.8L7.4 30.8L14.4 21.8L13.2 10.8L25 13.4Z'
const BEAK = 'M32 24.6L38.4 30.6L32 58.6L25.6 30.6Z'
const EYE_L = 'M16.5 27.5L27 29.6L25.4 32.6Z'
const EYE_R = 'M47.5 27.5L37 29.6L38.6 32.6Z'

/** mono: the eyes cut out of the mask instead of lit (for quiet, monochrome places like the nav) */
export function RavenMark({ className, tile = true, mono = false }: { className?: string; tile?: boolean; mono?: boolean }) {
  const L = mono ? '#0b0b0e' : 'var(--color-signal)', R = mono ? '#0b0b0e' : 'var(--color-mint)'
  const id = useId().replace(/[:«»]/g, '')
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={`t-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1b21" /><stop offset="1" stopColor="#0a0a0d" /></linearGradient>
        <linearGradient id={`m-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfc8c0" /></linearGradient>
        <filter id={`g-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      {tile && <rect x=".75" y=".75" width="62.5" height="62.5" rx="15" fill={`url(#t-${id})`} stroke="#f7f2ee" strokeOpacity=".16" strokeWidth="1.5" />}
      <g transform={tile ? 'translate(32 33) scale(.84) translate(-32 -33)' : undefined}>
        <path fill={`url(#m-${id})`} d={HEAD} />
        <path fill={`url(#m-${id})`} stroke="#0b0b0e" strokeWidth="1.6" strokeLinejoin="round" d={BEAK} />
        <path d="M20 20.5L29 24M44 20.5L35 24" stroke="#0b0b0e" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M32 13.4V21" stroke="#0b0b0e" strokeWidth="1.2" strokeLinecap="round" />
        {!mono && <g filter={`url(#g-${id})`} opacity=".9"><path fill={L} d={EYE_L} /><path fill={R} d={EYE_R} /></g>}
        <path fill={L} d={EYE_L} /><path fill={R} d={EYE_R} />
      </g>
    </svg>
  )
}
