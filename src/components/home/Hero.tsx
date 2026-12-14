'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'motion/react'
import DecryptedText from '@/components/reactbits/DecryptedText'
import { site, oneLiner } from '@/lib/site'
import { RoleIcon, roleStance } from './RoleIcon'
import { HeroJumps } from './HeroJumps'

const FaultyTerminal = dynamic(() => import('@/components/reactbits/FaultyTerminal'), { ssr: false })

const ease = [0.16, 1, 0.3, 1] as const

export function Hero() {
  const [role, setRole] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setRole((r) => (r + 1) % site.roles.length), 3600)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* live background */}
      <div className="absolute inset-0 -z-10 opacity-60">
        <FaultyTerminal
          tint="#55a185" glyphs="characters" scale={1.6} gridMul={[2, 1]} digitSize={1.3} timeScale={0.35}
          scanlineIntensity={0.45} glitchAmount={0.8} flickerAmount={0.6} curvature={0.12} brightness={0.55}
          vignette={0.5} mouseReact mouseStrength={0.25} clickEffect="degauss" pageLoadAnimation
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_40%,transparent_0%,var(--color-ink)_75%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink to-transparent" />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pt-28 pb-16 md:px-6">
        <h1 className="text-paper">
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.1 }}
            className="display block text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.92]">
            Taha
          </motion.span>
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.22 }}
            className="block pl-[8vw] font-sans text-[clamp(2.4rem,8vw,7rem)] font-extralight uppercase leading-[0.95] tracking-[-0.04em] text-paper/90">
            Marouani<span className="text-[var(--accent)]">.</span>
          </motion.span>
        </h1>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div className="min-w-0 max-w-xl">
            <div className="flex h-10 items-center font-mono text-base text-paper md:text-lg">
              <span className="mr-3 text-signal">❯</span>
              <span data-stance={roleStance(site.roles[role])} className="relative mr-3 grid size-9 shrink-0 place-items-center overflow-hidden rounded-[10px] border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent-hi)] shadow-[0_0_24px_-6px_var(--accent)]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={role} initial={{ opacity: 0, y: 14, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14, scale: 0.7 }}
                    transition={{ duration: 0.45, ease }} className="grid place-items-center">
                    <RoleIcon role={site.roles[role]} className="size-5" />
                  </motion.span>
                </AnimatePresence>
              </span>
              <DecryptedText key={role} text={site.roles[role]} animateOn="view" sequential speed={35} revealDirection="start"
                className="text-paper" encryptedClassName="text-mint/70" />
              <span className="ml-1 inline-block h-5 w-2 animate-blink bg-paper/80" />
            </div>
            <p className="mt-5 text-pretty text-mute md:text-lg">
              Cloud security and DevSecOps. {oneLiner} Writeups, research and field notes from both sides of the wire.
            </p>
          </div>
          <HeroJumps />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        className="mx-auto mb-8 flex flex-col items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.3em] text-dim">
        scroll
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 h-1/2 animate-scan bg-mint-hi" />
        </span>
      </motion.div>
    </section>
  )
}
