import { useId } from 'react'

/**
 * Dhu al-Fiqar: the forked blade. The two prongs carry the two stances:
 * upper = offense (red), lower = defense (mint). Horizontal, hilt on the left.
 */
export function Zulfiqar({ className, glow = true }: { className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 640 64" className={className} aria-label="Zulfiqar" role="img" overflow="visible">
      <defs>
        <linearGradient id={`steel-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f2ee" />
          <stop offset="0.5" stopColor="#bdb6ae" />
          <stop offset="1" stopColor="#6f6a65" />
        </linearGradient>
        <linearGradient id={`edge-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f7f2ee" stopOpacity="0" />
          <stop offset="0.6" stopColor="#f7f2ee" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f7f2ee" stopOpacity="0" />
        </linearGradient>
        <filter id={`glow-${id}`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={glow ? `url(#glow-${id})` : undefined}>
        {/* pommel + grip */}
        <circle cx="12" cy="32" r="7" fill="#2a2724" stroke="#bdb6ae" strokeWidth="1.5" />
        <rect x="19" y="27" width="60" height="10" rx="2" fill="#1c1a19" stroke="#6f6a65" />
        {[28, 38, 48, 58, 68].map((x) => <path key={x} d={`M${x} 27 L${x + 6} 37`} stroke="#6f6a65" strokeWidth="1.2" />)}
        {/* crescent guard */}
        <path fill={`url(#steel-${id})`} d="M79 32 C83 14 91 8 98 5 L100 9 C94 13 90 21 90 32 C90 43 94 51 100 55 L98 59 C91 56 83 50 79 32 Z" />
        {/* blade */}
        <path fill={`url(#steel-${id})`} d="M95 26 L560 24.5 L560 39.5 L95 38 Z" />
        <path d="M104 32 L548 32" stroke="#6f6a65" strokeWidth="1.4" />
        <path d="M110 26.4 L555 25" stroke={`url(#edge-${id})`} strokeWidth="1" />
        {/* the fork */}
        <path fill="var(--color-signal)" d="M560 24.5 L638 17 L592 32 L560 32 Z" />
        <path fill="var(--color-mint)" d="M560 32 L592 32 L638 47 L560 39.5 Z" />
      </g>
    </svg>
  )
}

/** just the forked tip, for small accents (progress bars, bullets) */
export function ZulfiqarTip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 32" className={className} aria-hidden>
      <path fill="var(--color-signal)" d="M0 8.5 L78 1 L32 16 L0 16 Z" />
      <path fill="var(--color-mint)" d="M0 16 L32 16 L78 31 L0 23.5 Z" />
    </svg>
  )
}
