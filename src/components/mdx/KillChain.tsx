'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

export type Stage = { phase: string; title: string; detail?: string; mitre?: string }

/**
 * A kill chain that draws itself as you scroll.
 *   <KillChain steps={[{ phase: 'Recon', title: 'NULL session on SMB', mitre: 'T1135' }, …]} />
 */
export function KillChain({ steps, title = 'Kill chain' }: { steps: Stage[]; title?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })
  const height = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  return (
    <div ref={ref} className="not-prose relative my-10 rounded-md border border-line bg-ink-1 p-6 md:p-8">
      <div className="label mb-6">{'//'} {title}</div>
      <div className="relative pl-8">
        <div className="absolute left-[7px] top-1 bottom-1 w-px bg-line" />
        <motion.div style={{ height }} className="absolute left-[7px] top-1 w-px bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" />
        <ol className="space-y-7">
          {steps.map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20% 0px' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <span className="absolute -left-8 top-1 grid size-[15px] place-items-center rounded-full border border-[var(--accent)] bg-ink">
                <span className="size-[5px] rounded-full bg-[var(--accent)]" />
              </span>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-[var(--accent-hi)]">
                  {String(i + 1).padStart(2, '0')} · {s.phase}
                </span>
                {s.mitre && <Mitre id={s.mitre} />}
              </div>
              <div className="mt-1 font-medium text-paper">{s.title}</div>
              {s.detail && <p className="mt-1 text-sm leading-relaxed text-mute">{s.detail}</p>}
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function Mitre({ id }: { id: string }) {
  const href = `https://attack.mitre.org/techniques/${id.replace('.', '/')}/`
  return (
    <a href={href} target="_blank" rel="noreferrer"
      className="not-prose inline-flex items-center gap-1 rounded-sm border border-line-2 bg-ink-2 px-1.5 py-0.5 align-middle font-mono text-[0.68rem] text-mute transition hover:border-[var(--accent)] hover:text-paper">
      <span className="text-[var(--accent)]">ATT&CK</span>{id}
    </a>
  )
}
