'use client'
import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'

const TargetCursor = dynamic(() => import('@/components/reactbits/TargetCursor'), { ssr: false })
const QUERY = '(pointer: fine) and (prefers-reduced-motion: no-preference)'

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** Reticle cursor that locks onto `.cursor-target` elements. Desktop pointers only. */
export function Cursor() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
  return fine ? <TargetCursor targetSelector=".cursor-target" cursorColor="#f7f2ee" cursorColorOnTarget="#7fe0b5" /> : null
}
