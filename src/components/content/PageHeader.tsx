import type { ReactNode } from 'react'
import { BackgroundFx } from './BackgroundFx'
import { WordField } from './WordField'
import type { Field } from '@/lib/wordfield'

export function PageHeader({ index, kicker, title, children, background, field, aside }: {
  index: string; kicker: string; title: ReactNode; children?: ReactNode
  background?: 'scan' | 'grid' | 'glyphs'
  /** the page's word in dots, one slice per item, beside the title */
  field?: Field
  aside?: ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden pt-28 pb-8 md:pt-36 md:pb-16">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-paper/15 to-transparent" />
      {background && <BackgroundFx kind={background} />}
      <div className={`mx-auto grid max-w-6xl gap-8 px-5 md:px-6 ${field ? 'lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14' : ''}`}>
        <div>
          <div className="label flex items-center gap-3"><span className="text-[var(--accent)]">{index}</span><span className="h-px w-8 bg-line-2" />{kicker}</div>
          <h1 className="display mt-6 text-5xl leading-[1] text-paper md:text-7xl">{title}</h1>
          {children && <p className="mt-6 max-w-xl text-pretty text-lg text-mute">{children}</p>}
          {aside}
        </div>
        {field && <div className="hidden md:block"><WordField field={field} /></div>}
      </div>
    </header>
  )
}
