/** Static figure (from Git session 1, slides 4–5): the chain of copies between a laptop and real users. */
const STAGES = [
  { name: 'code', what: 'you write it', env: 'dev' },
  { name: 'commit', what: 'save a version', env: 'dev' },
  { name: 'build', what: 'package it', env: 'ci' },
  { name: 'test', what: 'check it works', env: 'ci' },
  { name: 'deploy', what: 'put it on a server', env: 'staging → production' },
  { name: 'users', what: 'they use it', env: 'production' },
]

export function CodeJourney({ fig }: { fig?: string }) {
  return (
    <figure className="not-prose my-12" aria-label="The journey of code, from a laptop to users">
      <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((s, i) => (
          <li key={s.name} className="relative bg-ink-1 px-4 py-4">
            <div className="font-mono text-[0.7rem] text-[var(--accent)]">{String(i + 1).padStart(2, '0')}</div>
            <div className="mt-1 font-mono text-sm uppercase tracking-[0.14em] text-paper">{s.name}</div>
            <div className="mt-1 text-[0.82rem] text-mute">{s.what}</div>
            <div className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-dim">{s.env}</div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-center font-mono text-xs leading-relaxed text-mute">
        {fig && <span className="text-[var(--accent)]">fig. {fig} </span>}
        Every stage after the commit works on a copy of a specific version. If a test fails, the chain stops there and users never see it.
      </figcaption>
    </figure>
  )
}
