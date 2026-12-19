// Generates the fixtures the Git Quest simulators are tested against, by running REAL git.
// Run: node scripts/course-checks/gen-git-fixtures.mjs   (needs git >= 2.34; outputs are committed)
import { execFileSync, execSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, appendFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const OUT = new URL('./fixtures/', import.meta.url)
const env = {
  PATH: process.env.PATH, HOME: mkdtempSync(join(tmpdir(), 'gq-home-')), LANG: 'C', LC_ALL: 'C',
  GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'alice', GIT_AUTHOR_EMAIL: 'alice@example.com',
  GIT_COMMITTER_NAME: 'alice', GIT_COMMITTER_EMAIL: 'alice@example.com',
  GIT_AUTHOR_DATE: '1762246800 +0100', GIT_COMMITTER_DATE: '1762246800 +0100',
}
// stderr then stdout: for these commands that is the order a terminal shows (pull: fetch's 'From' lines, then the merge)
const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, env, encoding: 'utf8' })
  return { ok: r.status === 0, out: (r.stderr || '') + (r.stdout || '') }
}
const version = execSync('git --version', { encoding: 'utf8' }).trim()

// ---------- blobs: git hash-object --stdin ----------
const blobInputs = ['hello\n', '', 'café au lait\n', 'hello', 'codename: NightOwl\n']
const blobs = blobInputs.map((content) => ({
  content, sha: execFileSync('git', ['hash-object', '--stdin'], { input: content, env, encoding: 'utf8' }).trim(),
}))

// ---------- a 3-commit chain, raw objects ----------
function chain(firstMsg) {
  const d = mkdtempSync(join(tmpdir(), 'gq-chain-'))
  git(d, 'init', '-q', '-b', 'main')
  const msgs = [firstMsg, 'feat: add login page', 'fix: typo in README']
  const files = [['README.md', '# demo\n'], ['login.html', '<form></form>\n'], ['README.md', '# Demo\n']]
  msgs.forEach((m, i) => {
    writeFileSync(join(d, files[i][0]), files[i][1])
    git(d, 'add', '-A')
    git(d, 'commit', '-q', '-m', m)
  })
  const ids = git(d, 'rev-list', '--reverse', 'HEAD').out.trim().split('\n')
  const commits = ids.map((id) => ({ id, raw: git(d, 'cat-file', '-p', id).out }))
  rmSync(d, { recursive: true, force: true })
  return commits
}
const chains = { original: chain('init: project skeleton'), edited: chain('init: Project skeleton') }

// ---------- three areas: git status after sequences of actions ----------
const sequences = [
  [],
  ['edit app.js'],
  ['edit app.js', 'add app.js'],
  ['edit app.js', 'add app.js', 'edit app.js'],
  ['new notes.txt'],
  ['new notes.txt', 'add notes.txt'],
  ['edit app.js', 'add app.js', 'restore-staged app.js'],
  ['edit app.js', 'restore app.js'],
  ['edit app.js', 'add app.js', 'commit'],
  ['commit'],
  ['edit app.js', 'commit'],
  ['edit app.js', 'edit README.md', 'add README.md'],
  ['edit app.js', 'add app.js', 'edit app.js', 'commit'],
  ['new notes.txt', 'edit app.js', 'add app.js'],
  ['edit app.js', 'add app.js', 'edit app.js', 'add app.js'],
  ['edit app.js', 'add app.js', 'edit app.js', 'restore app.js'],
  ['new notes.txt', 'add notes.txt', 'commit'],
  ['edit app.js', 'edit app.js', 'edit README.md', 'add app.js', 'add README.md', 'commit'],
  ['new notes.txt', 'add notes.txt', 'restore-staged notes.txt'],
  ['new notes.txt', 'edit app.js'],
]
let n = 0
function run(seq) {
  const d = mkdtempSync(join(tmpdir(), 'gq-areas-'))
  git(d, 'init', '-q', '-b', 'main')
  writeFileSync(join(d, 'app.js'), 'console.log("v1")\n')
  writeFileSync(join(d, 'README.md'), '# app\n')
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'init')
  let commitOut = null
  for (const step of seq) {
    const [op, f] = step.split(' ')
    if (op === 'edit') appendFileSync(join(d, f), `// edit ${++n}\n`)
    if (op === 'new') writeFileSync(join(d, f), 'todo\n')
    if (op === 'add') git(d, 'add', f)
    if (op === 'restore-staged') git(d, 'restore', '--staged', f)
    if (op === 'restore') git(d, 'restore', f)
    if (op === 'commit') { const r = git(d, 'commit', '-m', 'update'); commitOut = { ok: r.ok, out: r.out.replace(/\[main [0-9a-f]{7}\]/, '[main HASH]') } }
  }
  const status = git(d, 'status').out
  const short = git(d, 'status', '--short').out
  rmSync(d, { recursive: true, force: true })
  return { seq, status, short, commit: commitOut }
}
const areas = sequences.map(run)

