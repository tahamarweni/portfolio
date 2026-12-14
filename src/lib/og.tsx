import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { site } from './site'

/** Shared look for every link preview (LinkedIn, Slack, X): rendered at build time, so the site stays static. */
export const ogSize = { width: 1200, height: 630 }
export const ogType = 'image/png'

const ACCENT = { offense: '#ff4040', defense: '#55a185', neutral: '#d6cfc8' } as const
type Stance = keyof typeof ACCENT

// read once when the module loads (build time), as the Next docs do: reading inside the handler marks it dynamic
const [serif, sans] = await Promise.all(['LibreBaskerville-Italic.ttf', 'Geist-Regular.ttf'].map((f) => readFile(join(process.cwd(), 'assets/fonts', f))))

export async function ogImage({ kicker, title, sub, stance = 'neutral' }: { kicker: string; title: string; sub?: string; stance?: Stance }) {
  const accent = ACCENT[stance]
  // long titles step down so they always fit in three lines
  const size = title.length > 70 ? 54 : title.length > 40 ? 66 : 84
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: '#09090a', color: '#f7f2ee', fontFamily: 'Geist', position: 'relative' }}>
        {/* soft glows: the page's accent top-right, the other edge bottom-left */}
        <div style={{ position: 'absolute', top: -260, right: -200, width: 720, height: 720, borderRadius: 720, background: `radial-gradient(circle, ${accent}38 0%, transparent 65%)`, display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: -320, left: -260, width: 720, height: 720, borderRadius: 720, background: `radial-gradient(circle, ${stance === 'offense' ? '#55a185' : '#ff4040'}1f 0%, transparent 65%)`, display: 'flex' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, color: '#9c968f', letterSpacing: 2, textTransform: 'uppercase' }}>
          <div style={{ width: 10, height: 10, borderRadius: 10, background: accent, display: 'flex' }} />
          {kicker}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 1000 }}>
          <div style={{ fontFamily: 'Baskerville', fontStyle: 'italic', fontSize: size, lineHeight: 1.08, letterSpacing: -1 }}>{title}</div>
          {sub && <div style={{ fontSize: 30, lineHeight: 1.35, color: '#b8b1aa', maxWidth: 960 }}>{sub}</div>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* the wire from the footer: red from the left, mint from the right, meeting at a dot */}
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <div style={{ flex: 1, height: 2, background: 'linear-gradient(to right, #ff4040, #ff404010)', display: 'flex' }} />
            <div style={{ width: 14, height: 14, borderRadius: 14, border: '2px solid #f7f2ee', margin: '0 14px', display: 'flex' }} />
            <div style={{ flex: 1, height: 2, background: 'linear-gradient(to left, #55a185, #55a18510)', display: 'flex' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#9c968f' }}>
            <span style={{ color: '#f7f2ee' }}>{site.name}</span>
            <span>Cloud Security & DevSecOps · {site.url.replace('https://', '')}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Baskerville', data: serif, style: 'italic', weight: 400 },
        { name: 'Geist', data: sans, style: 'normal', weight: 400 },
      ],
    },
  )
}
