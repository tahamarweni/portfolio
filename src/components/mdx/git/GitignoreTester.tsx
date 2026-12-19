'use client'
import { useId, useMemo, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { check, parse } from '@/lib/course/gitignore'

const START = '# secrets\n.env*\n\n# logs and builds\n*.log\nbuild/'
const ANSWER = '.env\n*.log\nbuild/\n__pycache__/'
// the season-2 quest repository, plus server.log, which is already committed (tracked)
const FILES = ['.env', '.env.example', '.gitignore', 'app/__pycache__/greet.cpython-312.pyc', 'app/config.txt', 'app/greet.js',
  'build/app.bin', 'debug.log', 'logs/app.log', 'server.log']
const TRACKED = new Set(['server.log', '.env.example', '.gitignore', 'app/config.txt', 'app/greet.js'])
const MUST_IGNORE = new Set(['.env', 'debug.log', 'logs/app.log', 'build/app.bin', 'app/__pycache__/greet.cpython-312.pyc'])

/** Port of Git session 2, slide 5: edit the rules, see what Git would ignore. */
export function GitignoreTester({ fig }: { fig?: string }) {
  const [text, setText] = useState(START)
  const id = useId()
  const rules = useMemo(() => parse(text), [text])
  const rows = FILES.map((f) => ({ f, v: check(rules, f), tracked: TRACKED.has(f) }))
  const wrong = rows.filter(({ f, v }) => (MUST_IGNORE.has(f) !== v.ignored) && f !== 'server.log').length

  return (
    <Frame
      fig={fig}
      label="Interactive: .gitignore tester"
      caption={<>Look at <code>.env.example</code>: the template your teammates need is hidden. Add <code>!.env.example</code> below <code>.env*</code>. Then look at <code>server.log</code>.</>}
      onReset={() => setText(START)}
      toolbar={<button type="button" className={btn()} onClick={() => setText(ANSWER)}>show the Level 1 answer</button>}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div>
          <label htmlFor={id} className="label block">.gitignore</label>
          <textarea
            id={id} value={text} onChange={(e) => setText(e.target.value)} rows={9} spellCheck={false} wrap="off"
            className="mt-2 block w-full resize-y rounded-md border border-line-2 bg-ink px-3 py-2 font-mono text-[0.8rem] leading-relaxed text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
          />
          <p className="mt-2 text-[0.78rem] text-mute">One pattern per line. <code className="font-mono">#</code> comment, <code className="font-mono">!</code> re-include, trailing <code className="font-mono">/</code> folders only.</p>
        </div>
        <div className="min-w-0">
          <div className="label block">the repository</div>
          <ul className="mt-2 space-y-1 font-mono text-[0.78rem]" aria-live="polite">
            {rows.map(({ f, v, tracked }) => {
              const trap = tracked && v.ignored
              const status = trap ? 'still tracked' : v.ignored ? 'ignored' : tracked ? 'tracked' : 'untracked'
              return (
                <li key={f} className={cn('flex flex-wrap items-baseline justify-between gap-x-3 rounded-sm px-2 py-1', trap ? 'bg-amber/10' : v.ignored ? 'opacity-60' : '')}>
                  <span className={cn('break-all', v.ignored && !trap ? 'text-dim line-through decoration-line-2' : 'text-paper')}>{f}</span>
                  <span className={cn('text-[0.7rem]', trap ? 'text-amber' : v.ignored ? 'text-dim' : 'text-[var(--accent-hi)]')}>
                    {status}
                    {v.by && <span className="text-dim"> · {v.viaDir ? `${v.viaDir}/ by ` : ''}line {v.by.line}: {v.by.text}</span>}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-[0.8rem] text-mute" aria-live="polite">
            {wrong === 0 ? <span className="text-[var(--accent-hi)]">✓ matches the quest&apos;s must-ignore and must-keep lists.</span> : <>{wrong} file{wrong > 1 ? 's' : ''} not as the quest expects.</>}
            {' '}<span className="text-amber">server.log</span> is already committed: a rule changes nothing for it until <code className="font-mono">git rm --cached server.log</code>.
          </p>
        </div>
      </div>
    </Frame>
  )
}
