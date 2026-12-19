// ExpansionVisualizer must-pass checks: same argv as real bash 5.3 (LC_ALL=C) on the same folder and variables.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { expand } from '../../src/lib/course/lighthouse/expand.ts'
import { CASES } from './expand-cases.mjs'

const fx = JSON.parse(readFileSync(new URL('./fixtures/linux.json', import.meta.url))).expand
for (const c of CASES) {
  test(`bash agrees: ${c}`, () => {
    const r = expand(c)
    assert.ok(r.ok, r.ok ? '' : r.error)
    assert.deepEqual(r.argv, fx[c])
  })
}
test('unsupported syntax is refused, not guessed', () => {
  for (const c of ['ls | wc -l', 'echo $(whoami)', 'echo "open', "echo 'open", 'cat > x']) assert.equal(expand(c).ok, false, c)
})
test('notes explain the surprising cases', () => {
  const n = (c) => { const r = expand(c); return r.ok ? r.notes.join(' ') : '' }
  assert.match(n('echo *.pdf'), /Nothing matches/)
  assert.match(n('cat $NAME'), /split/)
  assert.match(n('cat -'), /dash/)
})
