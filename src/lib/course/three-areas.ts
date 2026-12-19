/**
 * The three areas of Git (working directory, staging area/index, repository/HEAD) for a few files,
 * and the exact text `git status` and `git commit` print. Checked line for line against real git 2.53
 * (scripts/course-checks/fixtures/git.json).
 *
 * A file's content is modelled as a list of lines; `null` = the file doesn't exist in that area.
 */

export type Lines = string[] | null
export type FileState = { head: Lines; index: Lines; work: Lines }
export type Areas = { files: Record<string, FileState>; commits: string[]; edits: number }
export type Op =
  | { op: 'edit'; file: string } | { op: 'new'; file: string } | { op: 'add'; file: string }
  | { op: 'restore-staged'; file: string } | { op: 'restore'; file: string } | { op: 'commit'; message?: string }
export type Result = { state: Areas; command: string; output: string; ok: boolean }

const same = (a: Lines, b: Lines) => a === b || (!!a && !!b && a.length === b.length && a.every((l, i) => l === b[i]))
const sortedNames = (files: Record<string, FileState>) => Object.keys(files).sort() // byte order, as git does ('R' < 'a')

export function initial(): Areas {
  const app = ['console.log("v1")']
  const readme = ['# app']
  return {
    files: { 'app.js': { head: app, index: app, work: app }, 'README.md': { head: readme, index: readme, work: readme } },
    commits: ['init'],
    edits: 0,
  }
}

const staged = (f: FileState) => !same(f.index, f.head)
const unstaged = (f: FileState) => f.index !== null && !same(f.work, f.index)
const untracked = (f: FileState) => f.index === null && f.work !== null
const label = (f: FileState) => (f.head === null ? 'new file:   ' : 'modified:   ')

/** exactly what `git status` prints on branch main with no upstream */
export function status(a: Areas): string {
  const names = sortedNames(a.files)
  const s = names.filter((n) => staged(a.files[n]))
  const u = names.filter((n) => unstaged(a.files[n]))
  const t = names.filter((n) => untracked(a.files[n]))
  let out = 'On branch main\n'
  if (s.length) {
    out += 'Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n'
    out += s.map((n) => `\t${label(a.files[n])}${n}\n`).join('') + '\n'
  }
  if (u.length) {
    out += 'Changes not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n'
    out += u.map((n) => `\tmodified:   ${n}\n`).join('') + '\n'
  }
  if (t.length) {
    out += 'Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n'
    out += t.map((n) => `\t${n}\n`).join('') + '\n'
  }
  if (!s.length) {
    if (u.length) out += 'no changes added to commit (use "git add" and/or "git commit -a")\n'
    else if (t.length) out += 'nothing added to commit but untracked files present (use "git add" to track)\n'
    else out += 'nothing to commit, working tree clean\n'
  }
  return out
}

/** what `git status --short` prints: XY path, X = staging area vs HEAD, Y = working directory vs staging area */
export function shortStatus(a: Areas): string {
  return sortedNames(a.files).map((n) => {
    const f = a.files[n]
    if (untracked(f)) return `?? ${n}\n`
    const x = staged(f) ? (f.head === null ? 'A' : 'M') : ' '
    const y = unstaged(f) ? 'M' : ' '
    return x === ' ' && y === ' ' ? '' : `${x}${y} ${n}\n`
  }).join('')
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
const SHORT_IDS = ['3f9c2ab', 'b57e0d9', '58c1a2f', 'd41f7c0', '0e6b93a', '72ad5e1', 'f19c4b8', '2b7e6d3']

export function apply(a: Areas, o: Op): Result {
  const files = { ...a.files }
  const f = 'file' in o ? files[o.file] : undefined
  switch (o.op) {
    case 'edit': {
      if (!f || !f.work) return { state: a, command: '', output: '', ok: false }
      const edits = a.edits + 1
      files[o.file] = { ...f, work: [...f.work, `// edit ${edits}`] }
      return { state: { ...a, files, edits }, command: `echo '// edit ${edits}' >> ${o.file}`, output: '', ok: true }
    }
    case 'new': {
      if (f) return { state: a, command: '', output: '', ok: false }
      files[o.file] = { head: null, index: null, work: ['todo'] }
      return { state: { ...a, files }, command: `echo todo > ${o.file}`, output: '', ok: true }
    }
    case 'add': {
      if (!f) return { state: a, command: `git add ${o.file}`, output: `fatal: pathspec '${o.file}' did not match any files\n`, ok: false }
      files[o.file] = { ...f, index: f.work }
      return { state: { ...a, files }, command: `git add ${o.file}`, output: '', ok: true }
    }
    case 'restore-staged': {
      if (!f) return { state: a, command: '', output: '', ok: false }
      files[o.file] = { ...f, index: f.head }
      return { state: { ...a, files }, command: `git restore --staged ${o.file}`, output: '', ok: true }
    }
    case 'restore': {
      if (!f || f.index === null) return { state: a, command: `git restore ${o.file}`, output: `error: pathspec '${o.file}' did not match any file(s) known to git\n`, ok: false }
      files[o.file] = { ...f, work: f.index }
      return { state: { ...a, files }, command: `git restore ${o.file}`, output: '', ok: true }
    }
    case 'commit': {
      const msg = o.message ?? 'update'
      const command = `git commit -m "${msg}"`
      const names = sortedNames(a.files).filter((n) => staged(a.files[n]))
      if (!names.length) return { state: a, command, output: status(a), ok: false } // git prints the status and exits 1
      let ins = 0
      const creates: string[] = []
      for (const n of names) {
        const x = a.files[n]
        ins += (x.index?.length ?? 0) - (x.head?.length ?? 0) // the model only ever appends lines
        if (x.head === null) creates.push(` create mode 100644 ${n}\n`)
        files[n] = { ...x, head: x.index }
      }
      const id = SHORT_IDS[(a.commits.length - 1) % SHORT_IDS.length]
      const output = `[main ${id}] ${msg}\n ${plural(names.length, 'file')} changed, ${plural(ins, 'insertion')}(+)\n${creates.join('')}`
      return { state: { ...a, files, commits: [...a.commits, msg] }, command, output, ok: true }
    }
  }
}

/** parse the fixture vocabulary ('edit app.js', 'commit'…) */
export function parseOp(step: string): Op {
  const [op, file] = step.split(' ')
  return op === 'commit' ? { op: 'commit' } : ({ op, file } as Op)
}
