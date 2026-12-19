'use client'
import { useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { branch, commit, deleteBranch, initial, merge, switchTo, type Graph, type Step } from '@/lib/course/branches'

const NEW_NAMES = ['feature', 'hotfix']
const DX = 56
const DY = 46
const PAD = 28

function GraphSvg({ g }: { g: Graph }) {
  // one lane per branch name, in order of first use; a commit stays in the lane it was made on
  const lanes: string[] = []
  for (const c of g.commits) if (!lanes.includes(c.lane)) lanes.push(c.lane)
  for (const b of Object.keys(g.branches)) if (!lanes.includes(b)) lanes.push(b)
  const pos = new Map(g.commits.map((c, i) => [c.id, { x: PAD + i * DX, y: PAD + 10 + lanes.indexOf(c.lane) * DY }]))
  const width = PAD * 2 + (g.commits.length - 1) * DX + 140
  const height = PAD * 2 + 10 + (lanes.length - 1) * DY + 20
  const tips = new Map<string, string[]>()
  for (const [b, id] of Object.entries(g.branches)) tips.set(id, [...(tips.get(id) ?? []), b])
  const desc = `Commit graph: ${g.commits.length} commits. ${Object.entries(g.branches).map(([b, id]) => `${b} points to ${id}`).join(', ')}. HEAD is on ${g.head}.`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={desc} className="block max-w-none font-mono">
      {g.commits.flatMap((c) => c.parents.map((p, j) => {
        const a = pos.get(p)!, b = pos.get(c.id)!
        const d = a.y === b.y ? `M${a.x},${a.y} L${b.x},${b.y}` : `M${a.x},${a.y} C${a.x + DX * 0.6},${a.y} ${b.x - DX * 0.6},${b.y} ${b.x},${b.y}`
        return <path key={`${c.id}-${p}`} d={d} fill="none" stroke="var(--color-line-2)" strokeWidth={2} strokeDasharray={j === 1 ? '4 3' : undefined} />
      }))}
      {g.commits.map((c) => {
        const { x, y } = pos.get(c.id)!
        const isMerge = c.parents.length === 2
        const names = tips.get(c.id) ?? []
        return (
          <g key={c.id}>
            {isMerge && <circle cx={x} cy={y} r={11} fill="none" stroke="var(--accent)" strokeWidth={1.5} />}
            <circle cx={x} cy={y} r={7} fill={names.includes(g.head) ? 'var(--accent)' : 'var(--color-ink)'} stroke="var(--accent)" strokeWidth={2} />
            <text x={x} y={y + 24} textAnchor="middle" fontSize={10} fill="var(--color-mute)">{c.msg.startsWith('Merge') ? 'merge' : c.msg}</text>
            {names.map((b, k) => (
              <g key={b} transform={`translate(${x + 12}, ${y - 22 - k * 18})`}>
                <rect width={(b === g.head ? b.length + 7 : b.length) * 6.4 + 10} height={15} rx={2} fill={b === g.head ? 'var(--accent)' : 'var(--color-ink-2)'} stroke="var(--color-line-2)" />
                <text x={5} y={11} fontSize={10} fill={b === g.head ? 'var(--color-ink)' : 'var(--color-paper)'}>{b === g.head ? `HEAD → ${b}` : b}</text>
              </g>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

/** Port of Git session 1, slides 23–25: drive the commit graph yourself. */
export function BranchPlayground({ fig }: { fig?: string }) {
  const [g, setG] = useState<Graph>(initial)
  const [last, setLast] = useState<Step | null>(null)
  const go = (r: Step) => { setG(r.state); setLast(r) }
  const others = Object.keys(g.branches).filter((b) => b !== g.head)
  const tooMany = g.commits.length >= 14

  return (
    <Frame
      fig={fig}
      label="Interactive: branch playground"
      caption={<>Try <code>switch -c feature</code>, commit, <code>switch main</code>, <code>merge feature</code>: the label slides, no new commit. Reset, and commit on <code>main</code> before merging: now Git needs a commit with two parents.</>}
      onReset={() => { setG(initial()); setLast(null) }}
      toolbar={<button type="button" className={btn()} disabled={tooMany} onClick={() => go(commit(g))}>git commit</button>}
    >
      <div className="overflow-x-auto rounded-md border border-line bg-ink p-2">
        <GraphSvg g={g} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="space-y-2.5">
          <Row label="new branch">
            {NEW_NAMES.map((n) => (
              <span key={n} className="contents">
                <button type="button" className={btn()} disabled={n in g.branches} onClick={() => go(switchTo(g, n, true))}>switch -c {n}</button>
                <button type="button" className={btn()} disabled={n in g.branches} onClick={() => go(branch(g, n))}>branch {n}</button>
              </span>
            ))}
          </Row>
          <Row label="switch to">
            {Object.keys(g.branches).map((b) => <button key={b} type="button" aria-pressed={b === g.head} className={btn(b === g.head)} onClick={() => go(switchTo(g, b))}>{b}</button>)}
          </Row>
          <Row label={`merge into ${g.head}`}>
            {others.length ? others.map((b) => <button key={b} type="button" className={btn()} disabled={tooMany} onClick={() => go(merge(g, b))}>merge {b}</button>) : <span className="text-[0.8rem] text-dim">create a branch first</span>}
          </Row>
          {others.length > 0 && (
            <Row label="delete">
              {others.map((b) => <button key={b} type="button" className={btn()} onClick={() => go(deleteBranch(g, b))}>branch -d {b}</button>)}
            </Row>
          )}
        </div>

        <div className="min-w-0 overflow-hidden rounded-md bg-[#060607] font-mono text-[0.75rem] leading-relaxed text-[#f7f2ee]/80" aria-live="polite">
          <div className="max-h-[24rem] overflow-auto px-3 py-2">
            {last ? (
              <>
                <div><span className="text-[#a9c3e8]">$</span> {last.command}</div>
                {last.output && <pre className={cn('whitespace-pre', !last.ok && 'text-[#ecb487]')}>{last.output}</pre>}
                {last.kind === 'ff' && <div className="mt-1 font-sans text-[0.8rem] text-[#a9c3e8]">Fast-forward: no new commit. The {g.head} label slid forward.</div>}
                {last.kind === 'merge' && <div className="mt-1 font-sans text-[0.8rem] text-[#a9c3e8]">Both sides had moved: Git made a merge commit with two parents.</div>}
              </>
            ) : <div className="font-sans text-[0.8rem] text-[#9c968f]">Each button runs one real command. Its output appears here.</div>}
            <div className="mt-3 border-t border-white/10 pt-2">
              <div><span className="text-[#a9c3e8]">$</span> cat .git/HEAD</div>
              <div>ref: refs/heads/{g.head}</div>
              <div><span className="text-[#a9c3e8]">$</span> cat .git/refs/heads/{g.head}</div>
              <div>{g.branches[g.head]}<span className="text-[#9c968f]">… (40 hex characters + a newline)</span></div>
            </div>
          </div>
        </div>
      </div>
      {tooMany && <p className="mt-3 text-[0.8rem] text-mute">The graph is full. Reset to start again.</p>}
    </Frame>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="w-full font-mono text-[0.68rem] uppercase tracking-[0.14em] text-dim">{label}</span>
      {children}
    </div>
  )
}
