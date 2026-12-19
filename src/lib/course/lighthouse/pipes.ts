/**
 * Post 04: a small synthetic access log (documentation IP ranges only), the handful of tools the pipeline widget
 * offers, and how redirections wire file descriptors. Checked against real bash + coreutils (LC_ALL=C) in pipes.test.mjs.
 */

// ---------- the log ----------
function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const PAGES = ['/', '/index.html', '/about', '/login', '/products', '/static/app.js', '/static/style.css', '/images/logo.png', '/api/v1/status', '/favicon.ico']
const ADMIN = ['/admin', '/admin/login', '/admin/config.php', '/admin/users', '/admin/backup.zip', '/admin/.env']
const UAS = ['Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0']
const BAD = ['sqlmap/1.8.4#stable (https://sqlmap.org)', 'curl/8.5.0', 'Nikto/2.5.0']
export const ATTACKER = '203.0.113.66'
export const BUSY = '198.51.100.23'

export function makeLog(): string[] {
  const r = rng(2026)
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]
  const others = ['192.0.2.10', '192.0.2.44', '192.0.2.87', '198.51.100.7', '198.51.100.140', '203.0.113.5', '203.0.113.91', '203.0.113.200']
  const entries: { ip: string; admin: boolean }[] = []
  for (let i = 0; i < 41; i++) entries.push({ ip: ATTACKER, admin: true })
  for (let i = 0; i < 9; i++) entries.push({ ip: ATTACKER, admin: false })
  for (let i = 0; i < 150; i++) entries.push({ ip: BUSY, admin: i < 6 })
  others.forEach((ip, k) => { const n = 25 + k * 4; for (let i = 0; i < n; i++) entries.push({ ip, admin: i < 2 + (k % 4) * 6 }) })
  for (let i = entries.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [entries[i], entries[j]] = [entries[j], entries[i]] }
  let t = 22 * 3600
  return entries.map(({ ip, admin }) => {
    t += Math.floor(r() * 3)
    const ts = `25/Nov/2026:${String(Math.floor(t / 3600) % 24).padStart(2, '0')}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')} +0100`
    const path = admin ? pick(ADMIN) : pick(PAGES)
    const status = admin ? pick([401, 403, 404, 404, 200]) : pick([200, 200, 200, 200, 200, 304, 404])
    const ua = admin && ip === ATTACKER ? pick(BAD) : pick(UAS)
    return `${ip} - - [${ts}] "${admin && r() < 0.3 ? 'POST' : 'GET'} ${path} HTTP/1.1" ${status} ${120 + Math.floor(r() * 9000)} "-" "${ua}"`
  })
}

// ---------- tools (exact coreutils behaviour for these options, C locale) ----------
export const STAGES = [
  "grep ' /admin'", "grep -v ' 200 '", "cut -d' ' -f1", "cut -d' ' -f7", "cut -d' ' -f9", 'sort', 'sort -n', 'sort -rn',
  'uniq', 'uniq -c', 'head -5', 'tail -1', 'tail -3', 'wc -l',
] as const
export type Stage = (typeof STAGES)[number]

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0) // byte order = LC_ALL=C for ASCII
const lead = (s: string) => { const m = /^\s*(-?\d+(?:\.\d+)?)/.exec(s); return m ? parseFloat(m[1]) : 0 }

export function run(stage: Stage, lines: string[]): string[] {
  switch (stage) {
    case "grep ' /admin'": return lines.filter((l) => l.includes(' /admin'))
    case "grep -v ' 200 '": return lines.filter((l) => !l.includes(' 200 '))
    case "cut -d' ' -f1": return lines.map((l) => l.split(' ')[0])
    case "cut -d' ' -f7": return lines.map((l) => (l.includes(' ') ? l.split(' ')[6] ?? '' : l))
    case "cut -d' ' -f9": return lines.map((l) => (l.includes(' ') ? l.split(' ')[8] ?? '' : l))
    case 'sort': return [...lines].sort(cmp)
    case 'sort -n': return [...lines].sort((a, b) => lead(a) - lead(b) || cmp(a, b))
    case 'sort -rn': return [...lines].sort((a, b) => lead(b) - lead(a) || cmp(b, a))
    case 'uniq': return lines.filter((l, i) => i === 0 || l !== lines[i - 1])
    case 'uniq -c': {
      const out: string[] = []
      for (let i = 0; i < lines.length;) { let j = i; while (j < lines.length && lines[j] === lines[i]) j++; out.push(`${String(j - i).padStart(7)} ${lines[i]}`); i = j }
      return out
    }
    case 'head -5': return lines.slice(0, 5)
    case 'tail -1': return lines.slice(-1)
    case 'tail -3': return lines.slice(-3)
    case 'wc -l': return [String(lines.length)]
  }
}
export const pipeline = (stages: Stage[], log = makeLog()) => stages.reduce((acc, s) => run(s, acc), log)

// ---------- streams ----------
export type Dest = 'terminal' | '/dev/null' | 'out.txt' | 'out.txt (append)' | 'err.txt' | 'grep (pipe)' | 'in.txt'
export const REDIRS = ['', '> out.txt', '>> out.txt', '2> err.txt', '2>/dev/null', '> out.txt 2>&1', '2>&1 > out.txt', '&> out.txt', '| grep x', '2>&1 | grep x', '< in.txt'] as const
export type Redir = (typeof REDIRS)[number]

/** Where fd 0, 1 and 2 point once bash has applied the redirections, left to right (pipes first). */
export function wire(r: Redir): { 0: Dest; 1: Dest; 2: Dest } {
  const fd: { 0: Dest; 1: Dest; 2: Dest } = { 0: 'terminal', 1: 'terminal', 2: 'terminal' }
  if (r.includes('|')) fd[1] = 'grep (pipe)'
  const parts = r.replace(/\|.*$/, '').trim().split(/\s+(?=[0-9&]?[<>])/).filter(Boolean)
  for (const p of parts) {
    if (p === '< in.txt') fd[0] = 'in.txt'
    else if (p === '> out.txt') fd[1] = 'out.txt'
    else if (p === '>> out.txt') fd[1] = 'out.txt (append)'
    else if (p === '2> err.txt') fd[2] = 'err.txt'
    else if (p === '2>/dev/null') fd[2] = '/dev/null'
    else if (p === '2>&1') fd[2] = fd[1]
    else if (p === '&> out.txt') { fd[1] = 'out.txt'; fd[2] = 'out.txt' }
  }
  return fd
}
