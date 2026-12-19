import type { MetadataRoute } from 'next'
import { posts, writeups, series } from '@/lib/content'
import { projects, site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/writeups', '/blog', '/projects', '/whoami', '/tags'].map((p) => ({ url: `${site.url}${p}` }))
  return [
    ...pages,
    ...[...posts, ...writeups].map((x) => ({ url: `${site.url}${x.url}`, lastModified: x.updated ?? x.date })),
    ...series.map((s) => ({ url: `${site.url}${s.url}` })),
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}` })),
  ]
}
