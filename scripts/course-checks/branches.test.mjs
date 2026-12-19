// BranchPlayground must-pass: `branch f; switch f; commit; switch main; merge f` is a fast-forward (no new
// commit); with a commit on main first it makes a merge commit with 2 parents. Every output line and the final
// graph equal real git's (fixtures/git.json), ids aside.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initial, run } from '../../src/lib/course/branches.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url)))
const noIds = (s) => s.replace(/\b[0-9a-f]{7}\b/g, '#######')

function play(seq) {
  let g = initial()
  const steps = seq.map((s) => { const r = run(g, s); g = r.state; return r })
  return { g, steps }
}
const shape = (g) => {
  const msg = (id) => g.commits.find((c) => c.id === id).msg
  return {
    commits: g.commits.map((c) => ({ msg: c.msg, parents: c.parents.map(msg) })).sort((a, b) => a.msg.localeCompare(b.msg)),
    branches: Object.fromEntries(Object.entries(g.branches).map(([b, id]) => [b, msg(id)]).sort()),
    head: g.head,
  }
}
const sortShape = (x) => ({ ...x, commits: [...x.commits].sort((a, b) => a.msg.localeCompare(b.msg)), branches: Object.fromEntries(Object.entries(x.branches).sort()) })

for (const f of fx.branches) {
  test(f.seq.join(' → '), () => {
    const { g, steps } = play(f.seq)
    f.steps.forEach((s, i) => {
      assert.equal(steps[i].ok, s.ok, `${s.step} ok`)
      assert.equal(noIds(steps[i].output), noIds(s.out), `${s.step} output`)
    })
    assert.deepEqual(shape(g), sortShape(f.graph))
  })
}

test('fast-forward: no new commit, main slides to the feature commit', () => {
  const { g, steps } = play(['branch f', 'switch f', 'commit', 'switch main', 'merge f'])
  assert.equal(steps.at(-1).kind, 'ff')
  assert.equal(g.commits.length, 2)
  assert.equal(g.branches.main, g.branches.f)
})

test('diverged: a merge commit with exactly two parents', () => {
  const { g, steps } = play(['branch f', 'switch f', 'commit', 'switch main', 'commit', 'merge f'])
  assert.equal(steps.at(-1).kind, 'merge')
  const tip = g.commits.find((c) => c.id === g.branches.main)
  assert.equal(tip.parents.length, 2)
})
