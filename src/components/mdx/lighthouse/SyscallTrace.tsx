'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { TRACE_DENIED, TRACE_OK } from '@/lib/course/lighthouse/kernel'

/** Port of Linux deck slide 10: step through a real strace of `cat`. */
export function SyscallTrace({ fig }: { fig?: string }) {
  const [file, setFile] = useState<'ok' | 'denied'>('ok')
  const [n, setN] = useState(1)
  const trace = file === 'ok' ? TRACE_OK : TRACE_DENIED
  const cur = trace[n - 1]
  const cmd = file === 'ok' ? 'cat hostname.txt' : 'cat /etc/shadow'
  return (
    <Frame
      fig={fig}
      label="Interactive: the system calls of cat"
      caption={<>A real <code>strace</code> of GNU <code>cat</code> (coreutils 9.7), trimmed to the calls after the program has started. Each line is the program asking the kernel for something.</>}
      onReset={() => { setFile('ok'); setN(1) }}
      toolbar={<>
        <button type="button" className={btn(file === 'ok')} onClick={() => { setFile('ok'); setN(1) }}>cat hostname.txt</button>
        <button type="button" className={btn(file === 'denied')} onClick={() => { setFile('denied'); setN(1) }}>cat /etc/shadow</button>
      </>}
    >
      <div className="overflow-hidden rounded-md bg-[#060607] font-mono text-[0.74rem] leading-relaxed text-[#f7f2ee]/80">
        <div className="overflow-x-auto px-3 py-2">
          <div><span className="text-[#a9c3e8]">$</span> strace {cmd}</div>
          {trace.slice(0, n).map((c, i) => (
            <div key={i} className={cn('whitespace-pre', i === n - 1 ? 'text-[#f7f2ee]' : 'text-[#9c968f]', /EACCES/.test(c.line) && 'text-[#ecb487]')}>{c.line}</div>
          ))}
          {n === trace.length && <div className={file === 'ok' ? 'text-[#a9c3e8]' : 'text-[#ecb487]'}>{file === 'ok' ? 'lighthouse' : 'cat: /etc/shadow: Permission denied'}</div>}
        </div>
      </div>
      <p className="mt-3 min-h-[3.5rem] text-[0.9rem] leading-relaxed text-paper/90" aria-live="polite">
        <span className="mr-1.5 font-mono text-[0.72rem] text-dim">{n}/{trace.length}</span>{cur.explain}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button type="button" className={btn()} disabled={n <= 1} onClick={() => setN(n - 1)}>previous call</button>
        <button type="button" className={btn(true)} disabled={n >= trace.length} onClick={() => setN(n + 1)}>next call</button>
      </div>
    </Frame>
  )
}
