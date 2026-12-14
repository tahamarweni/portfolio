'use client'
import { useRef, useState, type ComponentProps } from 'react'
import { Check, Copy } from 'lucide-react'

/** wraps rehype-pretty-code <pre>: language tab, copy button, window chrome */
export function CodeBlock(props: ComponentProps<'pre'> & { 'data-language'?: string }) {
  const ref = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const lang = props['data-language']
  const copy = async () => {
    await navigator.clipboard.writeText(ref.current?.innerText ?? '')
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="screen group not-prose relative my-7 overflow-hidden rounded-md border border-line bg-ink-1">
      <div className="flex items-center justify-between border-b border-line bg-ink-2/60 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-line-2" />
          <span className="size-2.5 rounded-full bg-line-2" />
          <span className="size-2.5 rounded-full bg-line-2" />
          {lang && lang !== 'plaintext' && (
            <span className="ml-3 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-mute">{lang}</span>
          )}
        </div>
        <button
          onClick={copy}
          aria-label="Copy code"
          className="flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-widest text-dim transition hover:text-paper"
        >
          {copied ? <Check className="size-3.5 text-mint-hi" /> : <Copy className="size-3.5" />}
          {copied ? 'copied' : 'copy'}
        </button>
      </div>
      <pre ref={ref} {...props} className="overflow-x-auto text-[0.84rem] leading-[1.7] [&>code]:grid [&>code]:py-4 [&>code]:font-mono" />
    </div>
  )
}
