import Link from 'next/link'
import { Hero } from '@/components/home/Hero'
import { Arsenal } from '@/components/home/Arsenal'
import { Telemetry } from '@/components/home/Telemetry'
import { Marquee } from '@/components/home/Marquee'
import { Reveal } from '@/components/home/Reveal'
import { Cursor } from '@/components/home/Cursor'
import { Unsheathe } from '@/components/home/Unsheathe'
import { Container, SectionHead } from '@/components/ui/primitives'
import { WriteupCard, PostRow, SeriesCard } from '@/components/content/Cards'
import { posts, writeups, series, htb } from '@/lib/content'
import { experience, arsenal } from '@/lib/site'

export default function Home() {
  const featuredSeries = ['infra-kes7a', 'what-the-sigma'].map((s) => series.find((x) => x.slug === s)).filter((s) => s !== undefined)
  const latestPosts = posts.slice(0, 5)

  return (
    <main>
      <Cursor />
      <Hero
        stats={[
          { label: 'htb rank', value: htb.rank },
          { label: 'root owns', value: String(htb.systemOwns) },
          { label: 'global', value: `#${htb.ranking}` },
        ]}
      />

      <Marquee items={[...arsenal.offense.items, ...arsenal.defense.items]} />

      <Unsheathe />

      <section className="py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHead index="01" kicker="the craft" title="Pick an edge.">
              Offense teaches you what defense misses. Defense teaches you what offense leaves behind.
            </SectionHead>
          </Reveal>
          <Reveal delay={0.1}><Arsenal /></Reveal>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <Reveal>
            <Telemetry items={[
              { value: htb.systemOwns, label: 'system owns', note: 'HackTheBox root flags' },
              { value: htb.userOwns, label: 'user owns', note: 'HackTheBox user flags' },
              { value: writeups.length, label: 'writeups', note: 'machines, rooms, sherlocks' },
              { value: posts.length, label: 'field notes', note: `${series.length} series` },
              { value: 15, suffix: '+', label: 'ctf tasks', note: 'DFIR · RE · pwn authored' },
              { value: 200, suffix: '+', label: 'teams served', note: 'national CTFs, 0 downtime' },
            ]} />
          </Reveal>
        </Container>
      </section>

      <section className="py-28 md:py-36" data-stance="offense">
        <Container>
          <Reveal>
            <SectionHead index="02" kicker="writeups" title="Latest compromises." href="/writeups" cta="all writeups">
              Boxes, sherlocks and rooms, from first nmap to root, with the dead ends left in.
            </SectionHead>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {writeups.slice(0, 6).map((w, i) => (
              <Reveal key={w.slug} delay={(i % 3) * 0.08}><WriteupCard w={w} priority={i < 3} /></Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-28 md:py-36">
        <Container>
          <Reveal>
            <SectionHead index="03" kicker="series" title="Long-form operations." href="/blog" cta="all posts">
              Multi-part builds, documented end to end.
            </SectionHead>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredSeries.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.1}><SeriesCard s={s} className="min-h-[26rem]" /></Reveal>
            ))}
          </div>
          <Reveal className="mt-20">
            <div className="label mb-2">{'//'} recent field notes</div>
            <div className="border-b border-line">
              {latestPosts.map((p) => <PostRow key={p.slug} p={p} />)}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="py-28 md:py-36">
        <Container>
          <Reveal>
            <SectionHead index="04" kicker="engagements" title="Where I've operated." href="/whoami" cta="full dossier" />
          </Reveal>
          <div className="divide-y divide-line border-y border-line">
            {experience.map((e, i) => (
              <Reveal key={e.org} delay={i * 0.05}>
                <Link href="/whoami" data-stance={e.stance} className="cursor-target group grid grid-cols-1 gap-2 py-7 md:grid-cols-[12rem_1fr_auto] md:items-baseline md:gap-8">
                  <span className="font-mono text-xs text-dim">{e.period}</span>
                  <div>
                    <div className="text-xl text-paper transition group-hover:text-[var(--accent-hi)] md:text-2xl">{e.org}</div>
                    <div className="mt-1 text-sm text-mute">{e.role} — {e.headline}</div>
                  </div>
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[var(--accent)]">{e.stance === 'neutral' ? 'purple' : e.stance}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </main>
  )
}
