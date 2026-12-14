'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'motion/react'
import DecryptedText from '@/components/reactbits/DecryptedText'
import { site } from '@/lib/site'
import { RoleIcon, roleStance } from './RoleIcon'

const FaultyTerminal = dynamic(() => import('@/components/reactbits/FaultyTerminal'), { ssr: false })

const ease = [0.16, 1, 0.3, 1] as const

export function Hero({ stats }: { stats: { label: string; value: string }[] }) {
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
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
          className="label flex items-center gap-3">
          <span className="flex items-center gap-2 text-mint-hi"><span className="size-1.5 animate-pulse rounded-full bg-mint-hi" />online</span>
          <span className="h-px w-8 bg-line-2" />
          <span>operator profile</span>
          <span className="hidden text-dim sm:inline">· {site.location}</span>
        </motion.div>

        <h1 className="mt-8 text-paper">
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
          className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-xl">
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
              I build the infrastructure a red team hides behind, then the detections that should catch it.
              Writeups, research and field notes from both sides of the wire.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 font-mono text-sm">
              <Link href="/writeups" className="cursor-target group relative overflow-hidden rounded-sm border border-mint/50 bg-mint/10 px-5 py-3 text-paper transition hover:bg-mint hover:text-ink">
                <span className="relative">./writeups --latest</span>
              </Link>
              <Link href="/whoami" className="cursor-target rounded-sm border border-line-2 px-5 py-3 text-mute transition hover:border-paper hover:text-paper">
                cat whoami.md
              </Link>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line font-mono md:grid-cols-1 md:w-56">
            {stats.map((s) => (
              <div key={s.label} className="bg-ink/80 px-4 py-3 backdrop-blur">
                <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-dim">{s.label}</dt>
                <dd className="mt-0.5 text-lg text-paper">{s.value}</dd>
              </div>
            ))}
          </dl>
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
