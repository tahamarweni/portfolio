// FetchPullSimulator must-pass: a push after a teammate's push is rejected until fetch+merge (or pull);
// `fetch` never changes the working directory. Outputs and files equal real git's (fixtures/git.json).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initial, run, workingFiles } from '../../src/lib/course/remotes.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url)))
const noIds = (s) => s.replace(/\b[0-9a-f]{7,}\b/g, '#######')

for (const f of fx.remotes) {
  test(f.seq.join(' → '), () => {
    let s = initial()
    for (const step of f.steps) {
      const r = run(s, step.op)
      if (step.op !== 'mate') {
        assert.equal(r.ok, step.ok, `${step.op} ok`)
        assert.equal(noIds(r.output), step.out, `${step.op} output`)
      }
      s = r.state
      assert.deepEqual(workingFiles(s), step.files, `${step.op} files`)
    }
  })
}

test('fetch never changes the working directory, in any recorded run', () => {
  for (const f of fx.remotes) for (const s of f.steps) if (s.op === 'fetch') assert.equal(s.changedFiles, false)
  let s = run(initial(), 'mate').state
  const before = workingFiles(s)
  s = run(s, 'fetch').state
  assert.deepEqual(workingFiles(s), before)
})

test('push after a teammate pushed is rejected until you integrate', () => {
  let s = initial()
  for (const op of ['commit', 'mate']) s = run(s, op).state
  assert.equal(run(s, 'push').ok, false)
  s = run(s, 'fetch').state
  assert.equal(run(s, 'push').ok, false, 'fetch alone is not enough')
  s = run(s, 'merge').state
  assert.equal(run(s, 'push').ok, true)
})
