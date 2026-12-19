'use client'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useInView } from 'motion/react'
import { RotateCcw, FastForward } from 'lucide-react'

// reduced motion, read so that the server render and the first client render agree (no hydration mismatch)
const RM = '(prefers-reduced-motion: reduce)'
const subscribeRM = (f: () => void) => { const m = matchMedia(RM); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
const useReducedMotionSafe = () => useSyncExternalStore(subscribeRM, () => matchMedia(RM).matches, () => false)

type Line = { kind: 'cmd'; prompt: string; text: string } | { kind: 'out'; text: string }

function parse(code: string): Line[] {
  return code.replace(/\n$/, '').split('\n').map((l) => {
    const m = /^([$#❯>]) (.*)$/.exec(l)
    return m ? { kind: 'cmd', prompt: m[1], text: m[2] } : { kind: 'out', text: l }
  })
}

/**
 * Asciinema-style replay. Use from markdown:
 *   ```terminal title="root@kali"
 *   $ nmap -sCV 10.10.11.42
 *   22/tcp open ssh
 *   ```
 * or in MDX: <Terminal title="…" code={`…`} />
 */
export function Terminal({ code, title = 'operator@kali', speed = '28' }: { code: string; title?: string; speed?: string }) {
  const lines = useMemo(() => parse(code), [code])
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const reduce = useReducedMotionSafe()
  // progress: index of current line, and chars typed in it
  const [line, setLine] = useState(0)
  const [chars, setChars] = useState(0)
  const [run, setRun] = useState(0)
  const done = reduce || line >= lines.length

  useEffect(() => {
    if (!inView || done) return
    const cur = lines[line]
    const ms = Number(speed)
    let t: ReturnType<typeof setTimeout>
    if (cur.kind === 'cmd' && chars < cur.text.length) {
      t = setTimeout(() => setChars((c) => c + 1), ms * (0.5 + Math.random()))
    } else {
      const pause = cur.kind === 'cmd' ? 380 : lines[line + 1]?.kind === 'cmd' ? 260 : 35
      t = setTimeout(() => { setLine((l) => l + 1); setChars(0) }, pause)
    }
    return () => clearTimeout(t)
  }, [inView, line, chars, lines, done, speed, run])

  const skip = () => setLine(lines.length)
  const replay = () => { setLine(0); setChars(0); setRun((r) => r + 1) }

  return (
    <div ref={ref} className="term not-prose my-8 overflow-hidden rounded-md border border-line bg-[#060607] shadow-[0_0_0_1px_rgba(0,0,0,.4),0_30px_60px_-30px_color-mix(in_oklab,var(--accent)_35%,transparent)]">
      <div className="flex items-center justify-between border-b border-line bg-ink-2/70 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-signal/80" />
          <span className="size-2.5 rounded-full bg-amber/80" />
          <span className="size-2.5 rounded-full bg-mint/80" />
          <span className="ml-3 font-mono text-[0.75rem] text-mute">{title}</span>
        </div>
        <button type="button" onClick={done ? replay : skip} aria-label={done ? `Replay the ${title} session` : `Skip to the end of the ${title} session`} className="flex items-center gap-1.5 rounded-sm font-mono text-[0.75rem] uppercase tracking-widest text-dim hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
          {done ? <RotateCcw className="size-3" /> : <FastForward className="size-3" />}
          {done ? 'replay' : 'skip'}
        </button>
      </div>
      <div className="relative max-h-[32rem] overflow-auto p-4 font-mono text-[0.82rem] leading-[1.65]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2px,rgba(255,255,255,.018)_3px)]" />
        {/* full text for screen readers and no-JS */}
        <pre className="sr-only">{code}</pre>
        <div aria-hidden>
          {lines.slice(0, done ? lines.length : line + 1).map((l, i) => {
            const typing = i === line && !done
            if (l.kind === 'out') return typing ? null : <div key={i} className="whitespace-pre-wrap break-all text-paper/70">{l.text || ' '}</div>
            const text = typing ? l.text.slice(0, chars) : l.text
            return (
              <div key={i} className="whitespace-pre-wrap break-all">
                <span className={l.prompt === '#' ? 'text-signal-hi' : 'text-mint-hi'}>{l.prompt} </span>
                <span className="text-paper">{text}</span>
                {typing && <span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-blink bg-paper/80" />}
              </div>
            )
          })}
          {done && (
            <div><span className="text-mint-hi">$ </span><span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-blink bg-paper/80" /></div>
          )}
        </div>
      </div>
    </div>
  )
}
