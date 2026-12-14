'use client'
import { useSyncExternalStore } from 'react'

/**
 * Focus mode: the ravens and the fog leave, the background glows hold still, and the page is only the writing.
 * Remembered per browser; the <head> script in layout.tsx applies it before the first paint.
 * (Stored under the old "ravens" key, so anyone who had sent the ravens away keeps that choice.)
 */
const KEY = 'ravens'
export const focusOn = () => typeof window !== 'undefined' && localStorage.getItem(KEY) === 'off'
export function setFocus(on: boolean) {
  localStorage.setItem(KEY, on ? 'off' : 'on')
  document.documentElement.classList.toggle('focus', on)
  dispatchEvent(new CustomEvent('ravens:toggle', { detail: !on }))
}
const subscribe = (f: () => void) => { addEventListener('ravens:toggle', f); return () => removeEventListener('ravens:toggle', f) }
export const useFocus = () => useSyncExternalStore(subscribe, focusOn, () => false)
export const focusScript = `try{if(localStorage.getItem('${KEY}')==='off')document.documentElement.classList.add('focus')}catch(e){}`
