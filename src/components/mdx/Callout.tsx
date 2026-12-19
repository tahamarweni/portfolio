import type { ReactNode } from 'react'
import {
  AlertTriangle, Bug, CheckCircle2, Flame, Info, Lightbulb, ListTodo, Quote, ShieldAlert, Skull, XOctagon, FileText, type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'

type Variant = { icon: LucideIcon; tone: string; label: string }
const tones = {
  mint: 'text-mint-hi border-mint/40 bg-mint/[0.06]',
  red: 'text-signal-hi border-signal/40 bg-signal/[0.06]',
  amber: 'text-amber border-amber/40 bg-amber/[0.06]',
  // sky/violet are fixed palette colours, not theme tokens: give them a dark ink in the light theme
  blue: 'text-sky-300 [.light_&]:text-sky-800 border-sky-400/40 bg-sky-400/[0.06]',
  violet: 'text-violet-300 [.light_&]:text-violet-800 border-violet-400/40 bg-violet-400/[0.06]',
  gray: 'text-mute border-line-2 bg-ink-2',
}
const variants: Record<string, Variant> = {
  note: { icon: Info, tone: tones.blue, label: 'Note' },
  info: { icon: Info, tone: tones.blue, label: 'Info' },
  abstract: { icon: FileText, tone: tones.violet, label: 'Abstract' },
  summary: { icon: FileText, tone: tones.violet, label: 'Summary' },
  todo: { icon: ListTodo, tone: tones.mint, label: 'TL;DR' },
  tldr: { icon: ListTodo, tone: tones.mint, label: 'TL;DR' },
  tip: { icon: Lightbulb, tone: tones.mint, label: 'Tip' },
  hint: { icon: Lightbulb, tone: tones.mint, label: 'Hint' },
  success: { icon: CheckCircle2, tone: tones.mint, label: 'Success' },
  flag: { icon: Flame, tone: tones.mint, label: 'Flag captured' },
  important: { icon: ShieldAlert, tone: tones.violet, label: 'Important' },
  warning: { icon: AlertTriangle, tone: tones.amber, label: 'Warning' },
  caution: { icon: AlertTriangle, tone: tones.amber, label: 'Caution' },
  failure: { icon: XOctagon, tone: tones.red, label: 'Failure' },
  danger: { icon: Skull, tone: tones.red, label: 'Danger' },
  dangerous: { icon: Skull, tone: tones.red, label: 'Danger' },
  bug: { icon: Bug, tone: tones.red, label: 'Bug' },
  quote: { icon: Quote, tone: tones.gray, label: 'Quote' },
}

export function Callout({
  type = 'note', title, fold, children,
}: { type?: string; title?: string; fold?: 'open' | 'closed'; children?: ReactNode }) {
  const v = variants[type] ?? variants.note
  const Icon = v.icon
  const head = (
    <span className="flex items-center gap-2.5 font-mono text-[0.75rem] uppercase tracking-[0.16em]">
      <Icon className="size-4 shrink-0" strokeWidth={1.75} />
      <span>{title || v.label}</span>
    </span>
  )
  const body = <div className="callout-body mt-3 text-[0.97rem] text-paper/85 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
  const box = cn('not-italic my-7 rounded-md border-l-2 border px-5 py-4 [&_ul]:my-2', v.tone)

  if (fold) {
    return (
      <details open={fold === 'open'} className={cn(box, 'group')}>
        <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
          {head}
          <span className="font-mono text-xs opacity-60 transition group-open:rotate-90">▸</span>
        </summary>
        {body}
      </details>
    )
  }
  return (
    <aside className={box}>
      {head}
      {body}
    </aside>
  )
}
