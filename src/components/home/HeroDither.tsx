'use client'
import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { JUMPS } from './HeroJumps'
import { useLight } from '@/lib/theme'

const Dither = dynamic(() => import('@/components/reactbits/Dither'), { ssr: false })

/**
 * The hero's background: React Bits' Dither, tuned to the brand. Dark ordered-dither waves on ink, in
 * greige at rest; hovering a jump row shifts the field into that row's stance (signal red or mint).
 * In the light theme the same waves run in soft greige on off-white. The pointer ripples it, a click drops a ripple. Frozen in focus mode or with reduced motion.
 */
// Soft on purpose: each ramp spans only a narrow band of close tones, so the dither reads as a fine
// paper texture moving slowly, not as high-contrast noise. Hover only warms or cools it a little.
const DARK = {
  rest: ['#09090a', '#0f0f11', '#171719', '#242324'],
  offense: ['#09090a', '#100b0c', '#1a1011', '#291516'],
  defense: ['#09090a', '#0a0f0d', '#0f1915', '#162621'],
  neutral: ['#09090a', '#0f0e0e', '#171614', '#22201d'],
}
// blanc cassé: cream to light stone, like the grain of good paper
const LIGHT = {
  rest: ['#e5dfd4', '#ddd6ca', '#d0c7b8', '#bcb19f'],
  offense: ['#e5dfd4', '#e2d6cb', '#d8c2b2', '#c8a68e'],
  defense: ['#e5dfd4', '#dcdcd8', '#c9cfd6', '#aab6c6'],
  neutral: ['#e5dfd4', '#e0d8ca', '#d3c8b6', '#c0b29b'],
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
  const light = useLight()
  const ramps = light ? LIGHT : DARK
  const palette = on === null ? ramps.rest : ramps[JUMPS[on].stance]
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <Dither
        palette={palette} ditherMode="bayer" pixelSize={2} scale={1.7}
        waveSpeed={0.022} waveFrequency={2.6} waveAmplitude={0.3} contrast={0.9} brightness={0.02}
        mouseEffect="ripple" mouseRadius={0.35} mouseStrength={1} trail={0.55} clickRipple
        intro disableAnimation={still} enableMouseInteraction={!still}
      />
      {/* keep the name and tagline legible: the field shows fully only on the list side */}
      <div className={light
        ? 'absolute inset-0 bg-ink/45 md:bg-transparent md:bg-gradient-to-r md:from-ink/70 md:via-ink/20 md:to-transparent'
        : 'absolute inset-0 bg-ink/55 md:bg-transparent md:bg-gradient-to-r md:from-ink/80 md:via-ink/35 md:to-transparent'} />
    </div>
  )
}
