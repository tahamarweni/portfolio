import type { Metadata } from 'next'
import { Container } from '@/components/ui/primitives'
import { HtbCard } from '@/components/content/HtbCard'
import { Reveal } from '@/components/home/Reveal'
import { Portrait } from '@/components/whoami/Portrait'
import { PageMap, type MapItem } from '@/components/whoami/PageMap'
import { BladeTimeline, type PathEntry } from '@/components/whoami/BladeTimeline'
import { RavenMark } from '@/components/brand/RavenMark'
import { htb } from '@/lib/content'
import { site, experience, education, skills, certifications, rankings, findings, languages, oneLiner, experienceYears, slug } from '@/lib/site'

export const metadata: Metadata = { title: 'Profile', description: `${site.name}: DevSecOps experience, education, skills and security findings.` }

// two blades: training first, oldest to newest; then the work, most recent first (the order of the CV)
const schooling: PathEntry[] = [...education].reverse().map((e) => ({ period: e.period, title: e.short, subtitle: e.degree, stance: 'neutral', kind: 'education', points: e.points }))
const work: PathEntry[] = experience.map((e) => ({
  period: e.period, title: e.org, subtitle: e.role, stance: e.stance, kind: 'work',
  headline: e.headline, points: e.points, stack: e.stack, image: e.image, links: e.links,
}))

const offClock = [
  {
    word: 'غراب', title: 'Ghrab', stance: 'neutral',
    text: 'Ravens solve puzzles, remember faces, and watch long before they act. In the Qur’an (5:31) it is a raven that teaches.',
  },
  {
    word: 'ذو الفقار', title: 'Dhu al-Fiqar', stance: 'offense',
    text: 'Two points, one blade. Offense and defense are the two edges of the same craft, and I train both on purpose.',
  },
  {
    word: 'كتب', title: 'Write it down', stance: 'defense',
    text: 'Technical write-ups on this blog, and challenges for national and international CTFs. Teaching Securinets members forces clarity, and so does writing.',
  },
  {
    word: 'عشب', title: 'Touch grass', stance: 'neutral',
    text: 'What really matters: touching grass, making a change, and building a solid career. In that order, most days.',
  },
] as const