// ---------- branches: outputs and resulting graph ----------
const branchSeqs = [
  ['branch feature', 'switch feature', 'commit', 'switch main', 'merge feature'],
  ['branch feature', 'switch feature', 'commit', 'switch main', 'commit', 'merge feature'],
  ['switch -c feature', 'commit', 'commit', 'switch main', 'merge feature', 'merge feature'],
  ['switch -c feature', 'commit', 'switch main', 'switch -c hotfix', 'commit', 'switch main', 'merge hotfix', 'merge feature'],
  ['branch feature', 'branch feature'],
  ['switch nope'],
  ['switch -c feature', 'commit', 'switch main', 'commit', 'switch feature', 'merge main'],
  ['switch -c feature', 'switch main', 'merge feature'],
  ['switch -c feature', 'commit', 'switch main', 'branch -d feature'],
  ['switch -c feature', 'commit', 'switch main', 'merge feature', 'branch -d feature'],
  ['switch main', 'switch -c main', 'merge nope'],
]
function runBranches(seq) {
  const d = mkdtempSync(join(tmpdir(), 'gq-br-'))
  git(d, 'init', '-q', '-b', 'main')
  writeFileSync(join(d, 'f0.txt'), 'c0\n'); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'c0')
  let k = 0
  const steps = seq.map((step) => {
    const a = step.split(' ')
    let r
    if (a[0] === 'commit') { k++; writeFileSync(join(d, `f${k}.txt`), `c${k}\n`); git(d, 'add', '-A'); r = git(d, 'commit', '-m', `c${k}`) }
    else if (a[0] === 'merge') r = git(d, 'merge', '--no-edit', a[1])
    else r = git(d, ...a)
    return { step, ok: r.ok, out: r.out }
  })
  const branches = git(d, 'for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads').out.trim().split('\n').filter(Boolean).map((l) => l.split(' '))
  const ids = git(d, 'rev-list', '--all', '--topo-order', '--reverse', '--parents').out.trim().split('\n').map((l) => l.split(' '))
  const msgOf = (id) => git(d, 'log', '-1', '--format=%s', id).out.trim()
  const graph = {
    commits: ids.map(([id, ...parents]) => ({ msg: msgOf(id), parents: parents.map(msgOf) })),
    branches: Object.fromEntries(branches.map(([b, id]) => [b, msgOf(id)])),
    head: git(d, 'symbolic-ref', '--short', 'HEAD').out.trim(),
  }
  rmSync(d, { recursive: true, force: true })
  return { seq, steps, graph }
}
const branchRuns = branchSeqs.map(runBranches)

// ---------- remotes: you + a teammate around one shared repository ----------
// ops: 'mate' (teammate commits and pushes), 'commit', 'fetch', 'merge', 'pull', 'push', 'status'
const remoteSeqs = [
  ['mate', 'status', 'fetch', 'status', 'merge', 'status'],
  ['commit', 'status', 'push', 'status'],
  ['commit', 'mate', 'push', 'pull', 'push', 'status'],
  ['commit', 'mate', 'fetch', 'status', 'push', 'merge', 'push'],
  ['mate', 'fetch', 'fetch', 'pull'],
  ['mate', 'pull', 'status'],
  ['commit', 'mate', 'mate', 'fetch', 'status'],
  ['push', 'fetch', 'merge'],
]
const URL_FAKE = 'https://github.com/agent/git-quest.git'
function runRemote(seq) {
  const root = mkdtempSync(join(tmpdir(), 'gq-rem-'))
  const bare = join(root, 'origin.git'), me = join(root, 'me'), mate = join(root, 'mate')
  git(root, 'init', '-q', '--bare', '-b', 'main', bare)
  git(root, 'clone', '-q', bare, me)
  writeFileSync(join(me, 'r0.txt'), 'r0\n'); git(me, 'add', '-A'); git(me, 'commit', '-q', '-m', 'r0'); git(me, 'push', '-q', 'origin', 'main')
  git(me, 'branch', '-q', '--set-upstream-to=origin/main')
  git(me, 'config', 'pull.rebase', 'false')
  git(root, 'clone', '-q', bare, mate)
  let k = 0
  const ls = (d) => execFileSync('ls', [d], { encoding: 'utf8' }).trim().split('\n')
  const steps = seq.map((op) => {
    let r
    const before = ls(me)
    if (op === 'mate') { k++; git(mate, 'pull', '-q', '--no-rebase'); writeFileSync(join(mate, `t${k}.txt`), `t${k}\n`); git(mate, 'add', '-A'); git(mate, 'commit', '-q', '-m', `t${k}`); r = git(mate, 'push', '-q') }
    else if (op === 'commit') { k++; writeFileSync(join(me, `m${k}.txt`), `m${k}\n`); git(me, 'add', '-A'); r = git(me, 'commit', '-m', `m${k}`) }
    else if (op === 'merge') r = git(me, 'merge', '--no-edit', 'origin/main')
    else if (op === 'pull') r = git(me, 'pull', '--no-edit')
    else if (op === 'status') r = git(me, 'status', '-sb')
    else r = git(me, op)
    const out = r.out.split(bare).join(URL_FAKE).split(bare.replace(/\.git$/, '')).join(URL_FAKE.replace(/\.git$/, '')).replace(/\b[0-9a-f]{7,}\b/g, '#######')
    return { op, ok: r.ok, out, files: ls(me), changedFiles: ls(me).join() !== before.join() }
  })
  rmSync(root, { recursive: true, force: true })
  return { seq, steps }
}
const remoteRuns = remoteSeqs.map(runRemote)

