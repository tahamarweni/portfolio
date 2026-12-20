import Link from 'next/link'
import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { Container } from '@/components/ui/primitives'
import { PageHeader } from '@/components/content/PageHeader'
import { allTags } from '@/lib/content'

export const metadata: Metadata = { title: 'Tags', ...seo('/tags') }

export default function TagsPage() {
  const tags = allTags()
  const max = tags[0]?.[1] ?? 1
  return (
    <main>
      <PageHeader index="//" kicker="tag index" title="Topics and tools.">Every tool, protocol and technique that shows up across writeups and posts.</PageHeader>
      <Container className="py-16">
        <div className="flex flex-wrap gap-2">
          {tags.map(([t, n]) => (
            <Link key={t} href={`/tags/${t}`} style={{ fontSize: `${0.75 + (n / max) * 0.6}rem` }}
              className="inline-flex min-h-11 items-center rounded-sm border border-line bg-ink-1 px-2.5 py-1 font-mono text-mute transition hover:border-mint hover:text-paper">
              #{t}<span className="ml-1.5 text-xs text-dim">{n}</span>
            </Link>
          ))}
        </div>
      </Container>
    </main>
  )
}
