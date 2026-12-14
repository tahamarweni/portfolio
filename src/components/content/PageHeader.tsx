import type { ReactNode } from 'react'
import { BackgroundFx } from './BackgroundFx'
import { ContentGraph, type GraphLink, type GraphNode } from './ContentGraph'

export function PageHeader({ index, kicker, title, children, background, graph, aside }: {
  index: string; kicker: string; title: ReactNode; children?: ReactNode
  background?: 'scan' | 'grid' | 'glyphs'
  /** live map of the page's content, shown beside the title */
  graph?: { nodes: GraphNode[]; links: GraphLink[]; hint?: string }
  aside?: ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden pt-32 pb-12 md:pt-36 md:pb-16">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-paper/15 to-transparent" />
      {background && <BackgroundFx kind={background} />}
      <div className={`mx-auto grid max-w-6xl gap-8 px-5 md:px-6 ${graph ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center' : ''}`}>
        <div>
          <div className="label flex items-center gap-3"><span className="text-[var(--accent)]">{index}</span><span className="h-px w-8 bg-line-2" />{kicker}</div>
          <h1 className="display mt-6 text-5xl leading-[1] text-paper md:text-7xl">{title}</h1>
          {children && <p className="mt-6 max-w-xl text-pretty text-lg text-mute">{children}</p>}
          {aside}
        </div>
        {graph && (
          <div className="relative">
            <ContentGraph nodes={graph.nodes} links={graph.links}
              className="h-[19rem] w-full md:h-[25rem] [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_100%)]" />
            <div className="pointer-events-none absolute bottom-3 left-4 hidden font-mono md:block text-[0.62rem] uppercase tracking-[0.2em] text-dim">
              {graph.hint ?? 'live map · hover, drag, click'}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
