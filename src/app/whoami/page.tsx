import type { Metadata } from 'next'
import { Container } from '@/components/ui/primitives'
import { HtbCard } from '@/components/content/HtbCard'
import { Reveal } from '@/components/home/Reveal'
import { Portrait } from '@/components/whoami/Portrait'
import { PageMap, type MapItem } from '@/components/whoami/PageMap'
import { BladeTimeline, type PathEntry } from '@/components/whoami/BladeTimeline'
import { Zulfiqar } from '@/components/brand/Zulfiqar'
import { RavenMark } from '@/components/brand/RavenMark'
import { htb } from '@/lib/content'
import { site, experience, education } from '@/lib/site'

export const metadata: Metadata = { title: 'whoami', description: `${site.name}: the path so far, from both edges of the blade.` }

// chronological, oldest first: the hilt is the start, the forked tip is now
const path: PathEntry[] = [
  { period: education[2].period, title: 'Baccalauréat', subtitle: education[2].school, stance: 'neutral', kind: 'education', points: [education[2].degree] },
  {
    period: education[1].period, title: 'CPGE — PTSI', subtitle: 'Preparatory classes, maths · physics · engineering sciences', stance: 'neutral', kind: 'education',
    headline: education[1].degree,
    points: ['Two years of intensive scientific training. Analytical thinking, problem solving, and working under a lot of pressure.'],
  },
  {
    period: education[0].period, title: 'ENIT', subtitle: education[0].degree, stance: 'neutral', kind: 'education',
    points: ['Signal processing, telecommunications and physics: how information is transmitted, processed and received.'],
    stack: ['Networking', 'Linux', 'C / C++', 'C# / .NET', 'Next.js'],
  },
  ...[...experience].reverse().map((e): PathEntry => ({
    period: e.period, title: e.org, subtitle: e.role, stance: e.stance, kind: 'work',
    headline: e.headline, points: e.points, stack: e.stack, image: e.image, links: e.links,
  })),
]

const offClock = [
  {
    word: 'غراب', title: 'Ghrab', stance: 'neutral',
    text: 'Ravens solve puzzles, remember faces, and watch long before they act. In the Qur’an (5:31) it is a raven that teaches. My vulnerability-ops assistant carries its name.',
  },
  {
    word: 'ذو الفقار', title: 'Dhu al-Fiqar', stance: 'offense',
    text: 'Two points, one blade. Offense and defense are the two edges of the same craft, and I train both on purpose.',
  },
  {
    word: 'كتب', title: 'Philosophy & books', stance: 'defense',
    text: 'Pen-and-paper notes first, then this site. Most of what I write here started as a question in a notebook.',
  },
  {
    word: 'عشب', title: 'Touch grass', stance: 'neutral',
    text: 'What really matters: touching grass, making a change, and building a solid career. In that order, most days.',
  },
] as const

