import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { ArticleHero } from '@/components/content/ArticleHero'
import { Reveal } from '@/components/home/Reveal'
import { SeriesCredits } from '@/components/content/SeriesCredits'
import { series, getSeries, seriesParts, formatDate, partNo } from '@/lib/content'

export function generateStaticParams() {
  return series.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<'/series/[slug]'>): Promise<Metadata> {
  const s = getSeries((await params).slug)
  return s ? { title: `${s.title} — series`, description: s.summary, ...seo(s.url, { title: s.title, description: s.summary }) } : {}
}

export default async function SeriesPage({ params }: PageProps<'/series/[slug]'>) {
  const s = getSeries((await params).slug)
  if (!s) notFound()
  const parts = seriesParts(s.slug)
  const minutes = parts.reduce((n, p) => n + p.metadata.readingTime, 0)
  return (
    <main data-stance={s.stance}>
      <ArticleHero cover={parts.find((p) => p.cover)?.cover} title={s.title} summary={s.summary}
        crumbs={[{ label: 'blog', href: '/blog' }, { label: 'series', href: `/blog#series/${s.slug}` }, { label: s.slug, href: s.url }]}>
        <div className="mt-8 flex gap-6 font-mono text-xs uppercase tracking-widest text-dim">
          <span className="text-[var(--accent-hi)]">{s.stance}</span><span>{parts.length} {parts.length === 1 ? 'part' : 'parts'}</span><span>{minutes} min total</span>
        </div>
      </ArticleHero>
      <div className="mx-auto max-w-4xl px-5 py-16 md:px-6">
        <div className="-mt-6 mb-12"><SeriesCredits series={s} /></div>
        {parts.length === 0 && <p className="font-mono text-sm text-mute">The parts of this series are being written.</p>}
        <ol className="relative border-l border-line">
          {parts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.04}>
              <li className="relative pb-10 pl-10">
                <span className="absolute -left-[13px] top-0 grid size-[25px] place-items-center rounded-sm border border-line-2 bg-ink font-mono text-[0.75rem] text-[var(--accent)]">
                  {partNo(p, i)}
                </span>
                <Link href={p.url} className="cursor-target group block rounded-md border border-transparent p-4 -m-4 transition hover:border-line hover:bg-ink-1">
                  <div className="font-mono text-[0.75rem] text-dim">{formatDate(p.date)} · {p.metadata.readingTime} min</div>
                  <h2 className="mt-1.5 text-2xl font-medium text-paper transition group-hover:text-[var(--accent-hi)]">{p.title}</h2>
                  {p.summary && <p className="mt-2 text-mute">{p.summary}</p>}
                </Link>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </main>
  )
}
