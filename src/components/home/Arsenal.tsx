'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { motion } from 'motion/react'
import { arsenal } from '@/lib/site'
import { cn } from '@/lib/cn'
import { useLight } from '@/lib/theme'

const Radar = dynamic(() => import('@/components/reactbits/Radar'), { ssr: false })
const LetterGlitch = dynamic(() => import('@/components/reactbits/LetterGlitch'), { ssr: false })

const sides = [
  { key: 'offense' as const, href: '/series/infra-kes7a', code: 'RED', verb: 'Break in' },
  { key: 'defense' as const, href: '/series/what-the-sigma', code: 'BLUE', verb: 'Catch it' },
]

/** The signature section: two halves of the same craft. Hover one to take over. */
export function Arsenal() {
  const [active, setActive] = useState<'offense' | 'defense' | null>(null)
  const light = useLight()
  const bg = light ? '#ddd6ca' : '#0e0e10'
  return (
    <div className="flex flex-col gap-3 md:h-[34rem] md:flex-row" onMouseLeave={() => setActive(null)}>
      {sides.map((s) => {
        const a = arsenal[s.key]
        const grow = active === null ? 1 : active === s.key ? 1.7 : 0.6
        return (
          <motion.div
            key={s.key} data-stance={s.key}
            onMouseEnter={() => setActive(s.key)}
            animate={{ flexGrow: grow }}
            transition={{ type: 'spring', stiffness: 160, damping: 26 }}
            className="cursor-target group relative min-h-[26rem] basis-0 overflow-hidden rounded-md border border-line bg-ink-1"
          >
            <div className={cn('absolute inset-0 transition-opacity duration-700', light ? 'opacity-80 group-hover:opacity-100' : 'opacity-50 group-hover:opacity-90')}>
              {s.key === 'defense' ? (
                <Radar key={bg} lightMode={light} color={light ? '#2d5390' : '#7f9fce'} backgroundColor={bg} targets={5} speed={0.6} brightness={light ? 1.4 : 0.8} gridOpacity={light ? 0.9 : 0.35} centerX={0.72} centerY={0.5} />
              ) : (
                <LetterGlitch key={bg} lightMode={light} glitchColors={light ? ['#7a3f16', '#9c5524', '#b86a33'] : ['#d4925e', '#ecb487', '#7a4a24']} baseColor={light ? '#8a6a55' : '#5a1c1c'} baseOpacity={light ? 0.4 : 0.55} backgroundColor={bg} fontSize={14} speed={0.7} glitchAmount={1.4} edgeFade={0.15} />
              )}
            </div>
            <div className={cn('absolute inset-0 bg-gradient-to-r', light ? 'from-ink-1 via-ink-1/60 to-transparent' : 'from-ink-1 via-ink-1/70 to-ink-1/10')} />
            <div className="relative flex h-full flex-col justify-between p-7 md:p-9">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="rounded-sm border border-[var(--accent)]/50 px-2 py-1 tracking-[0.25em] text-[var(--accent-hi)]">{s.code} TEAM</span>
                <span className="text-dim">{s.key === 'offense' ? '0x01' : '0x02'}</span>
              </div>
              <div>
                <p className="font-mono text-sm text-[var(--accent-hi)]">{s.verb}.</p>
                <h3 className="display mt-2 text-5xl text-paper md:text-6xl">{a.title}</h3>
                <p className="mt-4 max-w-sm text-sm text-mute">{a.blurb}</p>
                <ul className={cn('mt-6 flex max-w-md flex-wrap gap-1.5 transition-opacity duration-500', active && active !== s.key ? 'md:opacity-0' : 'opacity-100')}>
                  {a.items.map((i) => (
                    <li key={i} className="rounded-sm border border-line-2 bg-ink/60 px-2 py-1 font-mono text-[0.75rem] text-paper/80 backdrop-blur">{i}</li>
                  ))}
                </ul>
                <Link href={s.href} className="mt-7 inline-flex font-mono text-xs text-mute transition hover:text-[var(--accent-hi)]">
                  → read the {s.key === 'offense' ? 'Infra Kes7a' : 'What The Sigma'} series
                </Link>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
