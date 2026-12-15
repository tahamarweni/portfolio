'use client'
import { useState } from 'react'
import { experienceYears, site } from '@/lib/site'
import { HeroJumps } from './HeroJumps'
import { HeroDither } from './HeroDither'

export function Hero() {
  const [on, setOn] = useState<number | null>(null)
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-ink/[0.94] [mask-image:linear-gradient(to_bottom,black_78%,transparent)]" />
      <HeroDither on={on} />
      <div className="mx-auto w-full max-w-6xl px-5 pt-24 pb-10 md:px-6 md:pb-16">
        <div className="label flex items-center gap-2 !tracking-[0.07em]">
          <span className="h-px w-5 bg-[var(--accent)]" />
          {site.location} · {experienceYears} years in security
        </div>
        <h1 className="mt-6 text-paper md:mt-9">
          <span className="display block text-[clamp(4rem,10vw,9rem)] leading-[0.92]">Taha</span>
          <span className="block pl-[7vw] text-[clamp(2.5rem,8vw,7rem)] font-extralight uppercase leading-none tracking-[-0.045em]">
            Marouani<span className="text-[var(--accent)]">.</span>
          </span>
        </h1>
        <div className="mt-7 grid gap-6 md:mt-10 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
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
        </div>
      </div>
    </section>
  )
}
