'use client'
import { useSyncExternalStore } from 'react'

/** The site is dark by default; light is a choice, remembered. The <head> script in layout.tsx applies it before first paint. */
export type Theme = 'dark' | 'light'
export const THEME_KEY = 'theme'

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const subscribe = (f: () => void) => { addEventListener('theme:change', f); return () => removeEventListener('theme:change', f) }

export function setTheme(t: Theme) {
  const root = document.documentElement
  // a brief class that turns transitions off, so the whole page changes at once instead of in waves
  root.classList.add('theme-switching')
  if (t === 'light') root.dataset.theme = 'light'
  else delete root.dataset.theme
  try { localStorage.setItem(THEME_KEY, t) } catch {}
  dispatchEvent(new Event('theme:change'))
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
}

export const useTheme = () => useSyncExternalStore(subscribe, read, () => 'dark' as Theme)

/** runs in <head>, before the page paints */
export const themeScript = `try{if(localStorage.getItem('${THEME_KEY}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`
