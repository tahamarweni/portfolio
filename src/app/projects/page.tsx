import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Container } from '@/components/ui/primitives'
import { PageHeader } from '@/components/content/PageHeader'
import { Reveal } from '@/components/home/Reveal'
import { projects } from '@/lib/site'
import { cn } from '@/lib/cn'
import { projectField } from '@/lib/wordfield'

export const metadata: Metadata = { title: 'Projects', description: 'Projects: cloud attack paths, red and purple team infrastructure, detection-as-code, AI security and malware analysis.' }

const status = { active: ['active', 'text-mint-hi', 'bg-mint-hi animate-pulse'], shipped: ['shipped', 'text-paper', 'bg-paper'], classified: ['classified', 'text-amber', 'bg-amber'] } as const

export default function ProjectsPage() {
  return (
    <main>
      <PageHeader index="03" kicker="selected work" title="Projects." aside={<Link href="#op-2" className="mt-4 inline-flex min-h-11 items-center text-sm text-[var(--accent-hi)] underline underline-offset-4">Skip the case study</Link>} field={projectField()}>
        An authorized SaaS pentest, followed by cloud infrastructure, detection pipelines and security labs.
      </PageHeader>
      <Container className="space-y-6 py-16">
        {projects.map((p, i) => {
          const [label, color, dot] = status[p.status]
          // a picture panel only when there is a picture, or something to redact
          const side = Boolean(p.image) || p.status === 'classified'
          return (
            <Reveal key={p.name}>
              <article id={`op-${i + 1}`} data-stance={p.stance} className={cn('scroll-mt-28 brackets group grid overflow-hidden rounded-md border border-line bg-ink-1 transition hover:border-line-2', side && 'lg:grid-cols-[1.2fr_1fr]')}>
                <div className="flex flex-col p-7 md:p-10">
                  <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                    <span className="text-dim">OP-{String(i + 1).padStart(3, '0')}</span>
                    <span className={cn('flex items-center gap-2 uppercase tracking-widest', color)}><span className={cn('size-1.5 rounded-full', dot)} />{label}</span>
                    <span className="uppercase tracking-widest text-[var(--accent-hi)]">{p.stance}</span>
                  </div>
                  {p.codename && <div className="mt-6 font-mono text-sm text-[var(--accent-hi)]">codename: {p.codename}</div>}
                  {(p.period || p.distinction) && (
                    <div className={cn('flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-dim', p.codename ? 'mt-1' : 'mt-6')}>
                      {p.period && <span>{p.period}</span>}
                      {p.distinction && <span className="text-amber">★ {p.distinction}</span>}
                    </div>
                  )}
                  <h2 className="display mt-2 text-3xl leading-tight text-paper md:text-4xl">{p.name}</h2>
                  <p className="mt-4 max-w-3xl text-mute">{p.summary}</p>
                  {p.points.length > 0 && (
                    <ul className="mt-5 space-y-5 leading-relaxed text-paper/90">
                      {p.points.map((x, j) => <li key={x} id={`op-${i + 1}-p${j + 1}`} className="target-flash flex gap-3 [overflow-wrap:anywhere]"><span className="mt-[0.55em] h-px w-3 shrink-0 bg-[var(--accent)]" />{x}</li>)}
                    </ul>
                  )}
                  <div className="mt-6 flex flex-wrap gap-1.5">{p.stack.map((s) => <span key={s} className="rounded-sm border border-line px-2 py-0.5 font-mono text-[0.75rem] text-mute">{s}</span>)}</div>
                  <div className="mt-auto flex flex-wrap gap-5 pt-8 font-mono text-xs">
                    {p.series && <Link href={`/series/${p.series}`} className="text-[var(--accent-hi)] hover:underline">→ read the series</Link>}
                    {p.links?.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-mute hover:text-paper">{l.label} ↗</a>)}
                  </div>
                </div>
                {side && <div className="relative min-h-64 border-t border-line bg-ink lg:border-t-0 lg:border-l">
                  {p.image ? (
                    <Image src={p.image} alt={p.name} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-contain p-6 opacity-80 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-100" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center font-mono text-xs text-dim">[ REDACTED ]</div>
                  )}
                </div>}
              </article>
            </Reveal>
          )
        })}
      </Container>
    </main>
  )
}
