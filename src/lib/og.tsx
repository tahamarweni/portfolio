import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { site, projects } from './site'
import { posts, writeups } from './content'

/**
 * Shared look for every link preview (LinkedIn, Slack, X, WhatsApp): rendered at build time, so the site stays static.
 * A page with a cover shows the cover itself, full bleed, with its title on a dark band; a page without one shows
 * its words beside a fan of three covers. Either way the preview is a picture, not a text card.
 */
export const ogSize = { width: 1200, height: 630 }
export const ogType = 'image/png'

const ACCENT = { offense: '#d4925e', defense: '#7f9fce', neutral: '#d6cfc8' } as const
type Stance = keyof typeof ACCENT
const TAGLINE = 'Platform security engineer & researcher'

// read once when the module loads (build time), as the Next docs do: reading inside the handler marks it dynamic
const [serif, sans] = await Promise.all(['LibreBaskerville-Italic.ttf', 'Geist-Regular.ttf'].map((f) => readFile(join(process.cwd(), 'assets/fonts', f))))

/** every cover a preview may show (posts, writeups, projects), as data URLs keyed by their public path */
const coverSrcs = [...new Set([
  ...posts.map((p) => p.cover?.src), ...writeups.map((w) => w.cover?.src), ...projects.map((p) => p.cover),
].filter((s): s is string => !!s && /\.(png|jpe?g)$/i.test(s)))]
const covers = new Map(await Promise.all(coverSrcs.map(async (src) => {
  const data = await readFile(join(process.cwd(), 'public', src)).catch(() => null)
  return [src, data ? `data:image/${src.toLowerCase().endsWith('.png') ? 'png' : 'jpeg'};base64,${data.toString('base64')}` : null] as const
})))

/** the first sentence if it is short enough, otherwise a clean cut at a word: previews are glanced at, not read */
function shorten(text: string | undefined, max = 140) {
  if (!text) return undefined
  const first = text.match(/^.+?[.!?](\s|$)/)?.[0].trim()
  if (first && first.length <= max) return first
  if (text.length <= max) return text
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:·—-]$/, '') + '…'
}

const fonts = [
  { name: 'Baskerville', data: serif, style: 'italic' as const, weight: 400 as const },
  { name: 'Geist', data: sans, style: 'normal' as const, weight: 400 as const },
]

function Kicker({ text, accent }: { text: string; accent: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, color: '#c9c2bb', letterSpacing: 2, textTransform: 'uppercase' }}>
      <div style={{ width: 10, height: 10, borderRadius: 10, background: accent, display: 'flex' }} />
      {text}
    </div>
  )
}

function Wire() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      <div style={{ flex: 1, height: 2, background: 'linear-gradient(to right, #d4925e, #d4925e10)', display: 'flex' }} />
      <div style={{ width: 12, height: 12, borderRadius: 12, border: '2px solid #f7f2ee', margin: '0 12px', display: 'flex' }} />
      <div style={{ flex: 1, height: 2, background: 'linear-gradient(to left, #7f9fce, #7f9fce10)', display: 'flex' }} />
    </div>
  )
}

function Footer() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#a8a19a' }}>
      <span style={{ color: '#f7f2ee' }}>{site.name}</span>
      <span>{site.url.replace(/^https:\/\/(www\.)?/, '')}</span>
    </div>
  )
}

