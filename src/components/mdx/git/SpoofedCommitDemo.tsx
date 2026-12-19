'use client'
import { useId, useState } from 'react'
import { Frame, btn } from '@/components/mdx/course/Frame'
import { cn } from '@/lib/cn'
import { command, show, type Input } from '@/lib/course/signing'

const PRESETS: { label: string; v: Pick<Input, 'name' | 'email'> }[] = [
  { label: 'me', v: { name: 'agent', email: 'agent@example.com' } },
  { label: 'pretend to be Linus', v: { name: 'Linus Torvalds', email: 'torvalds@linux-foundation.org' } },
  { label: 'my unverified email', v: { name: 'agent', email: 'agent@old-school.example' } },
  { label: 'an email nobody owns', v: { name: 'agent', email: 'agent@nowhere.example' } },
]
const START: Input = { name: 'Linus Torvalds', email: 'torvalds@linux-foundation.org', signed: false, keyIsSigningKey: true }

/** Port of Git session 2, slide 8: anyone can be Linus, until you check signatures. */
export function SpoofedCommitDemo({ fig }: { fig?: string }) {
  const [i, setI] = useState<Input>(START)
  const s = show(i)
  const nameId = useId(), emailId = useId()
  const initials = (s.account ?? i.name).split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <Frame
      fig={fig}
      label="Interactive: a spoofed commit and its verification badge"
      caption={<>Start as Linus, unsigned: GitHub shows his account. Tick &quot;signed&quot;. Then switch to your own email. Only one combination gets Verified.</>}
      onReset={() => setI(START)}
      toolbar={PRESETS.map((p) => (
        <button key={p.label} type="button" className={btn(i.email === p.v.email && i.name === p.v.name)} onClick={() => setI({ ...i, ...p.v })}>{p.label}</button>
      ))}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <label htmlFor={nameId} className="label">user.name</label>
            <input id={nameId} value={i.name} onChange={(e) => setI({ ...i, name: e.target.value })} spellCheck={false}
              className="mt-1.5 w-full rounded-md border border-line-2 bg-ink px-3 py-1.5 font-mono text-sm text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]" />
          </div>
          <div>
            <label htmlFor={emailId} className="label">user.email</label>
            <input id={emailId} value={i.email} onChange={(e) => setI({ ...i, email: e.target.value })} spellCheck={false}
              className="mt-1.5 w-full rounded-md border border-line-2 bg-ink px-3 py-1.5 font-mono text-sm text-paper outline-none focus-visible:border-[var(--accent)] focus-visible:ring-1 focus-visible:ring-[var(--accent)]" />
          </div>
          <label className="flex items-start gap-2 text-sm text-paper">
            <input type="checkbox" checked={i.signed} onChange={(e) => setI({ ...i, signed: e.target.checked })} className="mt-1 accent-[var(--accent)]" />
            signed with my SSH key
          </label>
          <label className={cn('flex items-start gap-2 text-sm', i.signed ? 'text-paper' : 'text-dim')}>
            <input type="checkbox" checked={i.keyIsSigningKey} disabled={!i.signed} onChange={(e) => setI({ ...i, keyIsSigningKey: e.target.checked })} className="mt-1 accent-[var(--accent)]" />
            <span>that key is added on GitHub as a <em>Signing</em> key (not only Authentication)</span>
          </label>
        </div>

        <div className="min-w-0" aria-live="polite">
          <div className="label">what github shows</div>
          <div className="mt-2 rounded-md border border-line bg-ink p-3">
            <div className="flex items-start gap-3">
              <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-full font-mono text-[0.75rem]', s.account ? 'bg-[var(--accent)]/20 text-[var(--accent-hi)]' : 'bg-ink-2 text-dim')}>{initials}</span>
              <div className="min-w-0 flex-1">
                <div className="text-[0.95rem] font-medium text-paper">fix: harmless typo</div>
                <div className="mt-0.5 text-[0.8rem] text-mute">
                  {s.account ? <span className="text-paper">@{s.account}</span> : <span>{i.name || '(no name)'}</span>} committed just now
                  {s.account && i.name && <span className="text-dim"> (name in the commit: {i.name})</span>}
                </div>
              </div>
              {s.badge !== 'none' && (
                <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium', s.badge === 'Verified' ? 'border-[var(--accent)] text-[var(--accent-hi)]' : 'border-amber/70 text-amber')}>
                  {s.badge === 'Verified' ? '✓ ' : ''}{s.badge}
                </span>
              )}
            </div>
          </div>
          <p className="mt-3 text-[0.85rem] text-paper/85">
            {s.reason && <code className="mr-1.5 rounded-sm bg-ink-2 px-1.5 py-0.5 font-mono text-[0.75rem] text-[var(--accent-hi)]">{s.reason}</code>}
            {s.why}
          </p>
          <div className="mt-3 overflow-x-auto whitespace-pre rounded-md bg-[#060607] px-3 py-2 font-mono text-[0.72rem] text-[#f7f2ee]/80">
            <span className="text-[#a9c3e8]">$</span> {command(i)}
          </div>
        </div>
      </div>
    </Frame>
  )
}
