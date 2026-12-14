/**
 * Faceted raven head, the site's mark. Body takes currentColor, the eye takes the accent.
 */
export function RavenMark({ className, eye = 'var(--color-signal)' }: { className?: string; eye?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path fill="currentColor" d="M31 14 L21 11 L17 6 L11 5 L6 8 L3 14 L4 22 L10 28 L16 22 L17.6 19.2 L19 20.4 L19.6 18.4 L22 17 Z" />
      <path fill="none" stroke="var(--color-ink)" strokeWidth="0.7" strokeLinejoin="round" opacity="0.85"
        d="M17 6 L14 16 M6 8 L14 16 M3 14 L14 16 M14 16 L10 28 M14 16 L4 22 M14 16 L19.6 18.4 M21 11 L22 17 M21 11 L14 16" />
      <path fill={eye} d="M15.4 10 L16.9 8.9 L18.4 10 L16.9 11.1 Z" />
    </svg>
  )
}
