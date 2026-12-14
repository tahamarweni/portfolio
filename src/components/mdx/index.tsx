import * as runtime from 'react/jsx-runtime'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { Callout } from './Callout'
import { CodeBlock } from './CodeBlock'
import { Figure } from './Figure'
import { Terminal } from './Terminal'
import { KillChain, Mitre } from './KillChain'
import { CVE, Embed, Steps, Video } from './Media'
import { Tabs, Tab } from './Tabs'
import DecryptedText from '@/components/reactbits/DecryptedText'
import GlitchText from '@/components/reactbits/GlitchText'

function A({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/') || href.startsWith('#')) return <Link href={href} {...props} />
  return <a href={href} target="_blank" rel="noreferrer" {...props} />
}

function Table(props: ComponentProps<'table'>) {
  return <div className="not-prose-wrap my-8 overflow-x-auto rounded-md border border-line [&_table]:my-0"><table {...props} /></div>
}

/**
 * Every component usable inside .mdx files without importing it.
 * Add your own here — that is the extension point.
 */
export const mdxComponents = {
  a: A,
  pre: CodeBlock,
  img: Figure,
  table: Table,
  Callout,
  Terminal,
  KillChain,
  Mitre,
  Video,
  Embed,
  Steps,
  CVE,
  Tabs,
  Tab,
  Decrypt: ({ children }: { children: string }) => <DecryptedText text={children} animateOn="view" sequential speed={30} />,
  Glitch: ({ children }: { children: string }) => <GlitchText>{children}</GlitchText>,
}

type MdxModule = (props: { components?: Record<string, unknown> }) => ReactNode
const cache = new Map<string, MdxModule>()

/** Velite compiles each file to a function body; evaluate it once per document. */
function load(code: string): MdxModule {
  let fn = cache.get(code)
  if (!fn) {
    fn = new Function(code)({ ...runtime }).default as MdxModule
    cache.set(code, fn)
  }
  return fn
}

/** Server component: renders compiled MDX with the component map above (MDX output is hook-free). */
export function MDXContent({ code }: { code: string }) {
  return load(code)({ components: mdxComponents })
}