const entryId = (title: string) => `path-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

const pageMap: MapItem[] = [
  { id: 'intro', label: 'Profile' },
  { id: 'creed', label: 'creed' },
  { id: 'education', label: 'education' },
  { id: 'experience', label: 'experience' },
  ...work.map((e) => ({ id: entryId(e.title), label: e.title, sub: true })),
  { id: 'toolkit', label: 'skills' },
  { id: 'board', label: 'on the record' },
  { id: 'off-the-clock', label: 'off the clock' },
  { id: 'channel', label: 'contact' },
]

export default function WhoamiPage() {
  return (
    <main>
      {/* ---------- the raven ---------- */}
      <PageMap items={pageMap} />
      <header id="intro" className="relative isolate scroll-mt-28 overflow-hidden pt-28 md:pt-32">
        <Container className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10">
            <div className="label flex items-center gap-3"><RavenMark className="size-5" /> profile</div>
            <h1 className="display mt-6 text-6xl leading-[0.95] text-paper md:text-8xl">Taha<br />Marouani</h1>
            <p className="arabic mt-3 text-4xl text-paper/60 md:text-5xl">طه المرواني</p>
            <p className="mt-8 max-w-xl text-xl leading-relaxed text-paper/85">
              A raven watches first. I&apos;m a final-year telecommunications engineering student at ENIT, and a DevSecOps &amp; platform
              engineer: three years securing infrastructure on Azure, AWS and GCP.
            </p>
            <p className="mt-4 max-w-xl text-mute">
              Kubernetes, GitOps, Terraform, cloud IAM and threat hunting on Microsoft Sentinel, with an offensive background behind it:
              pentests, red and purple team work, CTF authoring. {oneLiner}
            </p>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-dim">{site.location} · {site.relocation}</p>
            <nav className="mt-10 flex flex-wrap gap-x-7 gap-y-3 font-mono text-sm">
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
            <p className="display mx-auto max-w-5xl text-balance text-[clamp(2.6rem,6.5vw,5.75rem)] leading-[1.05] text-paper">The worth of every person is in what they do well.</p>
            <p className="arabic mt-8 text-3xl leading-[1.5] text-paper/60 md:text-4xl" lang="ar" dir="rtl">قيمة كل امرئ ما يحسنه</p>
            <p className="mt-3 font-mono text-[0.75rem] uppercase tracking-[0.3em] text-dim">Ali ibn Abi Talib · Nahj al-Balagha</p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-14 max-w-xl text-mute">So I try to do a few things well, and to show the work: every writeup, series and project on this site is part of that.</p>
          </Reveal>
        </Container>
      </section>

      {/* ---------- the path ---------- */}
      <section id="path" className="relative scroll-mt-24 py-16">
        <Container>
          <Reveal className="mb-6 text-center">
            <div className="label">the path</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-7xl">Education and experience.</h2>
            <p className="mx-auto mt-4 max-w-lg text-mute">The years of science first, then the work on both edges.</p>
          </Reveal>
          <div id="education" className="scroll-mt-24 pt-10">
            <Reveal className="text-center">
              <div className="label">01 · education</div>
              <h3 className="display mt-3 text-4xl text-paper md:text-5xl">Engineering studies.</h3>
            </Reveal>
            <BladeTimeline entries={schooling} />
          </div>
          <div id="experience" className="scroll-mt-24 pt-10">
            <Reveal className="text-center">
              <div className="label">02 · professional experience</div>
              <h3 className="display mt-3 text-4xl text-paper md:text-5xl">Security roles.</h3>
              <div className="mt-6 inline-flex items-baseline gap-3 rounded-full border border-line-2 bg-ink-1/70 px-5 py-2 backdrop-blur">
                <span className="font-mono text-3xl text-paper">{experienceYears}</span>
                <span className="font-mono text-[0.75rem] uppercase tracking-[0.22em] text-mute">years of hands-on security work</span>
              </div>
              <p className="mx-auto mt-4 max-w-md text-sm text-dim">Most recent first. Several roles run in parallel.</p>
            </Reveal>
            <BladeTimeline entries={work} />
          </div>
        </Container>
      </section>

      {/* ---------- toolkit ---------- */}
      <section id="toolkit" className="scroll-mt-24 py-28">
        <Container>
          <Reveal className="mb-12">
            <div className="label">toolkit</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-6xl">Skills in practice.</h2>
            <p className="mt-5 max-w-lg text-mute">Every row points at the work it was used in, on this page or under projects.</p>
          </Reveal>
          <div className="divide-y divide-line border-y border-line">
            {skills.map((k) => (
              <Reveal key={k.area}>
                <div id={`skill-${slug(k.area)}`} className="target-flash grid gap-3 py-6 md:grid-cols-[13rem_1fr] md:gap-8">
                  <div>
                    <h3 className="text-lg text-paper">{k.area}</h3>
                    <p className="mt-1 font-mono text-[0.75rem] leading-relaxed text-dim">{k.where}</p>
                  </div>
                  <div className="flex flex-wrap content-start gap-1.5">
                    {k.items.map((x) => <span key={x} className="rounded-sm border border-line px-2 py-0.5 font-mono text-[0.75rem] text-mute">{x}</span>)}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- on the record ---------- */}
      <section id="board" className="scroll-mt-24 py-16">
        <Container>
          <div className="grid items-center gap-12 md:grid-cols-[1fr_auto]">
            <Reveal>
              <div className="label">on the record</div>
              <h2 className="display mt-4 text-5xl text-paper md:text-6xl">Findings and credentials.</h2>
              <p className="mt-5 max-w-lg text-mute">
                1st in Tunisia and 38th of 11,342 worldwide at the Hack The Box Sherlock Holmes 2025 DFIR event. 34th in MENA at the Kaspersky Corporate CTF — and Kaspersky-certified in reverse engineering. CTF player and author.
              </p>
            </Reveal>
            <Reveal delay={0.1}><HtbCard htb={htb} href={site.socials.hackthebox} /></Reveal>
          </div>
          <div className="mt-16 grid gap-10 lg:grid-cols-3">
            <Reveal>
              <div className="label mb-4">{'//'} rankings</div>
              <ul className="divide-y divide-line border-y border-line">
                {rankings.map((r) => (
                  <li key={r.event} className="py-4">
                    <div className="flex items-baseline justify-between gap-4"><span className="text-paper">{r.result}</span><span className="font-mono text-[0.75rem] uppercase tracking-[0.2em] text-dim">{r.category}</span></div>
                    <div className="mt-1 text-sm text-mute">{r.event} · {r.detail}</div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="label mb-4">{'//'} certifications</div>
              <ul className="divide-y divide-line border-y border-line">
                {certifications.map((c) => (
                  <li key={c.name} className="py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-paper">{c.name}</span>
                      <span className={c.status === 'earned' ? 'shrink-0 font-mono text-[0.75rem] uppercase tracking-[0.2em] text-mint-hi' : 'shrink-0 font-mono text-[0.75rem] uppercase tracking-[0.2em] text-amber'}>{c.status}</span>
                    </div>
                    <div className="mt-1 text-sm text-mute">{c.issuer} · {c.scope}</div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="label mb-4">{'//'} field findings</div>
              <ul className="divide-y divide-line border-y border-line">
                {findings.map((f) => (
                  <li key={f.result} className="py-4">
                    <a href={f.href} className="cursor-target group block">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-paper transition group-hover:text-signal-hi">{f.result}</span>
                        <span className="shrink-0 font-mono text-[0.75rem] uppercase tracking-[0.2em] text-signal">{f.tag}</span>
                      </div>
                      <div className="mt-1 text-sm text-mute">{f.context}</div>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- off the clock ---------- */}
      <section id="off-the-clock" className="scroll-mt-20 py-28">
        <Container>
          <Reveal className="mb-12">
            <div className="label">off the clock</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-6xl">Outside work.</h2>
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


      {/* ---------- channel ---------- */}
      <section id="channel" className="scroll-mt-24 py-16">
        <Container className="grid gap-12 md:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <div className="label">contact</div>
            <h2 className="display mt-4 text-5xl text-paper md:text-6xl">Get in touch.</h2>
            <a href={site.socials.linkedin} target="_blank" rel="noreferrer" className="cursor-target mt-8 inline-block border-b border-[var(--accent)] pb-1 font-mono text-paper transition hover:text-mint-hi">message me on linkedin ↗</a>
            <p className="mt-5 text-mute">{site.location}, {site.relocation}.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="label mb-4">{'//'} languages</div>
            <ul className="divide-y divide-line border-y border-line">
              {languages.map((l) => (
                <li key={l.name} className="flex items-baseline justify-between py-3"><span className="text-paper">{l.name}</span><span className="font-mono text-xs text-dim">{l.level}</span></li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>
    </main>
  )
}
