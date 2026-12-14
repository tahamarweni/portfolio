'use client'
import { useEffect, useState, type ComponentProps } from 'react'
import { AnimatePresence, motion } from 'motion/react'

/** markdown images: click to inspect fullscreen, alt text doubles as caption */
export function Figure({ src, alt, ...rest }: ComponentProps<'img'>) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  const caption = alt && !/^(caption|image|img|screenshot)?$/i.test(alt.trim()) ? alt : null
  if (typeof src !== 'string') return null
  return (
    <span className="not-prose my-8 block">
      <button onClick={() => setOpen(true)} className="block w-full cursor-zoom-in overflow-hidden rounded-md border border-line bg-ink-1 transition hover:border-line-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt ?? ''} loading="lazy" decoding="async" className="mx-auto h-auto max-w-full" {...rest} />
      </button>
      {caption && <span className="mt-2.5 block text-center font-mono text-xs text-mute">{'//'} {caption}</span>}
      <AnimatePresence>
        {open && (
          <motion.span
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-ink/90 p-4 backdrop-blur-md md:p-12"
          >
            <motion.img
              src={src} alt={alt ?? ''}
              initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}
              className="max-h-full max-w-full rounded-md border border-line-2 shadow-2xl"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
