'use client'
import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { JUMPS } from './HeroJumps'

const Dither = dynamic(() => import('@/components/reactbits/Dither'), { ssr: false })

/**
 * The hero's background: React Bits' Dither, tuned to the brand. Dark ordered-dither waves on ink, in
 * greige at rest; hovering a jump row shifts the field into that row's stance (signal red or mint).
 * The pointer ripples it, a click drops a ripple. Frozen in focus mode or with reduced motion.
 */
const RAMPS = {
  rest: ['#09090a', '#131315', '#212022', '#38342f'],
  offense: ['#09090a', '#160c0d', '#2e1214', '#5e1f21'],
  defense: ['#09090a', '#0b1412', '#142a22', '#2a5a48'],
  neutral: ['#09090a', '#141312', '#24221f', '#3e3a35'],
}

const subscribe = (notify: () => void) => {
  const mo = new MutationObserver(notify)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', notify)
  return () => { mo.disconnect(); mq.removeEventListener('change', notify) }
}
const isStill = () => document.documentElement.classList.contains('focus') || matchMedia('(prefers-reduced-motion: reduce)').matches

export function HeroDither({ on }: { on: number | null }) {
  const still = useSyncExternalStore(subscribe, isStill, () => false)
  const palette = on === null ? RAMPS.rest : RAMPS[JUMPS[on].stance]
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <Dither
        palette={palette} ditherMode="bayer" pixelSize={3} scale={1.15}
        waveSpeed={0.035} waveFrequency={3} waveAmplitude={0.32} contrast={1.15} brightness={0.02}
        mouseEffect="ripple" mouseRadius={0.35} mouseStrength={1} trail={0.55} clickRipple
        intro disableAnimation={still} enableMouseInteraction={!still}
      />
      {/* keep the name and tagline legible: the field shows fully only on the list side */}
      <div className="absolute inset-0 bg-ink/55 md:bg-transparent md:bg-gradient-to-r md:from-ink/80 md:via-ink/35 md:to-transparent" />
    </div>
  )
}
