'use client'
import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

type Htb = { name: string; rank: string; nextRank: string; rankProgress: number; ranking: number; systemOwns: number; userOwns: number; avatar: string; country: string }

/** Holographic tilt card fed by content/data/htb-stats.json (refreshed by a GitHub Action). */
export function HtbCard({ htb, href }: { htb: Htb; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useMotionValue(0.5), y = useMotionValue(0.5)
  const rx = useSpring(useTransform(y, [0, 1], [10, -10]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [0, 1], [-12, 12]), { stiffness: 200, damping: 20 })
  const glare = useTransform([x, y], ([a, b]) => `radial-gradient(circle at ${(a as number) * 100}% ${(b as number) * 100}%, rgba(159,239,0,.22), transparent 55%)`)
  return (
    <motion.a ref={ref} href={href} target="_blank" rel="noreferrer"
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height) }}
      onMouseLeave={() => { x.set(0.5); y.set(0.5) }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="cursor-target relative block w-full max-w-sm overflow-hidden rounded-xl border border-[#9fef00]/30 bg-[#111927] p-6 shadow-[0_30px_80px_-30px_rgba(159,239,0,.35)]">
      <motion.div style={{ background: glare }} className="pointer-events-none absolute inset-0" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0,transparent_8px,rgba(159,239,0,.03)_9px)]" />
      <div className="relative">
        <div className="flex items-center justify-between font-mono text-[0.75rem] uppercase tracking-[0.25em] text-[#9fef00]">
          <span>hackthebox</span><span>{htb.country}</span>
        </div>
        <div className="mt-6 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {htb.avatar && <img src={htb.avatar} alt="" className="size-16 rounded-lg border border-[#9fef00]/40 object-cover" />}
          <div>
            <div className="font-mono text-lg text-white">{htb.name}</div>
            <div className="mt-0.5 font-mono text-xs text-[#9fef00]">⬡ {htb.rank}</div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-md bg-white/10 font-mono">
          {[['system', htb.systemOwns], ['user', htb.userOwns], ['global', `#${htb.ranking}`]].map(([k, v]) => (
            <div key={k} className="bg-[#111927] p-3 text-center">
              <div className="text-xl text-white">{v}</div>
              <div className="text-[0.75rem] uppercase tracking-widest text-white/50">{k}</div>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <div className="flex justify-between font-mono text-[0.75rem] uppercase tracking-widest text-white/50">
            <span>→ {htb.nextRank}</span><span>{Math.round(htb.rankProgress * 100)}%</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
            <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, htb.rankProgress * 100)}%` }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} className="h-full bg-[#9fef00]" />
          </div>
        </div>
      </div>
    </motion.a>
  )
}
