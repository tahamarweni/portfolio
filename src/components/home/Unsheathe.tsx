'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { Zulfiqar } from '@/components/brand/Zulfiqar'

/**
 * Pinned scroll scene: the blade slides out of its sheath, the calligraphy writes itself
 * right-to-left, then the forked tip names its two edges. ~2 screens of scroll.
 */
export function Unsheathe() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const reveal = useTransform(p, [0.04, 0.5], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'])
  const bladeX = useTransform(p, [0.04, 0.5], ['-18%', '0%'])
  const glint = useTransform(p, [0.45, 0.62], ['-30%', '130%'])
  const callig = useTransform(p, [0.12, 0.48], ['inset(0 0 0 100%)', 'inset(0 0 0 0%)'])
  const caligOpacity = useTransform(p, [0.1, 0.3], [0, 1])
  const edges = useTransform(p, [0.55, 0.7], [0, 1])
  const head = useTransform(p, [0.62, 0.8], [0, 1])
  const headY = useTransform(p, [0.62, 0.8], [24, 0])

  const s = reduce
    ? { reveal: 'none', bladeX: '0%', callig: 'none', caligOpacity: 1, edges: 1, head: 1, headY: 0 }
    : { reveal, bladeX, callig, caligOpacity, edges, head, headY }

  return (
    <section ref={ref} className="relative h-[200vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5">
        {/* moonlight behind the blade */}
        <div aria-hidden className="absolute left-1/2 top-1/2 size-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(247,242,238,.07),transparent_60%)]" />

        <motion.p style={{ clipPath: s.callig, opacity: s.caligOpacity }}
          className="arabic relative z-10 text-center text-[clamp(2.2rem,7vw,6.5rem)] leading-[1.6] text-paper">
          لا فتى إلا علي ولا سيف إلا ذو الفقار
        </motion.p>
        <motion.p style={{ opacity: s.caligOpacity }} className="relative z-10 mt-2 text-center font-mono text-[0.7rem] uppercase tracking-[0.3em] text-mute">
          there is no hero but Ali, and no sword but Dhu al-Fiqar
        </motion.p>

        <div className="relative z-10 mt-14 w-full max-w-6xl">
          <motion.div style={{ clipPath: s.reveal, x: s.bladeX }} className="relative">
            <Zulfiqar className="w-full" />
            {!reduce && (
              <motion.div aria-hidden style={{ left: glint }}
                className="absolute top-[38%] h-[24%] w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent blur-[2px] mix-blend-overlay" />
            )}
          </motion.div>

          {/* the two edges */}
          <motion.div style={{ opacity: s.edges }} className="pointer-events-none absolute right-0 top-0 hidden h-full w-56 md:block">
            <div className="absolute -top-16 right-0 text-right">
              <div className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-signal-hi">upper edge</div>
              <div className="display text-3xl text-paper">Offense</div>
            </div>
            <div className="absolute -bottom-20 right-0 text-right">
              <div className="display text-3xl text-paper">Defense</div>
              <div className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mint-hi">lower edge</div>
            </div>
          </motion.div>
        </div>

        <motion.div style={{ opacity: s.head, y: s.headY }} className="relative z-10 mt-24 max-w-2xl text-center">
          <h2 className="display text-4xl text-paper md:text-6xl">Two edges. One blade.</h2>
          <p className="mt-4 text-mute">
            Dhu al-Fiqar split at the tip, and so does this craft. I build the infrastructure a red team hides behind,
            then the detections that should catch it. Each edge sharpens the other.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
