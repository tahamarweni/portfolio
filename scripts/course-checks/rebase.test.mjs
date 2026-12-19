// RebaseTodoEditor must-pass: squash/fixup melt into the previous line; drop removes; reorder works (and conflicts
// where real git conflicts); first line can't be squash/fixup (Git's error). Compared with real git on messy/login.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { rebase, CLEAN, CLEAN_MSG } from '../../src/lib/course/rebase-todo.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url))).rebase
const noIds = (s) => s.replace(/\b[0-9a-f]{7,40}\b/g, '#######')

for (const run of fx.runs) {
  const todo = run.todo.map(([cmd, i]) => ({ cmd, i }))
  test(todo.map((l) => l.cmd[0] + l.i).join(' '), () => {
    // the fixture's message editor turned the reworded "wip" into "feat: add login form"
    const rewords = Object.fromEntries(todo.map((l, n) => [n, l]).filter(([, l]) => l.cmd === 'reword').map(([n]) => [n, CLEAN_MSG]))
    const r = rebase(todo, rewords)
    assert.equal(r.ok, run.ok)
    if (r.ok) {
      assert.deepEqual(r.log.map((c) => c.msg), run.log)
      assert.ok(run.out.trimEnd().split('\r').at(-1).split('\n')[0] === r.output.trim() || run.out.includes(r.output.trim()))
    } else {
      const real = noIds(run.out.split('\r').at(-1))
      const ours = noIds(r.output)
      assert.equal(ours.split('\n')[0], real.split('\n')[0])
      const conflict = (s) => s.split('\n').filter((l) => l.startsWith('CONFLICT') || l.startsWith('Auto-merging'))
      assert.deepEqual(conflict(ours), conflict(real))
      assert.ok(real.startsWith(ours.split('\n').slice(0, 2).join('\n')))
    }
  })
}

test('clean up = one commit with the Level 4 message', () => {
  const r = rebase(CLEAN, {}, { 0: CLEAN_MSG })
  assert.ok(r.ok)
  assert.deepEqual(r.log.map((c) => c.msg), [CLEAN_MSG])
  assert.deepEqual(r.log[0].from, [0, 1, 2, 3, 4])
})
