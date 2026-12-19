// MatryoshkaPeeler / InodeLinks / FileTree must-pass checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { gnuPath } from './gnu-path.mjs'
import { join } from 'node:path'
import { LAYERS, TOOLS, outcome } from '../../src/lib/course/lighthouse/peel.ts'
import { START, OPS, apply, cat, lsli } from '../../src/lib/course/lighthouse/inodes.ts'
import { FAKE_FLAG } from '../../src/lib/course/lighthouse/mission.ts'
import { TREE } from '../../src/lib/course/lighthouse/tree.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/linux.json', import.meta.url))).peel
test('peel data is the recorded real run', () => assert.deepEqual(LAYERS, fx.layers))
test('the right tool on every layer reaches the fake flag, never a real one', () => {
  let i = 0
  for (const t of fx.right) { const o = outcome(i, t); if (o.next !== null) i = o.next }
  assert.equal(LAYERS[i].content, FAKE_FLAG)
  assert.match(FAKE_FLAG, /not-a-real-flag/)
})
test('wrong tools never advance; tar skips the bzip2 layer as real GNU tar does', () => {
  for (let i = 0; i < LAYERS.length - 1; i++) for (const t of TOOLS) {
    const o = outcome(i, t)
    if (o.next === null) continue
    assert.ok(t === fx.right[i] || (t === 'tar' && i === 1), `${t} at ${i}`)
  }
  assert.equal(outcome(1, 'tar').next, 3)
  assert.match(outcome(1, 'xxd').note, /empties it/)
})

// real coreutils for every sequence of up to 4 operations
const ops = Object.keys(OPS)
const seqs = [[]]
for (let d = 0; d < 4; d++) for (const s of [...seqs]) if (s.length === d) for (const o of ops) seqs.push([...s, o])
test(`inode model matches real ln/rm/cat on ${seqs.length} sequences`, () => {
  for (const seq of seqs) {
    const dir = mkdtempSync(join(tmpdir(), 'lh-ino-'))
    const script = [`printf '%s\\n' 'the intruder came in at 03:12' > report.txt`, ...seq.map((o) => `${OPS[o]} 2>/dev/null`),
      `for f in report.txt hard.txt soft.txt; do printf '%s|' "$f"; cat "$f" 2>/dev/null | tr -d '\\n'; printf '|'; stat -c %h "$f" 2>/dev/null || echo; done`].join('\n')
    const real = spawnSync('bash', ['-c', script], { cwd: dir, encoding: 'utf8', env: { LC_ALL: 'C', PATH: gnuPath() } }).stdout.trim().split('\n')
    let fs = START
    for (const o of seq) fs = apply(fs, o).fs
    const mine = ['report.txt', 'hard.txt', 'soft.txt'].map((f) => {
      const c = cat(fs, f), row = lsli(fs).find((r) => r.name === f)
      return `${f}|${c.startsWith('cat:') ? '' : c}|${row ? row.links : ''}`
    })
    assert.deepEqual(mine, real.map((l) => l.replace(/\|$/, '|')), seq.join(' → '))
  }
})
test('inode model error messages', () => {
  assert.equal(cat(apply(apply(START, 'soft').fs, 'rm').fs, 'soft.txt'), 'cat: soft.txt: No such file or directory')
  assert.equal(apply(apply(START, 'rm').fs, 'rm').out, "rm: cannot remove 'report.txt': No such file or directory")
})
test('tree covers the folders the post names, each with a command', () => {
  for (const p of ['/etc', '/home', '/var/log', '/tmp', '/usr/bin', '/dev', '/proc']) assert.ok(TREE.some((t) => t.path === p), p)
  for (const t of TREE) assert.ok(t.try && t.what && t.lives)
})
