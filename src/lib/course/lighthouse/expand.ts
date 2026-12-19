/**
 * Post 02: what bash does to a command line before the program runs, for one simple command.
 * Order as in bash(1) EXPANSION: brace → tilde → parameter → word splitting → pathname (glob) → quote removal.
 * Checked against real bash 5.3 (LC_ALL=C) in scripts/course-checks/expand.test.mjs.
 */

export const HOME = '/home/agent'
/** The folder the widget pretends you're in (it is $HOME). Directories end with '/'. */
export const FILES = [
  '-', '.bash_history', '.hidden', 'access.log', 'error.log', 'evidence/', 'evidence/.notes', 'evidence/dump.bin',
  'evidence/staff.csv', 'my file.txt', 'notes.txt', 'report-1.txt', 'report-10.txt', 'report-2.txt', 'welcome.txt',
]
export const VARS: Record<string, string> = { HOME, USER: 'agent', NAME: 'my file.txt', P: '*.log', EMPTY: '' }

type Ch = { c: string; q: boolean } // q: quoted, i.e. not special for globbing / splitting
type Part = { kind: 'lit'; chars: Ch[] } | { kind: 'var'; name: string; dq: boolean }
export type Step = { name: string; words: string[] }
export type Result =
  | { ok: true; argv: string[]; steps: Step[]; notes: string[] }
  | { ok: false; error: string }

const SPECIAL = /[|;&<>()`]/

function tokenize(src: string): { words: Part[][] } | { error: string } {
  const words: Part[][] = []
  let cur: Part[] | null = null
  const lit = (c: string, q: boolean) => {
    cur ??= []
    const last = cur.at(-1)
    if (last?.kind === 'lit') last.chars.push({ c, q })
    else cur.push({ kind: 'lit', chars: [{ c, q }] })
  }
  const readVar = (i: number, dq: boolean): number => {
    // src[i] === '$'
    let j = i + 1
    let name = ''
    if (src[j] === '{') {
      const end = src.indexOf('}', j)
      if (end < 0) throw new Error('bad substitution: a ${ without its }')
      name = src.slice(j + 1, end)
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw new Error(`this demo only knows plain variables like \${NAME}`)
      j = end + 1
    } else {
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j]) && !(name === '' && /[0-9]/.test(src[j]))) name += src[j++]
      if (src[j] === '(') throw new Error('command substitution $( … ) is not in this demo')
      if (!name) { lit('$', dq); return i + 1 }
    }
    cur ??= []
    cur.push({ kind: 'var', name, dq })
    return j
  }
  try {
    let i = 0
    while (i < src.length) {
      const c = src[i]
      if (c === ' ' || c === '\t') { if (cur) { words.push(cur); cur = null } i++; continue }
      if (c === "'") {
        const end = src.indexOf("'", i + 1)
        if (end < 0) return { error: "unclosed ' quote: bash would show a > prompt and wait for the rest" }
        cur ??= []
        if (end === i + 1) lit('', true)
        for (const ch of src.slice(i + 1, end)) lit(ch, true)
        i = end + 1; continue
      }
      if (c === '"') {
        let j = i + 1
        cur ??= []
        lit('', true)
        for (;;) {
          if (j >= src.length) return { error: 'unclosed " quote: bash would show a > prompt and wait for the rest' }
          const d = src[j]
          if (d === '"') { j++; break }
          if (d === '\\' && j + 1 < src.length && '$`"\\'.includes(src[j + 1])) { lit(src[j + 1], true); j += 2; continue }
          if (d === '$') { j = readVar(j, true); continue }
          if (d === '`') return { error: 'command substitution is not in this demo' }
          lit(d, true); j++
        }
        i = j; continue
      }
      if (c === '\\') { if (i + 1 < src.length) lit(src[i + 1], true); i += 2; continue }
      if (c === '$') { i = readVar(i, false); continue }
      if (SPECIAL.test(c)) return { error: `"${c}" is a shell operator (pipes and redirections are part 04): this demo takes one simple command` }
      lit(c, false); i++
    }
  } catch (e) { return { error: (e as Error).message } }
  if (cur) words.push(cur)
  // drop the empty marker chars we pushed for "" / ''
  return { words: words.map((w) => w.map((p) => (p.kind === 'lit' ? { ...p, chars: p.chars } : p))) }
}

