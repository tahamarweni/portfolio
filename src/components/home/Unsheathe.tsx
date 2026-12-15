'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { Zulfiqar } from '@/components/brand/Zulfiqar'

/**
 * Pinned scroll scene: the approach, stated; the blade slides out of its sheath; the forked tip
 * names its two edges; what each edge does. ~2 screens of scroll.
 */
export function Unsheathe() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const reveal = useTransform(p, [0.04, 0.5], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'])
  const bladeX = useTransform(p, [0.04, 0.5], ['-18%', '0%'])
  const glint = useTransform(p, [0.45, 0.62], ['-30%', '130%'])
  const intro = useTransform(p, [0, 0.14], [0, 1])
  const introY = useTransform(p, [0, 0.14], [18, 0])
  const edges = useTransform(p, [0.55, 0.7], [0, 1])
  const head = useTransform(p, [0.62, 0.8], [0, 1])
  const headY = useTransform(p, [0.62, 0.8], [24, 0])

  const s = reduce
    ? { reveal: 'none', bladeX: '0%', intro: 1, introY: 0, edges: 1, head: 1, headY: 0 }
    : { reveal, bladeX, intro, introY, edges, head, headY }

  return (
    <section ref={ref} className="relative h-[200vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5">
        {/* moonlight behind the blade */}
        <div aria-hidden className="absolute left-1/2 top-1/2 size-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-paper)_7%,transparent),transparent_60%)]" />

        <motion.div style={{ opacity: s.intro, y: s.introY }} className="relative z-10 max-w-3xl text-center">
          <div className="label">{'//'} vision &amp; approach</div>
          <h2 className="display mt-4 text-balance text-[clamp(2.4rem,6vw,5rem)] leading-[1.05] text-paper">I break it to defend it.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-mute md:text-lg">
            Offense and defense aren&apos;t two careers to me. They&apos;re two edges of the same blade. I build the
            infrastructure a red team hides behind, then the detections and hardening that should catch it.
            Every attack I run shows me what to watch for, and every detection I ship shows me where to strike next.
          </p>
        </motion.div>

        <div className="relative z-10 mt-10 w-full max-w-[52rem]">
          <motion.div style={{ clipPath: s.reveal, x: s.bladeX }} className="relative">
            <Zulfiqar className="w-full" />
            {!reduce && (
              <motion.div aria-hidden style={{ left: glint }}
                className="absolute top-[38%] h-[24%] w-24 -skew-x-12 bg-gradient-to-r from-transparent via-paper/70 to-transparent blur-[2px] mix-blend-overlay" />
            )}
          </motion.div>

          <motion.div style={{ opacity: s.edges }} className="mt-2 flex items-center gap-3 pl-[3%] font-mono text-[0.75rem] uppercase tracking-[0.3em] text-dim">
            <span>fig. 01</span><span className="h-px w-10 bg-line" /><span>dhu al-fiqar · one blade, two points</span>
          </motion.div>

          {/* the two edges: both tips point up and right */}
          <motion.div style={{ opacity: s.edges }} className="pointer-events-none absolute inset-0 hidden md:block">
            <div className="absolute -top-12 right-[1%] text-right">
              <div className="font-mono text-[0.75rem] uppercase tracking-[0.3em] text-signal-hi">upper point</div>
              <div className="display text-2xl text-paper">Offense</div>
            </div>
            <div className="absolute right-[-2%] top-[52%] text-right">
              <div className="display text-2xl text-paper">Defense</div>
              <div className="font-mono text-[0.75rem] uppercase tracking-[0.3em] text-mint-hi">lower point</div>
            </div>
          </motion.div>
        </div>

        <motion.div style={{ opacity: s.head, y: s.headY }} className="relative z-10 mt-12 grid w-full max-w-3xl gap-6 text-left sm:grid-cols-2 md:mt-14">
          <div className="border-l border-signal/60 pl-4">
            <div className="font-mono text-[0.75rem] uppercase tracking-[0.3em] text-signal-hi">offense</div>
            <p className="mt-2 text-sm text-mute">Red team infrastructure, C2, phishing and evasion. Getting in, staying in, and not getting seen.</p>
          </div>
          <div className="border-l border-mint/60 pl-4">
            <div className="font-mono text-[0.75rem] uppercase tracking-[0.3em] text-mint-hi">defense</div>
            <p className="mt-2 text-sm text-mute">Detection engineering, hardening and threat modeling. Making every one of those moves loud.</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
