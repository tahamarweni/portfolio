'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { CLEAN, CLEAN_MSG, CMDS, MESSY, START, rebase, subject, type Line } from '@/lib/course/rebase-todo'

const TONE: Record<string, string> = {
  pick: 'text-paper', reword: 'text-[var(--accent-hi)]', squash: 'text-signal-hi', fixup: 'text-signal-hi', drop: 'text-dim line-through',
}

/** Port of Git session 2, slide 16: the todo list of `git rebase -i main` on the quest's messy/login branch. */
export function RebaseTodoEditor({ fig }: { fig?: string }) {
  const [todo, setTodo] = useState<Line[]>(START)
  const [rewords, setRewords] = useState<Record<number, string>>({})
  const [squashMsg, setSquashMsg] = useState<Record<number, string>>({})
  const r = rebase(todo, rewords, squashMsg)

  const set = (n: number, l: Line) => setTodo(todo.map((x, k) => (k === n ? l : x)))
  const cycle = (n: number) => set(n, { ...todo[n], cmd: CMDS[(CMDS.indexOf(todo[n].cmd) + 1) % CMDS.length] })
  const move = (n: number, d: -1 | 1) => {
    const m = n + d
    if (m < 0 || m >= todo.length) return
    const t = [...todo]; [t[n], t[m]] = [t[m], t[n]]
    setTodo(t); setRewords({}); setSquashMsg({})
  }
  // squash groups: a pick/reword followed by at least one squash. Git opens a second editor for their message.
  const groups: { head: number; combined: string; squash: boolean }[] = []
  todo.forEach((l, n) => {
    if (l.cmd === 'pick' || l.cmd === 'reword') groups.push({ head: n, combined: l.cmd === 'reword' ? (rewords[n] ?? MESSY[l.i].msg) : MESSY[l.i].msg, squash: false })
    else if (l.cmd === 'squash' && groups.length) { const g = groups[groups.length - 1]; g.combined += `\n\n${MESSY[l.i].msg}`; g.squash = true }
  })
  const squashGroups = groups.filter((g) => g.squash)

  return (
    <Frame
      fig={fig}
      label="Interactive: the git rebase -i todo list"
      caption={<>Click a command to cycle <code>pick → reword → squash → fixup → drop</code>; ▲▼ reorder. Try <code>squash</code> on the first line, or moving <code>remove console.log</code> above <code>fix again</code>.</>}
      onReset={() => { setTodo(START); setRewords({}); setSquashMsg({}) }}
      toolbar={<button type="button" className={btn()} onClick={() => { setTodo(CLEAN); setRewords({}); setSquashMsg({ 0: CLEAN_MSG }) }}>clean up (Level 4)</button>}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="label">git-rebase-todo · oldest first</div>
          <ol className="mt-2 space-y-1 rounded-md border border-line bg-ink p-2 font-mono text-[0.78rem]">
            {todo.map((l, n) => (
              <li key={l.i} className={cn('rounded-sm px-1 py-0.5', !r.ok && r.stoppedAt === n && 'bg-amber/10')}>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => cycle(n)} aria-label={`Line ${n + 1}: ${l.cmd} ${MESSY[l.i].msg}. Change command`}
                    className={cn('w-[4.6rem] shrink-0 rounded-sm border border-line-2 px-1.5 py-0.5 text-left hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]', TONE[l.cmd])}>
                    {l.cmd}
                  </button>
                  <span className="hidden shrink-0 text-dim sm:inline">{MESSY[l.i].id}</span>
                  <span className={cn('min-w-0 flex-1 truncate', l.cmd === 'drop' ? 'text-dim line-through' : 'text-paper')}>{MESSY[l.i].msg}</span>
                  <button type="button" aria-label={`Move ${MESSY[l.i].msg} up`} disabled={n === 0} onClick={() => move(n, -1)} className="shrink-0 px-1 text-mute hover:text-paper disabled:opacity-30">▲</button>
                  <button type="button" aria-label={`Move ${MESSY[l.i].msg} down`} disabled={n === todo.length - 1} onClick={() => move(n, 1)} className="shrink-0 px-1 text-mute hover:text-paper disabled:opacity-30">▼</button>
                </div>
                {l.cmd === 'reword' && (
                  <input aria-label={`New message for ${MESSY[l.i].msg}`} value={rewords[n] ?? MESSY[l.i].msg} onChange={(e) => setRewords({ ...rewords, [n]: e.target.value })}
                    className="mt-1 ml-[5rem] w-[calc(100%-5rem)] rounded-sm border border-line-2 bg-ink-2 px-1.5 py-0.5 text-paper outline-none focus-visible:border-[var(--accent)]" />
                )}
              </li>
            ))}
          </ol>
          {r.ok && squashGroups.map((g) => (
            <div key={g.head} className="mt-3">
              <label className="label block" htmlFor={`sq-${g.head}`}>the second editor · message of the combined commit</label>
              <textarea id={`sq-${g.head}`} rows={3} value={squashMsg[g.head] ?? g.combined} onChange={(e) => setSquashMsg({ ...squashMsg, [g.head]: e.target.value })}
                className="mt-1.5 block w-full resize-y rounded-md border border-line-2 bg-ink px-2 py-1.5 font-mono text-[0.78rem] text-paper outline-none focus-visible:border-[var(--accent)]" />
            </div>
          ))}
        </div>

        <div className="min-w-0" aria-live="polite">
          <div className="label">git log --oneline main..feature/login</div>
          <div className="mt-2 overflow-hidden rounded-md bg-[#060607] font-mono text-[0.74rem] leading-relaxed text-[#f7f2ee]/80">
            <div className="max-h-80 overflow-auto px-3 py-2">
              {r.ok ? (
                r.log.length ? r.log.map((c) => (
                  <div key={c.id} className="flex gap-2"><span className="text-[#ecb487]">{c.id}</span><span className="text-[#f7f2ee]">{subject(c.msg)}</span>
                    {c.from.length > 1 && <span className="text-[#9c968f]">({c.from.length} commits)</span>}</div>
                )) : <div className="text-[#9c968f]">(empty: every commit dropped, the branch is now just main)</div>
              ) : <pre className="whitespace-pre-wrap break-words text-[#ecb487]">{r.output}</pre>}
            </div>
          </div>
          <p className="mt-2 text-[0.8rem] text-mute">
            {r.ok
              ? <>Every commit is new (new hash): they were replayed onto a newer <code>main</code>. {r.log.length === 1 && subject(r.log[0].msg) === CLEAN_MSG && <span className="text-[var(--accent-hi)]">That&apos;s the Level 4 answer.</span>}</>
              : r.stoppedAt === null ? 'Git refuses before doing anything: there is no previous commit to melt into.' : <>Git stopped at line {r.stoppedAt + 1}: that commit changes a file that isn&apos;t in the version it expects (<code className="break-words">{r.output.split('\n').find((x) => x.startsWith('CONFLICT'))?.replace(/\.\s+Version.*$/, '.')}</code>). <code>git rebase --abort</code> puts everything back.</>}
          </p>
        </div>
      </div>
    </Frame>
  )
}
