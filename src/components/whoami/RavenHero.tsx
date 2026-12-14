'use client'
import Image from 'next/image'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

/** The raven, watching. Parallax on scroll; its two eyes are the two stances. */
export function RavenArt() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  return (
    <div ref={ref} className="relative mx-auto aspect-[2/3] w-full max-w-md">
      <motion.div style={{ y, scale }} className="absolute inset-0 [mask-image:radial-gradient(ellipse_50%_48%_at_50%_42%,black_40%,transparent_100%)]">
        <Image src="/img/raven.png" alt="A raven with one red eye and one violet eye" fill priority sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" />
        {/* eyes: red = offense, violet = the watcher */}
        <span className="raven-eye left-[29%] top-[38.5%] bg-signal" />
        <span className="raven-eye left-[69.5%] top-[39%] bg-violet [animation-delay:1.7s]" />
      </motion.div>
    </div>
  )
}
