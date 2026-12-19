/**
 * Your clone and the shared repository on GitHub, with a teammate pushing to it. Models the four places
 * (working directory, your branch `main`, your remote-tracking branch `origin/main`, the remote's `main`)
 * and prints what real git 2.53 prints (checked against scripts/course-checks/fixtures/git.json).
 */

export type RCommit = { id: string; msg: string; parents: string[]; file?: string; by: 'me' | 'mate' }
export type Remotes = { commits: RCommit[]; main: string; originMain: string; remote: string; k: number }
export type RStep = { state: Remotes; command: string; output: string; ok: boolean; who: 'me' | 'mate'; note?: string }

export const URL = 'https://github.com/agent/git-quest.git'
const FROM = URL.replace(/\.git$/, '')
const IDS = ['a1f3c9e', '7b2d4e8', 'c90e1f3', '4e6a0b2', 'f2c8d71', '0d9b3a6', '86e1c4f', 'b3a7f20', '5c0e9d1', 'e4f6a83',
  '19d2b7c', '6a8c0e4', 'd7b1f35', '2e9a6c0', '9f3d8b1', '70c4e2a', 'ab5e1d9', '3d7f0c6', 'c1a9b48', '58e2d7f']

export function initial(): Remotes {
  const c: RCommit = { id: IDS[0], msg: 'r0', parents: [], file: 'r0.txt', by: 'me' }
  return { commits: [c], main: c.id, originMain: c.id, remote: c.id, k: 0 }
}

const byId = (s: Remotes, id: string) => s.commits.find((c) => c.id === id)!
export function ancestors(s: Remotes, id: string): Set<string> {
  const seen = new Set<string>(), stack = [id]
  while (stack.length) { const x = stack.pop()!; if (!seen.has(x)) { seen.add(x); stack.push(...byId(s, x).parents) } }
  return seen
}
const nextId = (s: Remotes) => IDS[s.commits.length % IDS.length]
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** the files in your working directory: everything in the snapshot of your `main` */
export const workingFiles = (s: Remotes) =>
  [...ancestors(s, s.main)].map((id) => byId(s, id).file).filter((f): f is string => !!f).sort()

function diffstat(s: Remotes, from: string, to: string) {
  const have = ancestors(s, from)
  const files = [...ancestors(s, to)].filter((id) => !have.has(id)).map((id) => byId(s, id).file).filter((f): f is string => !!f).sort()
  const w = Math.max(...files.map((f) => f.length))
  return files.map((f) => ` ${f.padEnd(w)} | 1 +\n`).join('') + ` ${plural(files.length, 'file')} changed, ${plural(files.length, 'insertion')}(+)\n` + files.map((f) => ` create mode 100644 ${f}\n`).join('')
}

/** a teammate commits and pushes to GitHub. Your clone knows nothing about it. */
export function matePush(s: Remotes): RStep {
  const k = s.k + 1
  const c: RCommit = { id: nextId(s), msg: `t${k}`, parents: [s.remote], file: `t${k}.txt`, by: 'mate' }
  return { state: { ...s, k, commits: [...s.commits, c], remote: c.id }, who: 'mate', command: 'git push', ok: true, output: `To ${URL}\n   ${s.remote}..${c.id}  main -> main\n` }
}

export function commit(s: Remotes): RStep {
  const k = s.k + 1
  const c: RCommit = { id: nextId(s), msg: `m${k}`, parents: [s.main], file: `m${k}.txt`, by: 'me' }
  return { state: { ...s, k, commits: [...s.commits, c], main: c.id }, who: 'me', command: `git commit -m "m${k}"`, ok: true, output: `[main ${c.id}] m${k}\n 1 file changed, 1 insertion(+)\n create mode 100644 m${k}.txt\n` }
}

export function fetch(s: Remotes): RStep {
  if (s.originMain === s.remote) return { state: s, who: 'me', command: 'git fetch', ok: true, output: '' }
  return {
    state: { ...s, originMain: s.remote }, who: 'me', command: 'git fetch', ok: true,
    output: `From ${FROM}\n   ${s.originMain}..${s.remote}  main       -> origin/main\n`,
    note: 'Only origin/main moved. Your branch and your files are exactly as they were.',
  }
}

export function merge(s: Remotes, command = 'git merge origin/main'): RStep {
  const ours = s.main, theirs = s.originMain
  if (ancestors(s, ours).has(theirs)) return { state: s, who: 'me', command, ok: true, output: 'Already up to date.\n' }
  if (ancestors(s, theirs).has(ours)) {
    return { state: { ...s, main: theirs }, who: 'me', command, ok: true, output: `Updating ${ours}..${theirs}\nFast-forward\n${diffstat(s, ours, theirs)}`, note: 'Fast-forward: your main slid to origin/main.' }
  }
  const c: RCommit = { id: nextId(s), msg: "Merge remote-tracking branch 'origin/main'", parents: [ours, theirs], by: 'me' }
  return { state: { ...s, commits: [...s.commits, c], main: c.id }, who: 'me', command, ok: true, output: `Merge made by the 'ort' strategy.\n${diffstat(s, ours, theirs)}`, note: 'Both sides had new commits: a merge commit joins them.' }
}

/** pull = fetch + merge (with pull.rebase false) */
export function pull(s: Remotes): RStep {
  const f = fetch(s)
  const m = merge(f.state, 'git pull')
  return { ...m, command: 'git pull', output: f.output + m.output }
}

export function push(s: Remotes): RStep {
  const command = 'git push'
  if (s.main === s.remote) return { state: { ...s, originMain: s.remote }, who: 'me', command, ok: true, output: 'Everything up-to-date\n' }
  if (ancestors(s, s.main).has(s.remote)) {
    return { state: { ...s, remote: s.main, originMain: s.main }, who: 'me', command, ok: true, output: `To ${URL}\n   ${s.remote}..${s.main}  main -> main\n` }
  }
  // rejected: GitHub's main has commits you don't have. Two wordings, depending on whether you fetched them.
  const known = ancestors(s, s.main).has(s.remote) || ancestors(s, s.originMain).has(s.remote)
  const head = `To ${URL}\n ! [rejected]        main -> main (${known ? 'non-fast-forward' : 'fetch first'})\nerror: failed to push some refs to '${URL}'\n`
  const hint = known
    ? "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.\n"
    : "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.\n"
  return { state: s, who: 'me', command, ok: false, output: head + hint + "hint: See the 'Note about fast-forwards' in 'git push --help' for details.\n", note: 'Rejected: accepting your push would throw away your teammate\'s commit.' }
}

/** git status -sb: compared with origin/main, i.e. with what you knew at your last fetch */
export function statusSb(s: Remotes): string {
  const mine = ancestors(s, s.main), theirs = ancestors(s, s.originMain)
  const ahead = [...mine].filter((x) => !theirs.has(x)).length
  const behind = [...theirs].filter((x) => !mine.has(x)).length
  const parts = [ahead && `ahead ${ahead}`, behind && `behind ${behind}`].filter(Boolean)
  return `## main...origin/main${parts.length ? ` [${parts.join(', ')}]` : ''}\n`
}

export function run(s: Remotes, op: string): RStep {
  switch (op) {
    case 'mate': return matePush(s)
    case 'commit': return commit(s)
    case 'fetch': return fetch(s)
    case 'merge': return merge(s)
    case 'pull': return pull(s)
    case 'push': return push(s)
    default: return { state: s, who: 'me', command: 'git status -sb', ok: true, output: statusSb(s) }
  }
}
