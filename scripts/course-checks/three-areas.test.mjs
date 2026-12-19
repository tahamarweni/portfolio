// ThreeAreasSandbox must-pass: the simulated `git status` / `git status --short` / `git commit` output equals
// real git's for every recorded sequence, including edit → add → edit again (staged AND modified).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initial, apply, status, shortStatus, parseOp } from '../../src/lib/course/three-areas.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url)))

for (const a of fx.areas) {
  test(`status after: ${a.seq.join(' → ') || '(clean)'}`, () => {
    let s = initial()
    let commit = null
    for (const step of a.seq) {
      const r = apply(s, parseOp(step))
      if (step === 'commit') commit = r
      s = r.state
    }
    assert.equal(status(s), a.status)
    assert.equal(shortStatus(s), a.short)
    if (a.commit) {
      assert.equal(commit.ok, a.commit.ok)
      assert.equal(commit.output.replace(/\[main [0-9a-f]{7}\]/, '[main HASH]'), a.commit.out)
    }
  })
}

test('the key case is in the fixtures: a file both staged and modified', () => {
  assert.ok(fx.areas.some((a) => a.status.includes('Changes to be committed') && a.status.includes('Changes not staged') && a.seq.join() === 'edit app.js,add app.js,edit app.js'))
})
