/** Post 05: permission bits ↔ octal ↔ ls -l string, and symbolic chmod. Checked against real chmod + stat in perms.test.mjs. */
export type Mode = number // 0..0o7777

export const toOctal = (m: Mode) => (m & 0o7777).toString(8).padStart(m > 0o777 ? 4 : 3, '0')

/** The 9 characters after the type letter in ls -l (s/S, s/S, t/T for the special bits). */
export function toLs(m: Mode): string {
  const c = (bit: number, ch: string) => (m & bit ? ch : '-')
  let s = c(0o400, 'r') + c(0o200, 'w') + (m & 0o4000 ? (m & 0o100 ? 's' : 'S') : c(0o100, 'x'))
  s += c(0o40, 'r') + c(0o20, 'w') + (m & 0o2000 ? (m & 0o10 ? 's' : 'S') : c(0o10, 'x'))
  s += c(0o4, 'r') + c(0o2, 'w') + (m & 0o1000 ? (m & 0o1 ? 't' : 'T') : c(0o1, 'x'))
  return s
}

/** Apply a chmod argument: octal ("640", "4755") or symbolic ("u+x", "go-w", "a=r", "+x", "u=rwx,g=rx,o="). umask 022 for bare +/-/=. */
export function chmod(m: Mode, arg: string, umask = 0o022): Mode | { error: string } {
  if (/^[0-7]{1,4}$/.test(arg)) return parseInt(arg, 8)
  let cur = m
  for (const clause of arg.split(',')) {
    const mm = /^([ugoa]*)([-+=])([rwxXst]*)$/.exec(clause)
    if (!mm) return { error: `chmod: invalid mode: '${arg}'` }
    const [, who0, op, perms] = mm
    const who = who0 === '' ? 'a' : who0
    const users = new Set(who.includes('a') ? ['u', 'g', 'o'] : who.split(''))
    let bits = 0
    for (const p of perms) {
      for (const u of users) {
        const sh = u === 'u' ? 6 : u === 'g' ? 3 : 0
        if (p === 'r') bits |= 4 << sh
        if (p === 'w') bits |= 2 << sh
        if (p === 'x') bits |= 1 << sh
        if (p === 'X' && (cur & 0o111)) bits |= 1 << sh
        if (p === 's' && u === 'u') bits |= 0o4000
        if (p === 's' && u === 'g') bits |= 0o2000
      }
      if (p === 't' && (users.has('o') || who0 === '')) bits |= 0o1000
    }
    const mask = who0 === '' ? ~umask & 0o7777 | 0o7000 : 0o7777
    const affected = [...users].reduce((a, u) => a | (u === 'u' ? 0o4700 : u === 'g' ? 0o2070 : 0o1007), 0)
    if (op === '+') cur |= bits & mask
    if (op === '-') cur &= ~(bits & mask)
    if (op === '=') cur = (cur & ~affected) | (bits & mask)
  }
  return cur & 0o7777
}

// ---------- directory permissions (deck slide 50) ----------
export const DIR_OPS = {
  ls: 'ls case',
  cd: 'cd case',
  cat: 'cat case/notes.txt',
  touch: 'touch case/new.txt',
  rm: 'rm case/notes.txt',
} as const
export type DirOp = keyof typeof DIR_OPS
export type Who = 'owner' | 'group' | 'other'

/** What one rwx triple on a folder allows. notes.txt inside is mode 644. Returns the real messages GNU tools print. */
export function dirOp(bits: number /* 0..7 for the class that applies */, op: DirOp): { ok: boolean; out: string; why: string } {
  const r = !!(bits & 4), w = !!(bits & 2), x = !!(bits & 1)
  switch (op) {
    case 'ls':
      if (!r) return { ok: false, out: "ls: cannot open directory 'case': Permission denied", why: 'Listing names needs r on the folder.' }
      return { ok: true, out: 'notes.txt', why: x ? 'r lets you read the list of names.' : 'r alone gives the names, but without x nothing inside can be reached: ls -l would fail on every entry.' }
    case 'cd':
      return x ? { ok: true, out: '', why: 'Entering a folder needs x.' } : { ok: false, out: 'bash: cd: case: Permission denied', why: 'Entering a folder needs x; r is not enough.' }
    case 'cat':
      return x ? { ok: true, out: 'case notes', why: 'Reaching a file needs x on every folder on the path (then r on the file itself).' } : { ok: false, out: 'cat: case/notes.txt: Permission denied', why: 'Without x on the folder, you can\'t reach anything inside, even a file you could read.' }
    case 'touch':
      return w && x ? { ok: true, out: '', why: 'Creating an entry needs w and x on the folder.' } : { ok: false, out: "touch: cannot touch 'case/new.txt': Permission denied", why: w ? 'w without x is useless: you can\'t reach inside to change the list.' : 'Creating a file adds a name to the folder: it needs w on the folder.' }
    case 'rm':
      return w && x ? { ok: true, out: '', why: 'Deleting removes a name from the folder: w and x on the folder are enough, whatever the file\'s own permissions (unless the sticky bit is set).' } : { ok: false, out: `rm: cannot remove 'case/notes.txt': Permission denied`, why: 'Deleting changes the folder, not the file: it needs w and x on the folder.' }
  }
}
/** Which triple applies: the first class you belong to, owner before group before other (never the most permissive). */
export const classBits = (mode: number, who: Who) => (who === 'owner' ? (mode >> 6) & 7 : who === 'group' ? (mode >> 3) & 7 : mode & 7)
