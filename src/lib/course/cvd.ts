/**
 * Centralized vs distributed version control, as a tiny state machine.
 *
 * Centralized (SVN, CVS): the history lives only on the server; a developer's machine holds a working copy
 * (files only). Committing and reading the log both talk to the server, so with the server down both fail.
 * Distributed (Git): every clone holds the full history; commit and log are local and work offline.
 */

export type Mode = 'centralized' | 'distributed'
export type Commit = { id: string; msg: string; by: string }
export type Dev = { name: string; history: Commit[] | null } // null = files only (a centralized working copy)
export type Output = { dev: string; command: string; ok: boolean; lines: string[] }
export type CvdState = { mode: Mode; down: boolean; server: Commit[]; devs: Dev[]; out: Output | null; seq: number }

export const NAMES = ['alice', 'bob', 'carol', 'dave']
// three shared commits. In Git every clone has the same commits under the same hashes.
const START: Commit[] = [
  { id: '4b1e0c2', msg: 'init project', by: 'alice' },
  { id: '9d3a7f1', msg: 'add login page', by: 'bob' },
  { id: 'c2e81b9', msg: 'fix typo in README', by: 'carol' },
]
// fixed, fake short hashes: deterministic, so the server render and the browser agree
const HASHES = ['17f4d6a', 'e0a95c3', '6c2f8e7', 'a83d1b4', '3f9c2ab', 'b57e0d9', '58c1a2f', 'd41f7c0', '0e6b93a', '72ad5e1',
  'f19c4b8', '2b7e6d3', '8a0f1c5', 'c6d23e9', '459be70', 'e7f81a2', '1d5c9b6', '90b3e4f', '5a7c1d8', 'ce4f027']
const MESSAGES = ['add search bar', 'fix null check', 'update styles', 'add tests', 'refactor auth', 'bump version']
export const SVN_URL = 'https://svn.example.com/repo/trunk'
export const SVN_DOWN = `svn: E170013: Unable to connect to a repository at URL '${SVN_URL}'`

export function initial(mode: Mode = 'centralized', down = false): CvdState {
  return {
    mode, down, seq: 0, out: null,
    // an SVN server numbers revisions r1, r2…; a Git server is just one more clone, with the same hashes
    server: mode === 'centralized' ? START.map((c, i) => ({ ...c, id: `r${i + 1}` })) : [...START],
    devs: NAMES.map((name) => ({ name, history: mode === 'distributed' ? [...START] : null })),
  }
}

/** switching model starts the other world from the same three commits, keeping the server's state */
export const setMode = (s: CvdState, mode: Mode): CvdState => initial(mode, s.down)
export const toggleServer = (s: CvdState): CvdState => ({ ...s, down: !s.down, out: null })

export function commit(s: CvdState, dev: string): CvdState {
  const msg = MESSAGES[s.seq % MESSAGES.length]
  const id = HASHES[s.seq % HASHES.length]
  if (s.mode === 'centralized') {
    const command = `svn commit -m "${msg}"`
    if (s.down) return { ...s, out: { dev, command, ok: false, lines: [SVN_DOWN] } }
    const rev = s.server.length + 1
    return {
      ...s, seq: s.seq + 1, server: [...s.server, { id: `r${rev}`, msg, by: dev }],
      out: { dev, command, ok: true, lines: ['Sending        app.js', 'Transmitting file data .done', 'Committing transaction...', `Committed revision ${rev}.`] },
    }
  }
  // distributed: the commit lands in this developer's own copy of the history; the server is not involved
  return {
    ...s, seq: s.seq + 1,
    devs: s.devs.map((d) => (d.name === dev ? { ...d, history: [...(d.history ?? []), { id, msg, by: dev }] } : d)),
    out: { dev, command: `git commit -am "${msg}"`, ok: true, lines: [`[main ${id}] ${msg}`, ' 1 file changed, 3 insertions(+)'] },
  }
}

export function log(s: CvdState, dev: string): CvdState {
  if (s.mode === 'centralized') {
    const command = 'svn log -l 3'
    if (s.down) return { ...s, out: { dev, command, ok: false, lines: [SVN_DOWN] } }
    const lines = s.server.slice(-3).reverse().map((c) => `${c.id} | ${c.by} | ${c.msg}`)
    return { ...s, out: { dev, command, ok: true, lines } }
  }
  const h = s.devs.find((d) => d.name === dev)?.history ?? []
  return { ...s, out: { dev, command: 'git log --oneline -3', ok: true, lines: h.slice(-3).reverse().map((c) => `${c.id} ${c.msg}`) } }
}

/** who still holds a full copy of the history right now */
export function historyHolders(s: CvdState): string[] {
  const holders = s.devs.filter((d) => d.history !== null).map((d) => d.name)
  return s.down ? holders : ['server', ...holders]
}

/** can this developer commit right now? (the must-pass check: only the centralized model depends on the server) */
export const canCommit = (s: CvdState) => s.mode === 'distributed' || !s.down
