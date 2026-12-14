'use client'
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from 'react'
import { motion } from 'motion/react'

/**
 *   <Tabs>
 *     <Tab label="impacket">…</Tab>
 *     <Tab label="netexec">…</Tab>
 *   </Tabs>
 */
export function Tabs({ children }: { children: ReactNode }) {
  const tabs = Children.toArray(children).filter(isValidElement) as ReactElement<{ label: string; children: ReactNode }>[]
  const [active, setActive] = useState(0)
  return (
    <div className="not-prose my-8 rounded-md border border-line bg-ink-1">
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-line px-2">
        {tabs.map((t, i) => (
          <button key={i} role="tab" aria-selected={i === active} onClick={() => setActive(i)}
            className={`relative px-3 py-2.5 font-mono text-xs transition ${i === active ? 'text-paper' : 'text-dim hover:text-mute'}`}>
            {t.props.label}
            {i === active && <motion.span layoutId="tab-underline" className="absolute inset-x-2 -bottom-px h-px bg-[var(--accent)]" />}
          </button>
        ))}
      </div>
      <div className="prose prose-invert prose-cyber px-5 py-1 [&>pre]:my-0">{tabs[active]?.props.children}</div>
    </div>
  )
}
export function Tab({ children }: { label: string; children: ReactNode }) {
  return <>{children}</>
}
