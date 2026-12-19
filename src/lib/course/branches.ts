/**
 * Branches as Git really has them: a branch is a name pointing to one commit, HEAD names the current branch,
 * committing moves the current branch's name forward, merging either slides a name (fast-forward) or makes a
 * commit with two parents. Every message is the one real git 2.53 prints, checked against
 * scripts/course-checks/fixtures/git.json. Each commit adds one file f<k>.txt, as in the fixtures.
 */

export type Commit = { id: string; msg: string; parents: string[]; lane: string; file?: string }
export type Graph = { commits: Commit[]; branches: Record<string, string>; head: string; k: number }
export type Step = { state: Graph; command: string; output: string; ok: boolean; kind?: 'ff' | 'merge' | 'uptodate' }

// fixed fake short ids (deterministic: same on the server and in the browser)
const IDS = ['e7cd4cf', '31b3cc6', '034505a', 'fc9aa5c', '8a0f1c5', 'c6d23e9', '459be70', 'e7f81a2', '1d5c9b6', '90b3e4f',
  '5a7c1d8', 'ce4f027', '17f4d6a', 'a83d1b4', '6c2f8e7', 'b57e0d9', 'd41f7c0', '72ad5e1', 'f19c4b8', '2b7e6d3']

export function initial(): Graph {
  return { commits: [{ id: IDS[0], msg: 'c0', parents: [], lane: 'main', file: 'f0.txt' }], branches: { main: IDS[0] }, head: 'main', k: 0 }
}

const byId = (g: Graph, id: string) => g.commits.find((c) => c.id === id)!
export function ancestors(g: Graph, id: string): Set<string> {
  const seen = new Set<string>()
  const stack = [id]
  while (stack.length) {
    const x = stack.pop()!
    if (seen.has(x)) continue
    seen.add(x)
    stack.push(...byId(g, x).parents)
  }
  return seen
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
/** the diffstat git prints after a merge: the files the other side brings in (one new file per commit here) */
function diffstat(g: Graph, from: string, to: string): string {
  const have = ancestors(g, from)
  const files = [...ancestors(g, to)].filter((id) => !have.has(id)).map((id) => byId(g, id).file).filter((f): f is string => !!f).sort()
  const w = Math.max(...files.map((f) => f.length))
  return files.map((f) => ` ${f.padEnd(w)} | 1 +\n`).join('') +
    ` ${plural(files.length, 'file')} changed, ${plural(files.length, 'insertion')}(+)\n` +
    files.map((f) => ` create mode 100644 ${f}\n`).join('')
}

const nextId = (g: Graph) => IDS[g.commits.length % IDS.length]

export function commit(g: Graph): Step {
  const k = g.k + 1
  const id = nextId(g)
  const file = `f${k}.txt`
  const c: Commit = { id, msg: `c${k}`, parents: [g.branches[g.head]], lane: g.head, file }
  return {
    state: { ...g, k, commits: [...g.commits, c], branches: { ...g.branches, [g.head]: id } },
    command: `git commit -m "c${k}"`, ok: true,
    output: `[${g.head} ${id}] c${k}\n 1 file changed, 1 insertion(+)\n create mode 100644 ${file}\n`,
  }
}

export function branch(g: Graph, name: string): Step {
  const command = `git branch ${name}`
  if (name in g.branches) return { state: g, command, ok: false, output: `fatal: a branch named '${name}' already exists\n` }
  return { state: { ...g, branches: { ...g.branches, [name]: g.branches[g.head] } }, command, ok: true, output: '' }
}

export function switchTo(g: Graph, name: string, create = false): Step {
  const command = `git switch ${create ? '-c ' : ''}${name}`
  if (create) {
    if (name in g.branches) return { state: g, command, ok: false, output: `fatal: a branch named '${name}' already exists\n` }
    return { state: { ...g, branches: { ...g.branches, [name]: g.branches[g.head] }, head: name }, command, ok: true, output: `Switched to a new branch '${name}'\n` }
  }
  if (!(name in g.branches)) return { state: g, command, ok: false, output: `fatal: invalid reference: ${name}\n` }
  if (name === g.head) return { state: g, command, ok: true, output: `Already on '${name}'\n` }
  return { state: { ...g, head: name }, command, ok: true, output: `Switched to branch '${name}'\n` }
}

export function merge(g: Graph, name: string): Step {
  const command = `git merge ${name}`
  if (!(name in g.branches)) return { state: g, command, ok: false, output: `merge: ${name} - not something we can merge\n` }
  const ours = g.branches[g.head]
  const theirs = g.branches[name]
  if (ancestors(g, ours).has(theirs)) return { state: g, command, ok: true, output: 'Already up to date.\n', kind: 'uptodate' }
  if (ancestors(g, theirs).has(ours)) {
    return {
      state: { ...g, branches: { ...g.branches, [g.head]: theirs } }, command, ok: true, kind: 'ff',
      output: `Updating ${ours}..${theirs}\nFast-forward\n${diffstat(g, ours, theirs)}`,
    }
  }
  const id = nextId(g)
  const msg = g.head === 'main' ? `Merge branch '${name}'` : `Merge branch '${name}' into ${g.head}`
  const c: Commit = { id, msg, parents: [ours, theirs], lane: g.head }
  return {
    state: { ...g, commits: [...g.commits, c], branches: { ...g.branches, [g.head]: id } }, command, ok: true, kind: 'merge',
    output: `Merge made by the 'ort' strategy.\n${diffstat(g, ours, theirs)}`,
  }
}

export function deleteBranch(g: Graph, name: string): Step {
  const command = `git branch -d ${name}`
  const tip = g.branches[name]
  if (!ancestors(g, g.branches[g.head]).has(tip)) {
    return {
      state: g, command, ok: false,
      output: `error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'\nhint: Disable this message with "git config set advice.forceDeleteBranch false"\n`,
    }
  }
  const branches = { ...g.branches }
  delete branches[name]
  return { state: { ...g, branches }, command, ok: true, output: `Deleted branch ${name} (was ${tip}).\n` }
}

/** run one step written as in the fixtures: 'commit', 'branch x', 'branch -d x', 'switch x', 'switch -c x', 'merge x' */
export function run(g: Graph, step: string): Step {
  const a = step.split(' ')
  if (a[0] === 'commit') return commit(g)
  if (a[0] === 'merge') return merge(g, a[1])
  if (a[0] === 'branch') return a[1] === '-d' ? deleteBranch(g, a[2]) : branch(g, a[1])
  return a[1] === '-c' ? switchTo(g, a[2], true) : switchTo(g, a[1])
}
