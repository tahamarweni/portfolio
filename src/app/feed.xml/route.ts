import { posts, writeups } from '@/lib/content'
import { site } from '@/lib/site'

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)

export function GET() {
  const items = [...posts, ...writeups].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 50)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(site.title)}</title><link>${site.url}</link><description>${esc(site.description)}</description>
<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items.map((i) => `<item><title>${esc(i.title)}</title><link>${site.url}${i.url}</link><guid>${site.url}${i.url}</guid><pubDate>${new Date(i.date).toUTCString()}</pubDate><description>${esc(i.summary)}</description></item>`).join('\n')}
</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