const show = (chars: Ch[]) => chars.map((x) => x.c).join('')
function partsText(w: Part[]): string {
  return w.map((p) => (p.kind === 'var' ? (p.dq ? `"$${p.name}"` : `$${p.name}`) : p.chars.map((x) => (x.q && /[ *?[\]{}~$]/.test(x.c) ? `\\${x.c}` : x.c)).join(''))).join('')
}

// ---------- brace expansion (unquoted, inside one literal part, not nested) ----------
function braces(w: Part[]): Part[][] {
  for (let pi = 0; pi < w.length; pi++) {
    const p = w[pi]
    if (p.kind !== 'lit') continue
    const cs = p.chars
    for (let a = 0; a < cs.length; a++) {
      if (cs[a].c !== '{' || cs[a].q) continue
      const b = cs.findIndex((x, k) => k > a && x.c === '}' && !x.q)
      if (b < 0) break
      const inner = cs.slice(a + 1, b)
      if (inner.some((x) => x.c === '{')) continue
      const text = show(inner)
      let alts: Ch[][] | null = null
      const range = /^(-?\d+)\.\.(-?\d+)$/.exec(text) ?? /^([a-zA-Z])\.\.([a-zA-Z])$/.exec(text)
      if (range && inner.every((x) => !x.q)) {
        const num = /\d/.test(range[1])
        const s = num ? +range[1] : range[1].charCodeAt(0), e = num ? +range[2] : range[2].charCodeAt(0)
        const step = s <= e ? 1 : -1
        alts = []
        for (let v = s; step > 0 ? v <= e : v >= e; v += step) alts.push([...(num ? String(v) : String.fromCharCode(v))].map((c) => ({ c, q: true })))
      } else if (inner.some((x) => x.c === ',' && !x.q)) {
        alts = [[]]
        for (const x of inner) { if (x.c === ',' && !x.q) alts.push([]); else alts.at(-1)!.push(x) }
      }
      if (!alts) continue
      return alts.flatMap((alt) => braces([...w.slice(0, pi), { kind: 'lit', chars: [...cs.slice(0, a), ...alt, ...cs.slice(b + 1)] }, ...w.slice(pi + 1)]))
    }
  }
  return [w]
}

// ---------- globbing ----------
function matchSeg(pat: Ch[], name: string): boolean {
  if (name.startsWith('.') && !(pat[0]?.c === '.' )) return false
  const rec = (pi: number, ni: number): boolean => {
    if (pi === pat.length) return ni === name.length
    const p = pat[pi]
    if (!p.q && p.c === '*') { for (let k = ni; k <= name.length; k++) if (rec(pi + 1, k)) return true; return false }
    if (ni >= name.length) return false
    if (!p.q && p.c === '?') return rec(pi + 1, ni + 1)
    if (!p.q && p.c === '[') {
      let j = pi + 1
      let neg = false
      if (pat[j] && !pat[j].q && (pat[j].c === '!' || pat[j].c === '^')) { neg = true; j++ }
      const set: Ch[] = []
      if (pat[j]?.c === ']') { set.push(pat[j]); j++ }
      while (j < pat.length && !(pat[j].c === ']' && !pat[j].q)) set.push(pat[j++])
      if (j < pat.length) {
        let hit = false
        for (let k = 0; k < set.length; k++) {
          if (set[k + 1]?.c === '-' && set[k + 2] && !set[k + 1].q) { if (name[ni] >= set[k].c && name[ni] <= set[k + 2].c) hit = true; k += 2 }
          else if (set[k].c === name[ni]) hit = true
        }
        return hit !== neg && rec(j + 1, ni + 1)
      }
      // no closing ]: a literal [
    }
    return p.c === name[ni] && rec(pi + 1, ni + 1)
  }
  return rec(0, 0)
}
const isGlob = (chars: Ch[]) => chars.some((x) => !x.q && (x.c === '*' || x.c === '?' || (x.c === '[' && chars.some((y) => y.c === ']' && !y.q))))

