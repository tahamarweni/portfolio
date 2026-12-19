'use client'
import { useState } from 'react'
import { Frame } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { LAYERS } from '@/lib/course/lighthouse/kernel'

/** Port of Linux deck slide 8: the layers of a Linux system. */
export function LinuxLayers({ fig }: { fig?: string }) {
  const [id, setId] = useState('kernel')
  const l = LAYERS.find((x) => x.id === id)!
  return (
    <Frame fig={fig} label="Interactive: the layers of a Linux system" caption={<>Click a layer. Everything above the kernel line runs in user space; only the kernel touches the hardware.</>} onReset={() => setId('kernel')}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ol role="radiogroup" aria-label="Layers, top to bottom" className="flex flex-col gap-1">
          {LAYERS.map((x) => (
            <li key={x.id}>
              {x.id === 'kernel' && <div className="my-1 flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim"><span className="h-px flex-1 bg-line-2" />↑ user · syscalls · kernel ↓<span className="h-px flex-1 bg-line-2" /></div>}
              <button type="button" role="radio" aria-checked={x.id === id} onClick={() => setId(x.id)}
                className={cn('w-full rounded-md border px-3 py-2 text-left text-[0.9rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                  x.id === id ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-paper' : 'border-line text-mute hover:border-line-2 hover:text-paper',
                  x.id === 'kernel' && x.id !== id && 'border-[var(--accent)]/40')}>
                {x.name}
              </button>
            </li>
          ))}
        </ol>
        <div className="min-w-0" aria-live="polite">
          <div className="text-[1rem] font-medium text-paper">{l.name}</div>
          <p className="mt-1.5 text-[0.9rem] leading-relaxed text-paper/85">{l.what}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {l.examples.map((e) => <li key={e} className="rounded-sm bg-ink-2 px-2 py-0.5 font-mono text-[0.72rem] text-paper/85">{e}</li>)}
          </ul>
          <div className="mt-3 rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.78rem] text-[#f7f2ee]"><span className="text-[#a9c3e8]">$</span> {l.try}</div>
        </div>
      </div>
    </Frame>
  )
}
