'use client'
import { useEffect, useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { byteLength, DEMO_CHAIN, DEMO_IDS, hashChain, hashObject, commitText } from '@/lib/course/git-objects'

const HELLO_ID = 'ce013625030ba8dba906f756967f9e9ca394464a' // git hash-object of "hello\n", so the first render needs no JS
const FIRST_MSG = DEMO_CHAIN[0].message

/** shell-safe printf argument for the equivalent command */
const printfArg = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/%/g, '%%').replace(/'/g, `'\\''`).replace(/\n/g, '\\n')}'`

function Blob() {
  const [text, setText] = useState('hello')
  const [nl, setNl] = useState(true)
  const content = text + (nl ? '\n' : '')
  const [hash, setHash] = useState<{ for: string; id: string }>({ for: 'hello\n', id: HELLO_ID })
  const id = useId()
  useEffect(() => {
    let live = true
    hashObject('blob', content).then((h) => live && setHash({ for: content, id: h }))
    return () => { live = false }
  }, [content])
  const bytes = byteLength(content)
  const ready = hash.for === content

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <label htmlFor={id} className="label">file content</label>
        <textarea
          id={id} value={text} onChange={(e) => setText(e.target.value)} rows={3} spellCheck={false}
          className="mt-2 w-full resize-y rounded-md border border-line-2 bg-ink px-3 py-2 font-mono text-sm text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
        />
        <label className="mt-2 flex items-center gap-2 text-sm text-mute">
          <input type="checkbox" checked={nl} onChange={(e) => setNl(e.target.checked)} className="accent-[var(--accent)]" />
          ends with a newline (as <code className="whitespace-nowrap font-mono text-[0.85em]">echo</code> and most editors write it)
        </label>
        <div className="mt-3 font-mono text-[0.78rem] text-mute">
          {content.length} characters · <span className="text-paper">{bytes} bytes</span>
          {bytes !== content.length && <span className="text-[var(--accent-hi)]"> · not the same: Git counts bytes</span>}
        </div>
      </div>
      <div className="min-w-0 space-y-3">
        <div>
          <div className="label">what Git hashes</div>
          <div className="mt-2 overflow-x-auto whitespace-pre rounded-md border border-line bg-ink px-3 py-2 font-mono text-[0.8rem] text-paper">
            <span className="text-[var(--accent-hi)]">blob {bytes}</span><span className="text-signal-hi">\0</span>
            {content.split('\n').map((l, i, all) => (
              <span key={i}>{l}{i < all.length - 1 && <span className="text-signal-hi">\n</span>}</span>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          <div className="label">sha-1 = the blob&apos;s id</div>
          <div className={cn('mt-2 break-all font-mono text-[0.85rem]', ready ? 'text-paper' : 'text-dim')}>{hash.id}</div>
        </div>
        <div className="overflow-x-auto whitespace-pre rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.75rem] text-[#f7f2ee]/80">
          <span className="text-[#a9c3e8]">$</span> printf {printfArg(content)} | git hash-object --stdin
        </div>
      </div>
    </div>
  )
}

function Chain() {
  const [msg, setMsg] = useState(FIRST_MSG)
  const [chain, setChain] = useState(() => DEMO_IDS.map((id, i) => ({ id, text: commitText({ ...DEMO_CHAIN[i], parent: DEMO_IDS[i - 1] }) })))
  const id = useId()
  useEffect(() => {
    let live = true
    hashChain(DEMO_CHAIN.map((c, i) => (i === 0 ? { ...c, message: msg } : c))).then((c) => live && setChain(c))
    return () => { live = false }
  }, [msg])

  return (
    <div>
      <label htmlFor={id} className="label">message of the first commit</label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id={id} value={msg} onChange={(e) => setMsg(e.target.value)} spellCheck={false}
          className="min-w-0 flex-1 rounded-md border border-line-2 bg-ink px-3 py-1.5 font-mono text-sm text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
        />
        <button type="button" className={btn()} onClick={() => setMsg('init: Project skeleton')}>capitalise one letter</button>
      </div>
      <ol className="mt-5 grid gap-3 lg:grid-cols-3" aria-live="polite">
        {chain.map((c, i) => {
          const changed = c.id !== DEMO_IDS[i]
          return (
            <li key={i} className={cn('min-w-0 rounded-md border bg-ink p-3', changed ? 'border-signal/60' : 'border-line')}>
              <div className="flex items-baseline justify-between gap-2 font-mono text-[0.72rem]">
                <span className="text-mute">commit {i + 1}</span>
                <span className={changed ? 'text-signal-hi' : 'text-dim'}>{changed ? 'new id' : 'unchanged'}</span>
              </div>
              <div className={cn('mt-1 break-all font-mono text-[0.78rem]', changed ? 'text-signal-hi' : 'text-[var(--accent-hi)]')}>{c.id}</div>
              <pre className="mt-2 overflow-x-auto whitespace-pre font-mono text-[0.68rem] leading-relaxed text-mute">
                {c.text.split('\n').map((l, j) => (
                  <span key={j} className={cn('block', l.startsWith('parent') && changed && 'text-signal-hi')}>{l || ' '}</span>
                ))}
              </pre>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Port of Git session 1, slide 14: how Git names things. */
export function GitHashPlayground({ fig }: { fig?: string }) {
  const [mode, setMode] = useState<'blob' | 'chain'>('blob')
  const [key, setKey] = useState(0)
  return (
    <Frame
      fig={fig}
      label="Interactive: compute Git object ids in the browser"
      caption={mode === 'blob'
        ? <>Type <code>hello</code>, then add an <code>é</code>: the size in the header changes by two. The hash is computed in your browser and matches <code>git hash-object</code>.</>
        : <>Change one letter in the first message and watch all three ids change. The other two commits didn&apos;t change, only their parent line did.</>}
      onReset={() => setKey((k) => k + 1)}
      toolbar={
        <div role="group" aria-label="What to hash" className="flex gap-1.5">
          <button type="button" aria-pressed={mode === 'blob'} onClick={() => setMode('blob')} className={btn(mode === 'blob')}>a file</button>
          <button type="button" aria-pressed={mode === 'chain'} onClick={() => setMode('chain')} className={btn(mode === 'chain')}>a chain of commits</button>
        </div>
      }
    >
      {mode === 'blob' ? <Blob key={key} /> : <Chain key={key} />}
    </Frame>
  )
}
