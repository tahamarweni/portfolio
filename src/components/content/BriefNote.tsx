'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { Brief, BriefTerm } from '@/lib/brief'

const STEP = 0.045 // seconds between words: they settle in like a sentence being said, not a reveal

/**
 * The summary as a sentence. Words drift in once, the key phrases underline themselves, and hovering a
 * phrase lists what it stands for underneath. Nothing loops; after the first second it is just text.
 */
export function BriefNote({ brief }: { brief: Brief }) {
  const [open, setOpen] = useState<number | null>(null)
  let w = 0
  const words = (s: string) => s.split(/(\s+)/).map((t, i) => (/^\s+$/.test(t) || !t ? t : <span key={i} className="brief-word" style={{ animationDelay: `${0.15 + w++ * STEP}s` }}>{t}</span>))
  const terms = brief.parts.filter((p): p is BriefTerm => typeof p !== 'string')
  const shown = open !== null ? terms[open] : null

  return (
    <div className="relative" onMouseLeave={() => setOpen(null)}>
      <div className="label mb-5 flex items-center gap-3"><span className="h-px w-8 bg-line-2" />{brief.lead}</div>
      <p className="text-balance text-[1.3rem] leading-[1.5] tracking-[-0.01em] text-paper/55 md:text-[1.8rem]">
        {brief.parts.map((p, i) => {
          // punctuation right after a phrase stays on its line
          const next = brief.parts[i + 1], tail = typeof next === 'string' ? (next.match(/^[,.:;]+/)?.[0] ?? '') : ''
          if (typeof p === 'string') {
            const prev = brief.parts[i - 1], rest = typeof prev !== 'string' && prev ? p.replace(/^[,.:;]+/, '') : p
            return <span key={i}>{words(rest)}</span>
          }
          const k = terms.indexOf(p), on = open === k, delay = 0.15 + w * STEP
          const body = words(p.text)
          return (
            <span key={i} className="whitespace-nowrap"><button type="button" onMouseEnter={() => setOpen(k)} onFocus={() => setOpen(k)} onClick={() => setOpen(on ? null : k)}
              className="cursor-target relative inline whitespace-normal text-left text-paper transition-colors duration-500"
              style={{ color: on ? p.color : undefined }}>
              {body}
              <span aria-hidden className="brief-line absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full transition-opacity duration-500"
                style={{ background: p.color, opacity: open === null || on ? 0.7 : 0.2, animationDelay: `${delay + 0.35}s` }} />
            </button>{tail && <span className="brief-word" style={{ animationDelay: `${delay}s` }}>{tail}</span>}</span>
          )
        })}
      </p>
      {/* what the phrase under the cursor stands for */}
      <div className="mt-6 min-h-[7.5rem]">
        {shown ? (
          <ul key={open} className="space-y-1.5 border-l pl-4" style={{ borderColor: `color-mix(in oklab, ${shown.color} 45%, transparent)` }}>
            {shown.items.slice(0, 5).map((it, i) => (
              <li key={it.href + i} className="brief-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <Link href={it.href} className="cursor-target group flex items-center gap-2.5 text-sm text-mute transition hover:text-paper">
                  <span className="size-1.5 shrink-0 rounded-full" style={{ background: it.color }} />
                  <span className="truncate">{it.title}</span>
                  <span className="text-dim opacity-0 transition group-hover:opacity-100">→</span>
                </Link>
              </li>
            ))}
            {shown.items.length > 5 && <li className="brief-item pl-4 font-mono text-[0.68rem] text-dim" style={{ animationDelay: '0.25s' }}>and {shown.items.length - 5} more below</li>}
          </ul>
        ) : (
          <p className="brief-item font-mono text-[0.66rem] uppercase tracking-[0.2em] text-dim" style={{ animationDelay: `${0.4 + w * STEP}s` }}>
            <span className="hidden md:inline">hover</span><span className="md:hidden">tap</span> an underlined phrase to see what it means
          </p>
        )}
      </div>
    </div>
  )
}