/** Paths in FILES (relative to $HOME) matching the pattern, sorted as LC_ALL=C. Absolute patterns only work under $HOME. */
export function glob(pat: Ch[]): string[] {
  const text = show(pat)
  let prefix = ''
  let rel = pat
  if (text.startsWith(HOME + '/')) { prefix = HOME + '/'; rel = pat.slice(HOME.length + 1) } else if (text.startsWith('/')) return []
  const segs: Ch[][] = [[]]
  for (const x of rel) { if (x.c === '/') segs.push([]); else segs.at(-1)!.push(x) }
  let found: string[] = ['']
  segs.forEach((seg, i) => {
    const last = i === segs.length - 1
    const next: string[] = []
    for (const base of found) {
      if (last && seg.length === 0) { if (FILES.includes(base)) next.push(base); continue } // trailing slash: directories only
      const kids = FILES.filter((f) => f.startsWith(base) && f !== base && !f.slice(base.length).replace(/\/$/, '').includes('/'))
      for (const k of kids) {
        const name = k.slice(base.length).replace(/\/$/, '')
        if (isGlob(seg) ? matchSeg(seg, name) : show(seg) === name) next.push(last || !k.endsWith('/') ? k : k)
      }
    }
    found = next.filter((f) => last || f.endsWith('/'))
  })
  return found.map((f) => prefix + (text.endsWith('/') ? f : f.replace(/\/$/, ''))).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
}

export function expand(src: string, vars: Record<string, string> = VARS): Result {
  const t = tokenize(src.trim())
  if ('error' in t) return { ok: false, error: t.error }
  if (!t.words.length) return { ok: false, error: 'type a command' }
  const notes = new Set<string>()
  const steps: Step[] = []

  // 1. brace
  const braced = t.words.flatMap(braces)
  if (braced.length !== t.words.length) notes.add('Braces made several words out of one, before anything else.')
  steps.push({ name: 'split into words', words: t.words.map(partsText) })
  steps.push({ name: 'brace expansion', words: braced.map(partsText) })

  // 2–4. tilde, variables, word splitting → fields of Ch
  const fields: Ch[][] = []
  // a quote leaves an empty quoted marker char, so "" survives as an (empty) argument; a field with no chars at all vanishes
  for (const w of braced) {
    let cur: Ch[] = []
    const out: Ch[][] = []
    w.forEach((p, pi) => {
      if (p.kind === 'lit') {
        let chars = p.chars
        if (pi === 0 && chars[0] && !chars[0].q && chars[0].c === '~' && (chars.length === 1 || chars[1].c === '/')) {
          chars = [...[...vars.HOME].map((c) => ({ c, q: true })), ...chars.slice(1)]
          notes.add('~ became your home folder.')
        }
        cur.push(...chars)
        return
      }
      const val = vars[p.name]
      if (val === undefined) notes.add(`$${p.name} isn't set, so it became nothing.`)
      else if (val === '') notes.add(`$${p.name} is empty${p.dq ? ', but the double quotes keep an empty argument' : ', so it disappeared'}.`)
      if (p.dq) { cur.push({ c: '', q: true }, ...[...(val ?? '')].map((c) => ({ c, q: true }))); return }
      const v = val ?? ''
      if (v.trim() === '') return
      const pieces = v.split(/[ \t\n]+/)
      if (pieces.filter(Boolean).length > 1) notes.add(`$${p.name} contains a space and wasn't in double quotes, so it was split into separate words.`)
      pieces.forEach((piece, i) => {
        if (i > 0) { out.push(cur); cur = [] }
        for (const c of piece) cur.push({ c, q: false })
      })
    })
    out.push(cur)
    fields.push(...out.filter((f) => f.length > 0))
  }
  const shown = (f: Ch[]) => f.map((x) => (x.q && /[*?[\]]/.test(x.c) ? `\\${x.c}` : x.c)).join('')
  steps.push({ name: 'tilde, variables, word splitting', words: fields.map(shown) })

  // 5. globbing
  const argv: string[] = []
  for (const raw of fields) {
    const f = raw.filter((x) => x.c !== '')
    if (isGlob(f)) {
      const m = glob(f)
      if (m.length) { argv.push(...m); notes.add(`${show(f)} matched ${m.length} name${m.length > 1 ? 's' : ''}: the program receives the names, never the pattern.`) }
      else { argv.push(show(f)); notes.add(`Nothing matches ${show(f)}, so bash passes the pattern as it is.`) }
    } else argv.push(show(f))
  }
  steps.push({ name: 'wildcards, then quote removal', words: argv })
  if (argv.some((a) => a.startsWith('-') && a !== argv[0])) notes.add('An argument starts with a dash: most programs will read it as an option, and a lone - usually means "read the keyboard". For a file literally called -, write ./- (cat -- - still reads the keyboard: -- ends options, but - alone still means standard input).')
  if (!argv.length) return { ok: false, error: 'everything expanded to nothing: bash has no command to run' }
  return { ok: true, argv, steps, notes: [...notes] }
}
