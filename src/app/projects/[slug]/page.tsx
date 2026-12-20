import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { ArrowLeft } from 'lucide-react'
import { Container } from '@/components/ui/primitives'
import { Reveal } from '@/components/home/Reveal'
import { getProject, opId, Point, Stack, StanceTag, StatusTag } from '@/components/projects/parts'
import { ReadingDeck, type Reading } from '@/components/projects/ReadingDeck'
import { projects } from '@/lib/site'
import { projectWriting, formatDate, partNo, getSeries, type Post, type Writeup } from '@/lib/content'
import { cn } from '@/lib/cn'

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const p = getProject((await params).slug)
  return p ? { title: `${p.codename ?? p.name} — project`, description: p.summary, keywords: p.topics, ...seo(`/projects/${p.slug}`, { title: p.codename ?? p.name, description: p.summary }) } : {}
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const p = getProject((await params).slug)
  if (!p) notFound()
  const i = projects.indexOf(p)
  const prev = projects[i - 1], next = projects[i + 1]
  const { parts, related } = projectWriting(p)
  const series = p.series ? getSeries(p.series) : undefined
  const card = (x: Post | Writeup, label: string): Reading => ({
    url: x.url, title: x.title, summary: x.summary, label, date: formatDate(x.date), minutes: x.metadata.readingTime,
    cover: x.cover ? { src: x.cover.src, blurDataURL: x.cover.blurDataURL } : undefined,
  })
  const reading = [
    ...parts.map((x, j) => card(x, `Part ${partNo(x, j)}`)),
    ...related.map((x) => card(x, 'kind' in x ? 'Related writeup' : 'Related post')),
  ]
  const classified = p.status === 'classified'

  return (
    <main data-stance={p.stance}>
      <header className="relative isolate overflow-hidden border-b border-line pt-28 pb-12 md:pt-36 md:pb-16">
        {p.cover && (
          <div aria-hidden className="absolute inset-0 -z-10">
            {/* soft colour wash from the banner itself, so each project page picks up its own palette */}
            <Image src={p.cover} alt="" fill loading="eager" sizes="100vw" className="scale-125 object-cover opacity-30 blur-3xl saturate-150" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/60 to-ink" />
          </div>
        )}
        <Container className={cn(p.cover && 'grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center')}>
          <div className="min-w-0">
          <nav className="flex flex-wrap items-center gap-2 font-mono text-xs text-mute">
            <Link href="/" className="hover:text-paper">Home</Link><span className="text-dim">/</span>
            <Link href="/projects" className="hover:text-paper">projects</Link><span className="text-dim">/</span>
            <span className="text-paper">{p.slug}</span>
          </nav>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs">
            <span className="text-dim">{opId(p)}</span>
            <StatusTag p={p} /><StanceTag p={p} />
            {p.period && <span className="text-dim">{p.period}</span>}
          </div>
          {p.codename && <div className="mt-6 font-mono text-sm text-[var(--accent-hi)]">codename: {p.codename}</div>}
          <h1 className={cn('display max-w-4xl text-balance text-4xl leading-[1.05] text-paper md:text-6xl', p.codename ? 'mt-2' : 'mt-6')}>{p.name}</h1>
          {p.distinction && <div className="mt-5 font-mono text-xs text-amber">★ {p.distinction}</div>}
          <p className="mt-5 max-w-3xl text-pretty text-lg text-paper/75">{p.summary}</p>
          </div>
          {p.cover && (
            <figure className="brackets relative overflow-hidden rounded-md border border-line-2 bg-ink-1 shadow-[0_30px_80px_-30px_var(--shade)]">
              <div className="relative aspect-[16/10]">
                <Image src={p.cover} alt={`${p.name}: technical sheet`} fill priority sizes="(min-width: 1024px) 34rem, 100vw" className="object-cover" />
              </div>
            </figure>
          )}
        </Container>
      </header>

      <Container className="grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 space-y-16">
          {p.image && (
            <Reveal>
              <figure className="brackets relative overflow-hidden rounded-md border border-line-2 bg-ink">
                <div className="relative aspect-[16/10]">
                  <Image src={p.image} alt={`${p.name}: diagram`} fill priority sizes="(min-width: 1024px) 48rem, 100vw" className="object-contain p-6" />
                </div>
              </figure>
            </Reveal>
          )}

          {p.points.length > 0 && (
            <section id="findings" aria-labelledby="findings-title" className="scroll-mt-28">
              <h2 id="findings-title" className="label">{classified ? 'Findings' : 'How it works'}</h2>
              <ol className="mt-6 space-y-7">
                {p.points.map((x, j) => {
                  const n = String(j + 1).padStart(2, '0')
                  return (
                    <li key={x} id={`f-${n}`} className="target-flash flex gap-5 [overflow-wrap:anywhere]">
                      <span className="w-9 shrink-0 pt-1 font-mono text-xs text-[var(--accent-hi)]">{classified ? `F-${n}` : n}</span>
                      <div className="min-w-0">
                        <p className="max-w-3xl text-lg leading-relaxed text-paper/85"><Point text={x} /></p>
                        {!!p.findingTags?.[j]?.length && (
                          <ul aria-label={`${classified ? `F-${n}` : n} tags`} className="mt-2.5 flex flex-wrap gap-1.5">
                            {p.findingTags[j].map((t) => (
                              <li key={t} className="rounded-sm border border-[var(--accent)]/30 bg-[var(--accent)]/[0.06] px-1.5 py-0.5 font-mono text-[0.72rem] text-[var(--accent-hi)]">{t}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          {reading.length > 0 && (
            <section id="reading" aria-labelledby="reading-title" className="scroll-mt-28">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="label">Reading · {reading.length} {reading.length === 1 ? 'piece' : 'pieces'}</div>
                  <h2 id="reading-title" className="display mt-3 text-3xl text-paper md:text-4xl">{series ? series.title : 'Posts and writeups on the same ground.'}</h2>
                </div>
                {series && <Link href={series.url} className="font-mono text-xs text-[var(--accent-hi)] underline-offset-4 hover:underline">series page →</Link>}
              </div>
              <div className="mt-8"><ReadingDeck items={reading} /></div>
            </section>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <div>
            <div className="label mb-3">Stack</div>
            <Stack items={p.stack} />
          </div>
          {!!p.topics?.length && (
            <div>
              <div className="label mb-3">Topics</div>
              <ul aria-label="Topics" className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-[0.75rem] text-mute">
                {p.topics.map((t) => <li key={t}><span aria-hidden className="text-[var(--accent)]">#</span>{t}</li>)}
              </ul>
            </div>
          )}
          {(p.series || p.repo || p.links?.length) && (
            <div className="flex flex-col gap-2 font-mono text-xs">
              {p.repo && <a href={p.repo} target="_blank" rel="noreferrer" className="text-[var(--accent-hi)] underline-offset-4 hover:underline">source code ↗</a>}
              {p.series && <Link href={`/series/${p.series}`} className="text-[var(--accent-hi)] underline-offset-4 hover:underline">→ read the series</Link>}
              {p.links?.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-mute hover:text-paper">{l.label} ↗</a>)}
            </div>
          )}
          <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 font-mono text-xs text-mute hover:text-paper"><ArrowLeft className="size-3.5" />all projects</Link>
        </aside>
      </Container>

      <nav aria-label="More projects" className="border-t border-line">
        <Container className="grid md:grid-cols-2">
          {[prev, next].map((q, k) => q ? (
            <Link key={q.slug} href={`/projects/${q.slug}`} data-stance={q.stance}
              className={cn('cursor-target group block py-8 transition hover:bg-ink-1 md:px-6', k === 1 && 'border-t border-line md:border-t-0 md:border-l md:text-right')}>
              <span className="font-mono text-xs uppercase tracking-widest text-dim">{k === 0 ? '← previous' : 'next →'} · {opId(q)}</span>
              <span className="display mt-2 block text-2xl text-paper transition group-hover:text-[var(--accent-hi)]">{q.codename ?? q.name}</span>
            </Link>
          ) : <span key={k} />)}
        </Container>
      </nav>
    </main>
  )
}
