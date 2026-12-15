'use client'
import { useState } from 'react'
import { motion } from 'motion/react'
import { experienceYears, site } from '@/lib/site'
import { HeroJumps } from './HeroJumps'
import { HeroDither } from './HeroDither'

const ease = [0.16, 1, 0.3, 1] as const

/**
 * The first screen. Words first (who, how long, what kind of engineer, one concrete finding), then four
 * direct routes to the evidence. The name rises in, the rest follows; the dither behind answers the routes.
 */
export function Hero() {
  const [on, setOn] = useState<number | null>(null)
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* a calm ink page: the site-wide fog only returns below the fold */}
      <div className="absolute inset-0 -z-20 bg-ink/[0.94] [mask-image:linear-gradient(to_bottom,black_78%,transparent)]" />
      <HeroDither on={on} />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pt-24 pb-10 md:px-6 md:pb-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.05 }}
          className="label flex items-center gap-2 !tracking-[0.07em]">
          <span className="h-px w-5 bg-[var(--accent)]" />
          {site.location} · {experienceYears} years in security
        </motion.div>
        <h1 className="mt-6 text-paper md:mt-9">
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.1 }}
            className="display block text-[clamp(4rem,10vw,9rem)] leading-[0.92]">
            Taha
          </motion.span>
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.22 }}
            className="block pl-[7vw] text-[clamp(2.5rem,8vw,7rem)] font-extralight uppercase leading-none tracking-[-0.045em]">
            Marouani<span className="text-[var(--accent)]">.</span>
          </motion.span>
        </h1>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8, ease }}
          className="mt-7 grid gap-6 md:mt-10 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
          <div className="max-w-lg">
            <p className="text-balance text-xl font-medium tracking-tight md:text-[1.65rem]">DevSecOps &amp; platform security engineer</p>
            <p className="mt-3 text-pretty text-mute md:text-lg">
              I look at cloud infrastructure like an attacker and fix it in code without breaking production.
            </p>
            <p data-stance="offense" className="mt-5 border-l-2 border-[var(--accent)] pl-4 text-pretty text-paper md:mt-7 md:text-lg">
              In an authorized pentest, I found that one API exposed <strong className="font-semibold">19 production databases</strong> without a login.
            </p>
          </div>
          <HeroJumps on={on} onActive={setOn} />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        className="mx-auto mb-6 hidden flex-col items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.3em] text-dim md:flex">
        scroll
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 h-1/2 animate-scan bg-[var(--accent-hi)]" />
        </span>
      </motion.div>
    </section>
  )
}