// ---------- .gitignore: git's own matcher, as the season-2 bot used it ----------
const ignoreFiles = ['.env', '.env.example', '.gitignore', 'debug.log', 'server.log', 'logs/app.log', 'logs/keep.log',
  'build/app.bin', 'docs/build/index.md', '__pycache__/x.pyc', 'app/__pycache__/greet.cpython-312.pyc',
  'app/config.txt', 'app/greet.js', 'config.txt', 'notes/TODO.LOG']
const ruleSets = [
  '.env\n*.log\nbuild/\n__pycache__/',
  '# secrets\n.env*\n\n# logs and builds\n*.log\nbuild/',
  '.env*\n!.env.example',
  '!.env.example\n.env*',
  '/build\nconfig.txt',
  '/config.txt\napp/*.js',
  'logs/\n!logs/keep.log',
  'logs/*\n!logs/keep.log',
  '**/__pycache__\n*.pyc',
  'app/**',
  'build/\n!build/app.bin',
  '*.LOG',
  'debug.log/\nlogs',
  'doc*/build/',
]
function runIgnore(rules) {
  const d = mkdtempSync(join(tmpdir(), 'gq-ign-'))
  git(d, 'init', '-q', '-b', 'main')
  writeFileSync(join(d, '.gitignore'), rules + '\n')
  const r = spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: d, env, encoding: 'utf8', input: ignoreFiles.join('\n') + '\n' })
  const ignored = new Set(r.stdout.trim().split('\n').filter(Boolean))
  rmSync(d, { recursive: true, force: true })
  return { rules, ignored: ignoreFiles.filter((f) => ignored.has(f)) }
}
const ignore = { files: ignoreFiles, cases: ruleSets.map(runIgnore) }

