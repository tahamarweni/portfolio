import type { ReactNode } from 'react'

/** Keep section content available at first paint, including hash arrivals and print. */
export function Reveal({ children, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>
}
