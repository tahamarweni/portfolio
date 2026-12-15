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
const DARK = {
  rest: ['#09090a', '#131315', '#212022', '#38342f'],
  offense: ['#09090a', '#160c0d', '#2e1214', '#5e1f21'],
  defense: ['#09090a', '#0b1412', '#142a22', '#2a5a48'],
  neutral: ['#09090a', '#141312', '#24221f', '#3e3a35'],
}
// blanc cassé: one warm family, after Cloudflare's oranges (#F38020, #FAAE40). Orange waves at rest;
// hovering findings deepens them to burnt orange, experience and skills turn golden amber, projects apricot.
const LIGHT = {
  rest: ['#efeae1', '#f4dbc2', '#f4ad6e', '#f38020'],
  offense: ['#efeae1', '#f1d3bd', '#e8915a', '#c9541a'],
  defense: ['#efeae1', '#f5e2bf', '#f8c473', '#f0a032'],
  neutral: ['#efeae1', '#f3dfcc', '#efbd94', '#df8f57'],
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
        palette={palette} ditherMode="bayer" pixelSize={3} scale={1.15}
        waveSpeed={0.035} waveFrequency={3} waveAmplitude={0.32} contrast={1.15} brightness={0.02}
        mouseEffect="ripple" mouseRadius={0.35} mouseStrength={1} trail={0.55} clickRipple
        intro disableAnimation={still} enableMouseInteraction={!still}
      />
      {/* keep the name and tagline legible: the field shows fully only on the list side */}
      <div className={light
        ? 'absolute inset-0 bg-ink/75 md:bg-transparent md:bg-gradient-to-r md:from-ink/70 md:via-ink/55 md:to-transparent'
        : 'absolute inset-0 bg-ink/75 md:bg-transparent md:bg-gradient-to-r md:from-ink/80 md:via-ink/55 md:to-transparent'} />
    </div>
  )
}
