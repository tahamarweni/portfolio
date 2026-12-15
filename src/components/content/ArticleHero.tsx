import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

type Cover = { src: string; blurDataURL?: string; width?: number; height?: number }

/** Title block for posts, writeups and series. The cover is shown as-is, framed, never dimmed. */
export function ArticleHero({ cover, crumbs, title, summary, children }: {
  cover?: Cover
  crumbs: { label: string; href: string }[]
  title: string
  summary?: string
  children?: ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line pt-28 pb-12 md:pt-36 md:pb-16">
      {cover && (
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* soft colour wash from the cover itself, so each page picks up its own palette */}
          <Image src={cover.src} alt="" fill loading="eager" sizes="100vw" className="scale-125 object-cover opacity-30 blur-3xl saturate-150" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/60 to-ink" />
        </div>
      )}
      <div className={`mx-auto grid max-w-6xl gap-10 px-5 md:px-6 ${cover ? 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center' : ''}`}>
        <div className="min-w-0">
          <nav className="flex flex-wrap items-center gap-2 font-mono text-xs text-mute">
            <Link href="/" className="hover:text-paper">Home</Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex min-w-0 items-center gap-2 [overflow-wrap:anywhere]">
                <span className="text-dim">/</span><Link href={c.href} className="hover:text-paper">{c.label}</Link>
              </span>
            ))}
          </nav>
          <h1 className="display mt-6 text-balance text-4xl leading-[1.05] text-paper md:text-6xl">{title}</h1>
          {summary && <p className="mt-5 max-w-2xl text-pretty text-lg text-paper/75">{summary}</p>}
          {children}
        </div>
        {cover && (
          <figure className="brackets relative overflow-hidden rounded-md border border-line-2 bg-ink-1 shadow-[0_30px_80px_-30px_var(--shade)]">
            <div className="relative aspect-[16/10]">
              {/* blurred fill behind, so wide banners and square HTB avatars both sit well */}
              <Image src={cover.src} alt="" fill sizes="40vw" aria-hidden className="scale-110 object-cover opacity-50 blur-xl" />
              <Image src={cover.src} alt="" fill loading="eager" sizes="(min-width: 1024px) 40vw, 100vw"
                placeholder={cover.blurDataURL ? 'blur' : 'empty'} blurDataURL={cover.blurDataURL} className="object-contain" />
            </div>
          </figure>
        )}
      </div>
    </header>
  )
}
