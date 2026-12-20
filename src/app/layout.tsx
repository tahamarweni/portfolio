import type { Metadata, Viewport } from 'next'
import { ld } from '@/lib/seo'
import { Aref_Ruqaa, Geist, Geist_Mono, Libre_Baskerville } from 'next/font/google'
import './globals.css'
import { site } from '@/lib/site'
import { posts, writeups, series } from '@/lib/content'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { CommandPalette, type SearchItem } from '@/components/layout/CommandPalette'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { Ambient } from '@/components/layout/Ambient'
import { focusScript } from '@/lib/focus'
import { themeScript } from '@/lib/theme'
import { TargetFlash } from '@/components/layout/TargetFlash'
import { Observability } from '@/components/layout/Observability'
import { Sky } from '@/components/ravens/Sky'
import { SwordProgress } from '@/components/brand/SwordProgress'
import { Analytics } from '@vercel/analytics/next'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const ruqaa = Aref_Ruqaa({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-ruqaa' })
const baskerville = Libre_Baskerville({ subsets: ['latin'], weight: ['400', '700'], style: ['italic'], variable: '--font-baskerville' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: 'website', siteName: site.name, locale: 'en_US' },
  creator: site.name,
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export const viewport: Viewport = {
  themeColor: '#e5dfd4',
}

const searchIndex: SearchItem[] = [
  ...writeups.map((w) => ({ type: 'writeup' as const, title: w.title, url: w.url, meta: [w.platform, w.kind, w.difficulty, w.os].filter(Boolean).join(' · '), keywords: w.tags.join(' ') })),
  ...posts.map((p) => ({ type: 'post' as const, title: p.title, url: p.url, meta: p.series ?? 'post', keywords: `${p.tags.join(' ')} ${p.summary}` })),
  ...series.map((s) => ({ type: 'series' as const, title: s.title, url: s.url, meta: 'series', keywords: s.summary })),
]

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`light ${geist.variable} ${mono.variable} ${baskerville.variable} ${ruqaa.variable}`}>
      <head>
        {/* focus mode, applied before the first paint so the ravens never flash in */}
        <script dangerouslySetInnerHTML={{ __html: focusScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        {/* first stop for keyboard users: hidden until focused, then it jumps past the nav */}
        <a href="#content" className="sr-only rounded-md bg-paper px-4 py-2.5 font-mono text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld({ '@graph': [
          {
            '@type': 'Person', '@id': `${site.url}/#person`, name: site.name, url: site.url, image: `${site.url}/img/taha.webp`,
            jobTitle: site.jobTitle, description: site.description, sameAs: Object.values(site.socials), knowsAbout: site.roles,
            address: { '@type': 'PostalAddress', addressLocality: 'Ben Arous', addressCountry: 'TN' },
            alumniOf: { '@type': 'CollegeOrUniversity', name: 'École Nationale d’Ingénieurs de Tunis (ENIT)' },
            worksFor: { '@type': 'Organization', name: 'Auvelisse' },
          },
          { '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: site.name, description: site.description, publisher: { '@id': `${site.url}/#person` }, inLanguage: 'en' },
        ] }) }} />
        <SmoothScroll />
        <Ambient />
        <TargetFlash />
        <Observability />
        <Sky />
        <SwordProgress />
        <Nav />
        <div id="content" tabIndex={-1} className="outline-none">{children}</div>
        <Footer />
        <CommandPalette items={searchIndex} />
        <Analytics />
      </body>
    </html>
  )
}
