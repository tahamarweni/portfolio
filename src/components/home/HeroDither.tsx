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
// blanc cassé: graphite ink on off-white, the dark theme mirrored (print on paper). Hover shifts it only
// slightly: warm umber for findings, grey-green for experience and skills, warm grey for projects.
const LIGHT = {
  rest: ['#efeae1', '#ddd7cd', '#a9a297', '#47423d'],
  offense: ['#efeae1', '#e2d6cf', '#b29486', '#5c3d31'],
  defense: ['#efeae1', '#d9ddd6', '#99a69c', '#36473d'],
  neutral: ['#efeae1', '#e0d9cf', '#ada392', '#57503f'],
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
        ? 'absolute inset-0 bg-ink/45 md:bg-transparent md:bg-gradient-to-r md:from-ink/70 md:via-ink/20 md:to-transparent'
        : 'absolute inset-0 bg-ink/55 md:bg-transparent md:bg-gradient-to-r md:from-ink/80 md:via-ink/35 md:to-transparent'} />
    </div>
  )
}
