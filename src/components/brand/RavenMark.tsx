import { useId } from 'react'

/**
 * The site's mark: a raven in flight, seen from below. Fingered wingtips and a diamond tail make it a raven at any
 * size; the outer feathers carry the two edges, copper on the left (offense) and steel on the right (defense).
 * The same drawing is the favicon (src/app/icon.svg) and the touch/PNG icons in public/ (scripts/build-icons.mjs).
 */
export const RAVEN = 'M32 7.5L33.5 11L34.6 15.2L36.3 19.4L42 18.4L49 15.6L55.5 11.8L61.8 8.6L60.8 12.4L57.4 13.8L61.6 15L57 17.2L60.4 19.6L55.6 20.8L58.2 23.6L53 24.2L54.6 27.4L49.2 27L43.2 30L38.6 32.4L36.8 37.2L35.6 42.2L39.8 50.6L32 59.5L24.2 50.6L28.4 42.2L27.2 37.2L25.4 32.4L20.8 30L14.8 27L9.4 27.4L11 24.2L5.8 23.6L8.4 20.8L3.6 19.6L7 17.2L2.4 15L6.6 13.8L3.2 12.4L2.2 8.6L8.5 11.8L15 15.6L22 18.4L27.7 19.4L29.4 15.2L30.5 11Z'

/** mono: one colour, no stance tips (for quiet places like the nav). tile: draw it on its dark rounded tile. */
export function RavenMark({ className, tile = true, mono = false }: { className?: string; tile?: boolean; mono?: boolean }) {
  const id = useId().replace(/[:«»]/g, '')
  const bird = tile ? `url(#m-${id})` : 'currentColor'
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={`t-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1b21" /><stop offset="1" stopColor="#0a0a0d" /></linearGradient>
        <linearGradient id={`m-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9d2ca" /></linearGradient>
        <clipPath id={`l-${id}`}><rect x="0" y="0" width="10.5" height="64" /></clipPath>
        <clipPath id={`r-${id}`}><rect x="53.5" y="0" width="10.5" height="64" /></clipPath>
      </defs>
      {tile && <rect x=".75" y=".75" width="62.5" height="62.5" rx="15" fill={`url(#t-${id})`} stroke="#f7f2ee" strokeOpacity=".16" strokeWidth="1.5" />}
      <g transform={tile ? 'translate(32 33) scale(.8) translate(-32 -33)' : undefined} strokeWidth=".8" strokeLinejoin="round">
        <path fill={bird} stroke={bird} d={RAVEN} />
        {!mono && <>
          <path clipPath={`url(#l-${id})`} fill="var(--color-signal)" stroke="var(--color-signal)" d={RAVEN} />
          <path clipPath={`url(#r-${id})`} fill="var(--color-mint)" stroke="var(--color-mint)" d={RAVEN} />
        </>}
      </g>
    </svg>
  )
}