export async function ogImage({ kicker, title, sub, stance = 'neutral', cover, fan }: {
  kicker: string; title: string; sub?: string; stance?: Stance
  /** public path of the page's own cover: shown full bleed */
  cover?: string
  /** public paths of covers to fan out beside the words, when the page has no cover of its own */
  fan?: string[]
}) {
  const accent = ACCENT[stance]
  const own = cover ? covers.get(cover) : null

  if (own) {
    const size = title.length > 60 ? 46 : title.length > 34 ? 56 : 68
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#09090a', color: '#f7f2ee', fontFamily: 'Geist' }}>
          {/* the cover, 16:9 cropped a little top and bottom */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={own} alt="" width={1200} height={675} style={{ position: 'absolute', top: -22, left: 0, width: 1200, height: 675, objectFit: 'cover' }} />
          {/* a dark band rising from the bottom, so the title reads on any palette */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, display: 'flex', background: 'linear-gradient(to bottom, rgba(9,9,10,0) 0%, rgba(9,9,10,0.86) 42%, rgba(9,9,10,0.97) 100%)' }} />
          <div style={{ position: 'absolute', left: 64, right: 64, bottom: 44, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Kicker text={kicker} accent={accent} />
            <div style={{ fontFamily: 'Baskerville', fontStyle: 'italic', fontSize: size, lineHeight: 1.08, letterSpacing: -1, maxWidth: 1060 }}>{title}</div>
            <div style={{ display: 'flex', marginTop: 6 }}><Wire /></div>
            <Footer />
          </div>
        </div>
      ),
      { ...ogSize, fonts },
    )
  }

  const cards = (fan ?? []).map((s) => covers.get(s)).filter((s): s is string => !!s).slice(0, 3)
  const short = shorten(sub)
  const size = title.length > 40 ? 52 : title.length > 22 ? 62 : 76
  // the fan sits off the right edge: back card highest and turned most, front card lowest and nearly square on
  const place = [
    { top: 70, left: 640, rotate: -7 },
    { top: 190, left: 700, rotate: -2 },
    { top: 320, left: 760, rotate: 4 },
  ]
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#09090a', color: '#f7f2ee', fontFamily: 'Geist' }}>
        <div style={{ position: 'absolute', top: -260, right: -200, width: 760, height: 760, borderRadius: 760, background: `radial-gradient(circle, ${accent}33 0%, transparent 65%)`, display: 'flex' }} />
        {cards.map((src, i) => (
          <div key={i} style={{ position: 'absolute', top: place[i].top, left: place[i].left, width: 520, height: 292, display: 'flex', transform: `rotate(${place[i].rotate}deg)`, borderRadius: 6, border: '2px solid rgba(247,242,238,0.18)', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', overflow: 'hidden' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={520} height={292} style={{ width: 520, height: 292, objectFit: 'cover' }} />
          </div>
        ))}
        {/* the words keep a dark ground of their own over the fan's left edge */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 760, display: 'flex', background: 'linear-gradient(to right, #09090a 0%, #09090a 72%, rgba(9,9,10,0) 100%)' }} />
        <div style={{ position: 'absolute', top: 60, bottom: 52, left: 64, width: 600, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <Kicker text={kicker} accent={accent} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontFamily: 'Baskerville', fontStyle: 'italic', fontSize: size, lineHeight: 1.08, letterSpacing: -1 }}>{title}</div>
            {short && <div style={{ fontSize: 26, lineHeight: 1.4, color: '#b8b1aa' }}>{short}</div>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 22, color: '#a8a19a' }}>
            <span style={{ color: '#f7f2ee' }}>{site.name} · {TAGLINE}</span>
            <span>{site.url.replace(/^https:\/\/(www\.)?/, '')}</span>
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts },
  )
}

/** covers for a page that has none: the front pages of the three newest series, then project sheets */
export function fanFor(kind: 'home' | 'blog' | 'projects' | 'writeups' | 'whoami') {
  const seriesFronts = posts.filter((p) => p.series && p.seriesOrder === 0 && p.cover).map((p) => p.cover!.src)
  const sheets = projects.map((p) => p.cover).filter((s): s is string => !!s)
  const writeupCovers = writeups.map((w) => w.cover?.src).filter((s): s is string => !!s)
  const pick = {
    home: [sheets[0], seriesFronts[0], seriesFronts[1]],
    blog: seriesFronts.slice(0, 3),
    projects: sheets.slice(0, 3),
    writeups: writeupCovers.slice(0, 3),
    whoami: [sheets[0], sheets[2], seriesFronts[0]],
  }[kind]
  return pick.filter(Boolean)
}
