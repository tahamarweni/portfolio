import type { Metadata } from 'next'
import { site } from './site'

/**
 * Per-page canonical and Open Graph URL. Next resolves relative URLs against the site root, not the page, so a
 * canonical set once in the layout would make every page claim to be the home page: each page states its own.
 */
export function seo(path: string, og: NonNullable<Metadata['openGraph']> = {}): Pick<Metadata, 'alternates' | 'openGraph'> {
  return {
    alternates: { canonical: path, types: { 'application/rss+xml': '/feed.xml' } },
    openGraph: { siteName: site.name, type: 'website', url: path, locale: 'en_US', ...og } as Metadata['openGraph'],
  }
}

/** JSON-LD as a safe script body */
export const ld = (data: object) => JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
