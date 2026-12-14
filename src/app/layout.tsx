import type { Metadata, Viewport } from 'next'
import { Aref_Ruqaa, Geist, Geist_Mono, Libre_Baskerville } from 'next/font/google'
import './globals.css'
import { site } from '@/lib/site'
import { themeScript } from '@/lib/theme'
import { posts, writeups, series } from '@/lib/content'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { CommandPalette, type SearchItem } from '@/components/layout/CommandPalette'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { Ambient } from '@/components/layout/Ambient'
import { Sky } from '@/components/ravens/Sky'
import { SwordProgress } from '@/components/brand/SwordProgress'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const ruqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-ruqaa' })
const baskerville = Libre_Baskerville({ subsets: ['latin'], weight: ['400', '700'], style: ['italic'], variable: '--font-baskerville' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: 'website', siteName: site.name, url: site.url },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#09090a' }, { media: '(prefers-color-scheme: light)', color: '#f3eee8' }],
}

const searchIndex: SearchItem[] = [
  ...writeups.map((w) => ({ type: 'writeup' as const, title: w.title, url: w.url, meta: [w.platform, w.kind, w.difficulty, w.os].filter(Boolean).join(' · '), keywords: w.tags.join(' ') })),
  ...posts.map((p) => ({ type: 'post' as const, title: p.title, url: p.url, meta: p.series ?? 'post', keywords: `${p.tags.join(' ')} ${p.summary}` })),
  ...series.map((s) => ({ type: 'series' as const, title: s.title, url: s.url, meta: 'series', keywords: s.summary })),
]

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${mono.variable} ${baskerville.variable} ${ruqaa.variable}`}>
      <head>
        {/* the chosen theme, applied before the first paint so the page never flashes the other one */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh overflow-x-hidden">
        <SmoothScroll />
        <Ambient />
        <Sky />
        <SwordProgress />
        <Nav />
        {children}
        <Footer />
        <CommandPalette items={searchIndex} />
      </body>
    </html>
  )
}
