/** Post 06: read a crontab line (crontab(5)): describe it, and list the next runs from a fixed time. */
export type Parsed = { ok: true; special?: string; fields: number[][]; restricted: { dom: boolean; dow: boolean }; user?: string; command: string } | { ok: false; error: string }

const RANGES: [number, number][] = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]]
const NAMES: Record<number, string[]> = {
  3: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
  4: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
}
const SPECIAL: Record<string, string> = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' }

function field(src: string, i: number): number[] | string {
  const [lo, hi] = RANGES[i]
  const val = (t: string) => {
    const k = NAMES[i]?.indexOf(t.toLowerCase()) ?? -1
    if (k >= 0) return i === 3 ? k + 1 : k
    if (!/^\d+$/.test(t)) return NaN
    return +t
  }
  const set = new Set<number>()
  for (const part of src.split(',')) {
    const m = /^(\*|[a-z0-9]+(?:-[a-z0-9]+)?)(?:\/(\d+))?$/i.exec(part)
    if (!m) return `can't read "${part}"`
    let a = lo, b = hi
    if (m[1] !== '*') {
      const [x, y] = m[1].split('-')
      a = val(x); b = y === undefined ? (m[2] ? hi : a) : val(y)
      if (Number.isNaN(a) || Number.isNaN(b)) return `can't read "${part}"`
    }
    if (a < lo || b > hi || a > b) return `"${part}" is outside ${lo}–${hi}`
    const step = m[2] ? +m[2] : 1
    if (step < 1) return `bad step in "${part}"`
    for (let v = a; v <= b; v += step) set.add(i === 4 && v === 7 ? 0 : v)
  }
  return [...set].sort((x, y) => x - y)
}

/** Parse a user crontab line, or a system one (/etc/crontab, /etc/cron.d) with a user field when `system` is true. */
export function parse(line: string, system = false): Parsed {
  const t = line.trim()
  if (!t) return { ok: false, error: 'type a crontab line' }
  if (t.startsWith('#')) return { ok: false, error: 'a comment: cron ignores it' }
  if (/^[A-Z_]+=/.test(t)) return { ok: false, error: 'a variable line (like SHELL=/bin/bash): it sets the environment for the jobs below it' }
  let words = t.split(/\s+/)
  let special: string | undefined
  if (words[0].startsWith('@')) {
    if (words[0] === '@reboot') { const user = system ? words[1] : undefined; return { ok: true, special: '@reboot', fields: [], restricted: { dom: false, dow: false }, user, command: words.slice(system ? 2 : 1).join(' ') } }
    const exp = SPECIAL[words[0]]
    if (!exp) return { ok: false, error: `unknown shortcut ${words[0]}` }
    special = words[0]
    words = [...exp.split(' '), ...words.slice(1)]
  }
  if (words.length < 6 + (system ? 1 : 0)) return { ok: false, error: system ? 'five time fields, then a user, then a command' : 'five time fields, then a command' }
  const fields: number[][] = []
  for (let i = 0; i < 5; i++) { const f = field(words[i], i); if (typeof f === 'string') return { ok: false, error: `${['minute', 'hour', 'day of month', 'month', 'day of week'][i]}: ${f}` }; fields.push(f) }
  return { ok: true, special, fields, restricted: { dom: words[2] !== '*', dow: words[4] !== '*' }, user: system ? words[5] : undefined, command: words.slice(system ? 6 : 5).join(' ') }
}

/** Does the job run at this minute? Day of month and day of week are OR-ed when both are restricted (crontab(5)). */
export function matches(p: Extract<Parsed, { ok: true }>, d: Date): boolean {
  const [mi, h, dom, mon, dow] = p.fields
  if (!mi.includes(d.getMinutes()) || !h.includes(d.getHours()) || !mon.includes(d.getMonth() + 1)) return false
  const a = dom.includes(d.getDate()), b = dow.includes(d.getDay())
  return p.restricted.dom && p.restricted.dow ? a || b : a && b
}

export function nextRuns(p: Extract<Parsed, { ok: true }>, from: Date, n = 3): Date[] {
  if (p.special === '@reboot') return []
  const out: Date[] = []
  const d = new Date(from.getTime())
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() + 1)
  for (let i = 0; i < 60 * 24 * 366 * 5 && out.length < n; i++) { if (matches(p, d)) out.push(new Date(d.getTime())); d.setMinutes(d.getMinutes() + 1) }
  return out
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const every = (xs: number[], lo: number, hi: number) => xs.length === hi - lo + 1
const stepOf = (xs: number[], lo: number, hi: number) => {
  if (xs.length < 2 || xs[0] !== lo) return 0
  const s = xs[1] - xs[0]
  return xs.every((v, i) => v === lo + i * s) && xs.at(-1)! + s > hi ? s : 0
}
const pad = (n: number) => String(n).padStart(2, '0')

export function describe(p: Extract<Parsed, { ok: true }>): string {
  if (p.special === '@reboot') return 'Once, every time the machine boots.'
  const [mi, h, dom, mon, dow] = p.fields
  let when: string
  if (every(mi, 0, 59) && every(h, 0, 23)) when = 'Every minute'
  else if (stepOf(mi, 0, 59) && every(h, 0, 23)) when = `Every ${stepOf(mi, 0, 59)} minutes`
  else if (every(h, 0, 23)) when = `Every hour at minute ${list(mi.map(String))}`
  else if (stepOf(h, 0, 23) && mi.length === 1) when = `Every ${stepOf(h, 0, 23)} hours at minute ${mi[0]}`
  else if (mi.length * h.length <= 6) when = `At ${list(h.flatMap((x) => mi.map((m) => `${pad(x)}:${pad(m)}`)))}`
  else when = `At minute ${list(mi.map(String))} of hour ${list(h.map(String))}`
  const days: string[] = []
  if (p.restricted.dom) days.push(`on day ${list(dom.map(String))} of the month`)
  if (p.restricted.dow) days.push(every(dow, 1, 5) && dow.length === 5 && !dow.includes(0) && !dow.includes(6) ? 'on weekdays' : `on ${list(dow.map((x) => DAYS[x]))}`)
  let s = when + (days.length ? ' ' + days.join(' or ') : ', every day')
  if (!every(mon, 1, 12)) s += `, in ${list(mon.map((x) => MONTHS[x - 1]))}`
  if (p.restricted.dom && p.restricted.dow) s += ' (either one is enough: cron ORs the two day fields)'
  return s + '.'
}
