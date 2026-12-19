'use client'
import { useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { CONFLICTED, check, markerLines, resolve, type Choice, type Verdict } from '@/lib/course/conflict'

const CHOICES: { c: Choice; label: string }[] = [
  { c: 'ours', label: 'keep mine' },
  { c: 'theirs', label: "keep HQ's" },
  { c: 'both', label: 'keep both' },
]

/** Port of Git session 1, slide 26, with the Level 6 conflict and the Quest Master's real checks. */
export function ConflictResolver({ fig }: { fig?: string }) {
  const [text, setText] = useState(CONFLICTED)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const id = useId()
  const markers = markerLines(text)
  const reset = () => { setText(CONFLICTED); setVerdict(null) }

  return (
    <Frame
      fig={fig}
      label="Interactive: resolve a merge conflict"
      caption={<>Edit the file by hand or pick a side, then commit. Try committing with the markers still in: Git itself would let you, the quest bot doesn&apos;t.</>}
      onReset={reset}
      toolbar={CHOICES.map(({ c, label }) => (
        <button key={c} type="button" className={btn()} onClick={() => { setText(resolve(c)); setVerdict(null) }}>{label}</button>
      ))}
    >
      <label htmlFor={id} className="label">mission/briefing.txt <span className="normal-case tracking-normal text-dim">(editable)</span></label>
      <textarea
        id={id} value={text} spellCheck={false} rows={13} wrap="off"
        onChange={(e) => { setText(e.target.value); setVerdict(null) }}
        className="mt-2 block w-full min-w-0 resize-y overflow-x-auto rounded-md border border-line-2 bg-ink px-3 py-2 font-mono text-[0.78rem] leading-relaxed text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
      />
      <div className="mt-2 font-mono text-[0.75rem] text-mute">
        {markers.length
          ? <span className="text-signal-hi">✗ {markers.length} marker line{markers.length > 1 ? 's' : ''} left: {markers.map((m) => m.n).join(', ')}</span>
          : <span className="text-[var(--accent-hi)]">✓ no conflict markers</span>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btn()} onClick={() => setVerdict(check(text))} aria-label="commit + /check: git add, git commit --no-edit, then /check">commit + /check</button>
      </div>

      <div aria-live="polite" className="mt-3 min-h-[4.5rem] rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.75rem] leading-relaxed text-[#f7f2ee]/80">
        {!verdict ? (
          <span className="font-sans text-[0.8rem] text-[#9c968f]">The merge stops with <code>CONFLICT (content): Merge conflict in mission/briefing.txt</code>. Resolve it above.</span>
        ) : (
          <>
            <div><span className="text-[#a9c3e8]">$</span> git add mission/briefing.txt <span className="text-[#9c968f]"># git accepts it either way</span></div>
            <div><span className="text-[#a9c3e8]">$</span> git commit --no-edit</div>
            <div>[main 25f9e24] Merge remote-tracking branch &apos;upstream/intel-update&apos;</div>
            <div className="mt-2 font-sans text-[0.82rem]">
              <span className={cn('font-semibold', verdict.ok ? 'text-[#a9c3e8]' : 'text-[#ecb487]')}>Quest Master: {verdict.ok ? '✓ ' : '✗ '}</span>
              <span className={verdict.ok ? 'text-[#f7f2ee]' : 'text-[#ecb487]'}>{verdict.reason.replace(/`/g, '')}</span>
              {verdict.hint && <div className="text-[#9c968f]">Hint: {verdict.hint}</div>}
              {verdict.ok && /codename:[^\n]*\n[^\n]*codename:/.test(text) && (
                <div className="text-[#9c968f]">It passed because the bot reads the first <code>codename:</code> line. The file now contains two codenames, which no reviewer would accept.</div>
              )}
            </div>
          </>
        )}
      </div>
    </Frame>
  )
}
