'use client'
import { useSyncExternalStore } from 'react'

/**
 * Light theme ("blanc cassé"): an off-white page with dark slate text, never pure white.
 * Dark stays the default; the choice is remembered per browser and the <head> script in layout.tsx
 * applies it before the first paint, so there is no flash.
 */
const KEY = 'theme'
const BAR = { dark: '#09090a', light: '#efeae1' }
export const lightOn = () => typeof window !== 'undefined' && document.documentElement.classList.contains('light')
export function setLight(on: boolean) {
  localStorage.setItem(KEY, on ? 'light' : 'dark')
  const root = document.documentElement
  root.classList.add('theme-switching') // no transitions mid-swap, so nothing flickers
  root.classList.toggle('light', on)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? BAR.light : BAR.dark)
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
  dispatchEvent(new CustomEvent('theme:change', { detail: on }))
}
const subscribe = (f: () => void) => { addEventListener('theme:change', f); return () => removeEventListener('theme:change', f) }
export const useLight = () => useSyncExternalStore(subscribe, lightOn, () => false)
export const themeScript = `try{if(localStorage.getItem('${KEY}')==='light'){document.documentElement.classList.add('light');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','${BAR.light}')}}catch(e){}`
