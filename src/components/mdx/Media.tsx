import type { ReactNode } from 'react'

/**
 * Screen recordings and demos. Put the file next to index.mdx, or under public/.
 *   <Video src="/media/foothold.mp4" caption="Getting the foothold" />
 */
export function Video({ src, caption, poster, controls = false }: { src: string; caption?: string; poster?: string; controls?: boolean }) {
  return (
    <figure className="not-prose my-8">
      <div className="relative overflow-hidden rounded-md border border-line bg-ink-1">
        <video src={src} poster={poster} autoPlay={!controls} muted loop={!controls} playsInline controls={controls} className="w-full" />
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-sm bg-ink/70 px-2 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-signal-hi backdrop-blur">
          <span className="size-1.5 animate-pulse rounded-full bg-signal" /> rec
        </span>
      </div>
      {caption && <figcaption className="mt-2.5 text-center font-mono text-xs text-mute">{'//'} {caption}</figcaption>}
    </figure>
  )
}

/** YouTube / any iframe embed, 16:9 */
export function Embed({ src, title = 'embed' }: { src: string; title?: string }) {
  return (
    <div className="not-prose my-8 aspect-video overflow-hidden rounded-md border border-line">
      <iframe src={src} title={title} className="size-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  )
}

/** A numbered, boxed procedure. <Steps> wraps ordered markdown content. */
export function Steps({ children }: { children: ReactNode }) {
  return <div className="steps">{children}</div>
}

/**
 * CVE dossier card.
 *   <CVE id="CVE-2024-47176" cvss={9.9} product="CUPS cups-browsed" vector="Network" cwe="CWE-20" />
 */
export function CVE({ id, cvss, product, vector, cwe, children }: { id: string; cvss?: number; product?: string; vector?: string; cwe?: string; children?: ReactNode }) {
  const sev = cvss === undefined ? null : cvss >= 9 ? ['Critical', 'text-signal-hi border-signal/50'] : cvss >= 7 ? ['High', 'text-amber border-amber/50'] : cvss >= 4 ? ['Medium', 'text-yellow-200 border-yellow-200/40'] : ['Low', 'text-mint-hi border-mint/50']
  return (
    <div className="not-prose my-8 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-[auto_1fr]">
      <div className="flex flex-col justify-center bg-ink-1 p-6">
        <div className="label">identifier</div>
        <a href={`https://nvd.nist.gov/vuln/detail/${id}`} target="_blank" rel="noreferrer" className="mt-1 font-mono text-xl text-paper hover:text-[var(--accent-hi)]">{id}</a>
        {sev && (
          <div className={`mt-4 inline-flex w-fit items-baseline gap-2 rounded-sm border px-2.5 py-1 font-mono ${sev[1]}`}>
            <span className="text-2xl leading-none">{cvss!.toFixed(1)}</span>
            <span className="text-[0.65rem] uppercase tracking-widest">{sev[0]}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-px bg-line">
        {[['product', product], ['attack vector', vector], ['weakness', cwe]].filter(([, v]) => v).map(([k, v], i, arr) => (
          <div key={k} className={`bg-ink-1 p-4 ${arr.length % 2 && i === arr.length - 1 ? 'col-span-2' : ''}`}><div className="label">{k}</div><div className="mt-1 text-sm text-paper">{v}</div></div>
        ))}
        {children && <div className="col-span-2 bg-ink-1 p-4 text-sm text-paper/80">{children}</div>}
      </div>
    </div>
  )
}