const entryId = (title: string) => `path-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

const pageMap: MapItem[] = [
  { id: 'intro', label: 'whoami' },
  { id: 'creed', label: 'creed' },
  { id: 'path', label: 'path' },
  ...[...path].reverse().filter((e) => e.kind === 'work').map((e) => ({ id: entryId(e.title), label: e.title, sub: true })),
  { id: 'off-the-clock', label: 'off the clock' },
  { id: 'board', label: 'on the board' },
]

export default function WhoamiPage() {
  return (
    <main>
      {/* ---------- the raven ---------- */}
      <PageMap items={pageMap} />
      <header id="intro" className="relative isolate scroll-mt-28 overflow-hidden pt-28 md:pt-32">
        <Container className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10">
            <div className="label flex items-center gap-3"><RavenMark className="size-5" /> whoami</div>
            <h1 className="display mt-6 text-6xl leading-[0.95] text-paper md:text-8xl">Taha<br />Marouani</h1>
            <p className="arabic mt-3 text-4xl text-paper/60 md:text-5xl">طه المرواني</p>
            <p className="mt-8 max-w-xl text-xl leading-relaxed text-paper/85">
              A raven watches first. I&apos;m a telecommunications engineering student at ENIT who learned security the same way:
              observe, understand, then act.
            </p>
            <p className="mt-4 max-w-xl text-mute">
              I build OPSEC-aware red team infrastructure, write detections that have to prove they fire, author CTF challenges,
              and test networks for a living. Cybersecurity, philosophy and books, in roughly equal measure.
            </p>
            <nav className="mt-10 flex flex-wrap gap-x-7 gap-y-3 font-mono text-sm">
              <a href={site.cv} className="cursor-target group text-paper">
                <span className="border-b border-mint pb-0.5 transition group-hover:border-paper">curriculum vitae</span> <span className="text-mint">↓</span>
              </a>
              {Object.entries(site.socials).map(([k, v]) => (
                <a key={k} href={v} target="_blank" rel="noreferrer" className="cursor-target text-mute transition hover:text-paper">{k} ↗</a>
              ))}
            </nav>
          </div>
          <Portrait />
        </Container>
      </header>

      {/* ---------- creed ---------- */}
      <section id="creed" className="relative scroll-mt-20 py-28 md:py-40">
        <Container className="text-center">
          <Reveal>
            <p className="arabic text-[clamp(3rem,10vw,8rem)] leading-[1.4] text-paper">قيمة كل امرئ ما يحسنه</p>
            <p className="display mt-4 text-2xl text-paper/80 md:text-3xl">The worth of every person is in what they do well.</p>
            <p className="mt-4 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-dim">Ali ibn Abi Talib · Nahj al-Balagha</p>
          </Reveal>
          <Reveal delay={0.15} className="mx-auto mt-16 max-w-3xl">
            <Zulfiqar className="w-full" />
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-14 max-w-xl text-mute">So I try to do a few things well, and to show the work: every writeup, series and project on this site is part of that.</p>
          </Reveal>
        </Container>
      </section>

      {/* ---------- the path ---------- */}
      <section id="path" className="relative scroll-mt-24 py-16">
        <Container>
          <Reveal className="mb-6 text-center">
            <div className="label">the path</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-7xl">Forged, then split.</h2>
            <p className="mx-auto mt-4 max-w-lg text-mute">From the hilt to the tip: years of science, then the two edges.</p>
          </Reveal>
          <BladeTimeline entries={path} />
        </Container>
      </section>

      {/* ---------- off the clock ---------- */}
      <section id="off-the-clock" className="scroll-mt-20 py-28">
        <Container>
          <Reveal className="mb-12">
            <div className="label">off the clock</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-6xl">What I&apos;m made of.</h2>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            {offClock.map((c, i) => (
              <Reveal key={c.title} delay={(i % 2) * 0.08}>
                <article data-stance={c.stance} className="group relative h-full overflow-hidden rounded-md border border-line bg-ink-1/70 p-8 backdrop-blur transition hover:border-[var(--accent)]/50">
                  <span aria-hidden className="arabic pointer-events-none absolute -left-2 -top-6 text-[7rem] leading-none text-paper/[0.05] transition duration-700 group-hover:text-[var(--accent)]/15">{c.word}</span>
                  <div className="relative">
                    <h3 className="display text-3xl text-paper">{c.title}</h3>
                    <p className="mt-3 leading-relaxed text-mute">{c.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- on the board ---------- */}
      <section id="board" className="scroll-mt-24 py-16">
        <Container className="grid items-center gap-12 md:grid-cols-[1fr_auto]">
          <Reveal>
            <div className="label">on the board</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-6xl">Ranked, not resting.</h2>
            <p className="mt-5 max-w-lg text-mute">
              Playing HackTheBox labs and sherlocks methodically since summer 2025. CTFs with{' '}
              <a href={site.socials.ctftime} target="_blank" rel="noreferrer" className="text-mint-hi hover:underline">Curiosity</a>,
              focusing on DFIR, reverse engineering and some binary exploitation.
            </p>
          </Reveal>
          <Reveal delay={0.1}><HtbCard htb={htb} href={site.socials.hackthebox} /></Reveal>
        </Container>
      </section>
    </main>
  )
}
