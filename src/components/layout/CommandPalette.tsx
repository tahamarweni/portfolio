'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, Crosshair, Layers, CornerDownLeft, Terminal } from 'lucide-react'
import { projects, site } from '@/lib/site'

export type SearchItem = { type: 'writeup' | 'post' | 'series' | 'page'; title: string; url: string; meta: string; keywords: string }

const icons = { writeup: Crosshair, post: BookOpen, series: Layers, page: Terminal }

function score(item: SearchItem, q: string) {
  const hay = `${item.title} ${item.meta} ${item.keywords}`.toLowerCase()
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  let s = 0
  for (const t of terms) {
    if (!hay.includes(t)) return -1
    s += item.title.toLowerCase().includes(t) ? 3 : 1
  }
  return s
}

export function CommandPalette({ items }: { items: SearchItem[] }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)

  const all = useMemo<SearchItem[]>(() => [
    ...site.nav.map((n) => ({ type: 'page' as const, title: n.label, url: n.href, meta: 'page', keywords: '' })),
    { type: 'page', title: 'Experience', url: '/whoami#experience', meta: 'profile', keywords: 'work roles whoami' },
    { type: 'page', title: 'Skills', url: '/whoami#toolkit', meta: 'profile', keywords: 'toolkit' },
    { type: 'page', title: 'Major findings', url: '/projects/client-pentest#f-01', meta: 'projects', keywords: 'pentest findings' },
    ...projects.map((p) => ({ type: 'page' as const, title: p.codename ? `${p.codename} · ${p.name}` : p.name, url: `/projects/${p.slug}`, meta: 'project', keywords: p.stack.join(' ') })),
    { type: 'page', title: 'Topics and tools', url: '/tags', meta: 'tags', keywords: 'techniques' },
    ...items,
  ], [items])
  const results = useMemo(() => {
    if (!q.trim()) return all.slice(0, 9)
    return all.map((i) => [i, score(i, q)] as const).filter(([, s]) => s >= 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([i]) => i)
  }, [q, all])

  useEffect(() => {
    const show = () => { setQ(''); setSel(0); setOpen(true); setTimeout(() => input.current?.focus(), 10) }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => { if (!o) show(); return !o }) }
      else if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea')) { e.preventDefault(); show() }
      else if (e.key === 'Escape') setOpen(false)
    }
    const onOpen = show
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-palette', onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('open-palette', onOpen) }
  }, [])

  const go = (i?: SearchItem) => { if (!i) return; setOpen(false); router.push(i.url) }

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/70 px-4 pt-[14vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
          <motion.div initial={{ y: -8, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -8, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-md border border-line-2 bg-ink-1 shadow-[0_40px_120px_-20px_var(--shade-soft)]">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span className="font-mono text-sm text-[var(--accent)]">Search</span>
              <input aria-label="Search site" ref={input} value={q} placeholder="machines, techniques, CVEs, series…"
                onChange={(e) => { setQ(e.target.value); setSel(0) }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)) }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
                  if (e.key === 'Enter') go(results[sel])
                }}
                className="h-12 min-w-0 flex-1 bg-transparent font-mono text-sm text-paper outline-none placeholder:text-dim" />
              <kbd className="font-mono text-[0.75rem] text-dim">esc</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-1.5">
              {results.length === 0 && <li className="px-3 py-6 text-center font-mono text-sm text-dim">No matches. Try a broader search.</li>}
              {results.map((r, i) => {
                const Icon = icons[r.type]
                return (
                  <li key={r.url}>
                    <button onMouseEnter={() => setSel(i)} onClick={() => go(r)}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left transition ${i === sel ? 'bg-ink-3' : ''}`}>
                      <Icon className={`size-4 shrink-0 ${i === sel ? 'text-[var(--accent)]' : 'text-dim'}`} strokeWidth={1.5} />
                      <span className="flex-1 truncate text-sm text-paper">{r.title}</span>
                      <span className="hidden truncate font-mono text-[0.75rem] uppercase tracking-wider text-dim sm:block">{r.meta}</span>
                      {i === sel && <CornerDownLeft className="size-3.5 text-dim" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
