'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Client-side navigation does not update CSS :target, so a link to one exact paragraph would land without
 * the glow. This marks the element named by the hash with .is-target (the same glow), once per arrival.
 */
export function TargetFlash() {
  const path = usePathname()
  useEffect(() => {
    let timer = 0
    const mark = () => {
      const id = decodeURIComponent(location.hash.slice(1))
      if (!id) return
      const el = document.getElementById(id)
      if (!el) return
      el.classList.remove('is-target'); void el.offsetWidth // restart the animation on a repeat visit
      el.classList.add('is-target')
      clearTimeout(timer); timer = window.setTimeout(() => el.classList.remove('is-target'), 3600)
    }
    const soon = () => setTimeout(mark, 60)
    soon()
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a[href*="#"]')) soon() }
    addEventListener('hashchange', mark); addEventListener('click', onClick, true)
    return () => { clearTimeout(timer); removeEventListener('hashchange', mark); removeEventListener('click', onClick, true) }
  }, [path])
  return null
}