// ---------- rebase -i: the season-2 messy/login branch (built exactly as build-quest2.sh does) ----------
const LOGIN_HTML = '<form id="login">\n  <label>Agent <input name="agent" required></label>\n  <label>Pasphrase <input name="pass" type="password" required></label>\n  <button>Enter</button>\n</form>\n<script src="login.js"></script>\n'
const LOGIN_JS = 'document.getElementById("login").addEventListener("submit", (e) => {\n  e.preventDefault();\n  const agent = e.target.agent.value.trim();\n  console.log("DEBUG agent=", agent);\n  greet(agent);\n});\n'
const messy = [
  ['wip', { 'app/login.html': '<form id="login"></form>\n' }],
  ['add login form', { 'app/login.html': LOGIN_HTML }],
  ['fix', { 'app/login.html': LOGIN_HTML.replace('Pasphrase', 'Passphrase') }],
  ['fix again', { 'app/login.js': LOGIN_JS }],
  ['remove console.log', { 'app/login.js': LOGIN_JS.replace(/.*console\.log.*\n/, '') }],
]
// each todo: [command, index into messy] in the order of the lines
const todos = [
  [['pick', 0], ['pick', 1], ['pick', 2], ['pick', 3], ['pick', 4]],
  [['pick', 0], ['squash', 1], ['squash', 2], ['squash', 3], ['squash', 4]],
  [['pick', 0], ['fixup', 1], ['fixup', 2], ['fixup', 3], ['fixup', 4]],
  [['pick', 0], ['squash', 1], ['fixup', 2], ['pick', 3], ['fixup', 4]],
  [['squash', 0], ['pick', 1], ['pick', 2], ['pick', 3], ['pick', 4]],
  [['fixup', 0], ['pick', 1], ['pick', 2], ['pick', 3], ['pick', 4]],
  [['pick', 0], ['pick', 1], ['drop', 2], ['pick', 3], ['pick', 4]],
  [['pick', 0], ['drop', 1], ['pick', 2], ['pick', 3], ['pick', 4]],
  [['pick', 0], ['pick', 1], ['pick', 2], ['pick', 4], ['pick', 3]],
  [['pick', 0], ['pick', 1], ['pick', 3], ['pick', 2], ['pick', 4]],
  [['pick', 3], ['pick', 4], ['pick', 0], ['pick', 1], ['pick', 2]],
  [['pick', 1], ['pick', 0], ['pick', 2], ['pick', 3], ['pick', 4]],
  [['drop', 0], ['drop', 1], ['drop', 2], ['drop', 3], ['drop', 4]],
  [['pick', 0], ['pick', 1], ['pick', 2], ['drop', 3], ['drop', 4]],
  [['reword', 0], ['squash', 1], ['squash', 2], ['squash', 3], ['squash', 4]],
  [['pick', 3], ['squash', 4], ['pick', 0], ['fixup', 1], ['fixup', 2]],
]
function runRebase(todo) {
  const d = mkdtempSync(join(tmpdir(), 'gq-rb-'))
  git(d, 'init', '-q', '-b', 'main')
  writeFileSync(join(d, 'README.md'), '# lighthouse\n'); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'init')
  git(d, 'switch', '-q', '-c', 'feature/login')
  for (const [msg, files] of messy) {
    for (const [f, c] of Object.entries(files)) { execSync(`mkdir -p ${join(d, 'app')}`); writeFileSync(join(d, f), c) }
    git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', msg)
  }
  const ids = git(d, 'rev-list', '--reverse', 'main..HEAD').out.trim().split('\n')
  git(d, 'switch', '-q', 'main'); writeFileSync(join(d, 'server.log'), 'boot\n'); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'chore: logs')
  git(d, 'switch', '-q', 'feature/login')
  const todoFile = join(d, '..', `todo-${Math.random().toString(36).slice(2)}`)
  writeFileSync(todoFile, todo.map(([c, i]) => `${c} ${ids[i]} ${messy[i][0]}\n`).join(''))
  const msgEditor = join(d, '..', `msg-${Math.random().toString(36).slice(2)}.sh`)
  // reword: write a new message; squash message editor: keep Git's default (comments are stripped)
  writeFileSync(msgEditor, `#!/bin/sh\ncase "$(head -1 "$1")" in\n  wip) printf 'feat: add login form\\n' > "$1" ;;\nesac\n`)
  execSync(`chmod +x ${msgEditor}`)
  const r = spawnSync('git', ['rebase', '-i', 'main'], { cwd: d, encoding: 'utf8', env: { ...env, GIT_SEQUENCE_EDITOR: `cp ${todoFile}`, GIT_EDITOR: msgEditor } })
  const out = ((r.stderr || '') + (r.stdout || '')).replace(/\b[0-9a-f]{7,40}\b/g, '#######')
  const stopped = git(d, 'status').out.includes('rebase in progress')
  const log = stopped ? [] : git(d, 'log', '--format=%B%x00', 'main..HEAD').out.split('\0\n').map((m) => m.trim()).filter(Boolean)
  const kept = stopped ? [] : git(d, 'rev-list', 'main..HEAD').out.trim().split('\n').filter((x) => ids.includes(x)).length
  rmSync(d, { recursive: true, force: true }); rmSync(todoFile); rmSync(msgEditor)
  return { todo, ok: r.status === 0, stopped, out, log, kept }
}
const rebase = { commits: messy.map(([msg, files]) => ({ msg, files: Object.keys(files) })), runs: todos.map(runRebase) }

writeFileSync(new URL('git.json', OUT), JSON.stringify({ generated: 'by gen-git-fixtures.mjs', git: version, blobs, chains, areas, branches: branchRuns, remotes: remoteRuns, ignore, rebase }, null, 2) + '\n')
rmSync(env.HOME, { recursive: true, force: true })
console.log(`wrote fixtures/git.json with ${version}`)
