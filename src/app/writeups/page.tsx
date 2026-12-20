import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { Container } from '@/components/ui/primitives'
import { WriteupCard } from '@/components/content/Cards'
import { WriteupExplorer } from '@/components/content/WriteupExplorer'
import { PageHeader } from '@/components/content/PageHeader'
import { writeups, label } from '@/lib/content'
import { writeupField } from '@/lib/wordfield'

export const metadata: Metadata = { title: 'Writeups', description: 'HackTheBox machines and sherlocks, TryHackMe rooms and CVE research.', ...seo('/writeups') }

export default function WriteupsPage() {
  const items = writeups.map((w) => ({
    slug: w.slug, platform: w.platform, kind: w.kind, difficulty: w.difficulty, os: w.os,
    text: [w.title, w.summary, label.platform[w.platform], w.kind, w.cve, ...w.tags].join(' ').toLowerCase(),
  }))
  const cards = Object.fromEntries(writeups.map((w, i) => [w.slug, <WriteupCard key={w.slug} w={w} priority={i < 3} />]))
  return (
    <main data-stance="offense">
      <PageHeader index="01" kicker="writeups" title="Lab writeups." field={writeupField()}>
        Hack The Box investigations and TryHackMe rooms. Filter by platform, target or difficulty, or search for a technique.
      </PageHeader>
      <Container className="py-10"><WriteupExplorer items={items} cards={cards} /></Container>
    </main>
  )
}
