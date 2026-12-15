'use client'
import Script from 'next/script'
import { useEffect } from 'react'
import { useReportWebVitals } from 'next/web-vitals'
import { analytics, analyticsOn, flushTrack, track } from '@/lib/track'

/**
 * Visits, the clicks that matter, real-visitor speed and browser errors, through one cookie-less provider.
 * Inert unless configured (see src/lib/track.ts).
 * - clicks: anything with data-track="name" (optional data-track-label), and every outbound link
 * - speed: LCP, INP and CLS as "web-vital" events, with the browser's own good/poor rating
 * - errors: uncaught errors and rejections as "js-error", message trimmed, at most 5 per page view
 */
const reported = new Set<string>() // each metric instance once, even if the hook registers twice (dev strict mode)

export function Observability() {
  useReportWebVitals((m) => {
    if (m.name !== 'LCP' && m.name !== 'INP' && m.name !== 'CLS') return
    const key = `${location.pathname}:${m.name}:${m.value}`
    if (reported.has(key)) return
    reported.add(key)
    track('web-vital', { metric: m.name, rating: m.rating, value: m.name === 'CLS' ? Math.round(m.value * 1000) / 1000 : Math.round(m.value), page: location.pathname })
  })

  useEffect(() => {
    if (!analyticsOn()) return
    let errors = 0
    const clean = (s: string) => s.replace(/https?:\/\/[^\s)]+/g, (u) => { try { return new URL(u).pathname } catch { return '' } }).slice(0, 140)
    const onError = (e: ErrorEvent) => {
      if (errors++ >= 5) return
      track('js-error', { message: clean(e.message || 'unknown'), source: clean(e.filename || '').split('/').pop() || 'inline', page: location.pathname })
    }
    const onRejection = (e: PromiseRejectionEvent) => {
      if (errors++ >= 5) return
      const r = e.reason as { message?: string } | string | undefined
      track('js-error', { message: clean(typeof r === 'string' ? r : r?.message ?? 'unhandled rejection'), source: 'promise', page: location.pathname })
    }
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-track], a[href]')
      if (!el) return
      const name = el.dataset.track
      if (name) { track(name, { label: el.dataset.trackLabel ?? el.textContent?.trim().slice(0, 60) ?? '', page: location.pathname }); return }
      const href = el.getAttribute('href') ?? ''
      if (/^https?:\/\//.test(href)) {
        const url = new URL(href)
        if (url.host !== location.host) track('outbound', { host: url.host, page: location.pathname })
      }
    }
    addEventListener('error', onError); addEventListener('unhandledrejection', onRejection); addEventListener('click', onClick, true)
    return () => { removeEventListener('error', onError); removeEventListener('unhandledrejection', onRejection); removeEventListener('click', onClick, true) }
  }, [])

  if (!analytics.provider || !analytics.src || !analytics.id || analytics.debug) return null
  return (
    <Script src={analytics.src} strategy="afterInteractive" onLoad={flushTrack}
      {...(analytics.provider === 'plausible' ? { 'data-domain': analytics.id } : { 'data-website-id': analytics.id })} />
  )
}
