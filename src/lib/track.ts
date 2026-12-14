/**
 * One place to send analytics events. Works with Plausible or Umami (both cookie-less, no consent banner),
 * and does nothing until configured. Configure at build time:
 *
 *   NEXT_PUBLIC_ANALYTICS=plausible | umami
 *   NEXT_PUBLIC_ANALYTICS_SRC=<the provider's script URL>   e.g. https://plausible.io/js/script.js
 *   NEXT_PUBLIC_ANALYTICS_ID=<Plausible: your domain | Umami: the website id>
 *   NEXT_PUBLIC_ANALYTICS_DEBUG=1   (optional) log events to the console instead of sending them
 *
 * Respects Do Not Track. Props must be short strings or numbers: never put personal data in them.
 */
export type Props = Record<string, string | number>

type Plausible = (event: string, opts?: { props?: Props }) => void
type Umami = { track: (event: string, data?: Props) => void }
declare global { interface Window { plausible?: Plausible; umami?: Umami } }

export const analytics = {
  provider: process.env.NEXT_PUBLIC_ANALYTICS as 'plausible' | 'umami' | undefined,
  src: process.env.NEXT_PUBLIC_ANALYTICS_SRC,
  id: process.env.NEXT_PUBLIC_ANALYTICS_ID,
  debug: process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === '1',
}
export const analyticsOn = () => Boolean((analytics.provider && analytics.src && analytics.id) || analytics.debug)

const queue: [string, Props | undefined][] = []
const optedOut = () => typeof navigator !== 'undefined' && (navigator.doNotTrack === '1' || (window as { doNotTrack?: string }).doNotTrack === '1')

function send(event: string, props?: Props): boolean {
  if (analytics.debug) { console.debug('[track]', event, props ?? {}); return true }
  if (analytics.provider === 'plausible' && window.plausible) { window.plausible(event, props ? { props } : undefined); return true }
  if (analytics.provider === 'umami' && window.umami) { window.umami.track(event, props); return true }
  return false
}

export function track(event: string, props?: Props) {
  if (typeof window === 'undefined' || !analyticsOn() || optedOut()) return
  if (!send(event, props)) queue.push([event, props]) // the provider script is still loading
}

/** called once the provider script has loaded */
export function flushTrack() {
  while (queue.length) { const [e, p] = queue[0]; if (!send(e, p)) return; queue.shift() }
}
