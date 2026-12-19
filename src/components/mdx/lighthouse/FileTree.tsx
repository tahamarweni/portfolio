'use client'
import { useState } from 'react'
import { Frame } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { TREE } from '@/lib/course/lighthouse/tree'

const LIVES_TONE: Record<string, string> = { disk: 'text-paper/80', 'RAM (tmpfs)': 'text-amber', link: 'text-mute' }

/** Port of Linux deck slides 31–32: one tree, and where each branch really lives. */
export function FileTree({ fig }: { fig?: string }) {
  const [path, setPath] = useState('/var/log')
  const d = TREE.find((t) => t.path === path)!
  return (
    <Frame fig={fig} label="Interactive: the Linux directory tree" caption={<>Click a folder. &ldquo;Lives on&rdquo; is where it really is: the same tree mixes a disk, RAM, and folders the kernel invents as you read them (checked with <code>findmnt</code> on Ubuntu 26.04).</>} onReset={() => setPath('/var/log')}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
        <div role="radiogroup" aria-label="Folders under /" className="font-mono text-[0.82rem]">
          <div className="mb-1 text-paper">/</div>
          <ul className="flex flex-wrap gap-1 md:block md:space-y-0.5 md:border-l md:border-line-2 md:pl-3">
            {TREE.map((t) => (
              <li key={t.path}>
                <button type="button" role="radio" aria-checked={t.path === path} onClick={() => setPath(t.path)}
                  className={cn('rounded-sm px-1.5 py-0.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                    t.path === path ? 'bg-[var(--accent)]/15 text-[var(--accent)]' : 'text-paper/80 hover:text-paper')}>
                  {t.path.slice(1)}{t.lives === 'link' ? ' →' : '/'}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0" aria-live="polite">
          <div className="font-mono text-[1rem] text-paper">{d.path}</div>
          <div className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-dim">lives on · <span className={cn(LIVES_TONE[d.lives] ?? 'text-[var(--accent)]')}>{d.lives}</span></div>
          <p className="mt-2 text-[0.9rem] leading-relaxed text-paper/90">{d.what}</p>
          {d.attacker && <p className="mt-2 border-l-2 border-signal/60 pl-3 text-[0.86rem] leading-relaxed text-paper/80"><span className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-signal">incident view · </span>{d.attacker}</p>}
          <div className="mt-3 rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.78rem] text-[#f7f2ee]"><span className="text-[#a9c3e8]">$</span> {d.try}</div>
        </div>
      </div>
    </Frame>
  )
}
