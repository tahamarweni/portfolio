// PrLifecycleStepper must-pass: with the ruleset on, merging without approval or with a failing required check is
// blocked with the platform's message; pushing to main is refused with GH013.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STEPS, stateAt, tryMerge, tryPush, requirements } from '../../src/lib/course/pr.ts'

test('every step before the last is blocked with the ruleset on', () => {
  for (let k = 1; k < STEPS.length - 1; k++) {
    const s = stateAt(k)
    const r = tryMerge(s, true)
    const allMet = requirements(s).every((x) => x.ok)
    assert.equal(r.ok, allMet, `step ${k}`)
  }
  assert.equal(tryMerge(stateAt(STEPS.length - 1), true).ok, true, 'all green before the merge step')
})
test('no approval / failing check are named', () => {
  const r = tryMerge(stateAt(2), true)
  assert.ok(r.reasons.some((x) => x.includes('approving review')))
  assert.ok(r.reasons.some((x) => x.includes('failing')))
})
test('without the ruleset, an unreviewed red PR merges (that is the point)', () => {
  assert.equal(tryMerge(stateAt(2), false).ok, true)
})
test('a conflict blocks the merge, ruleset or not', () => {
  assert.equal(tryMerge(stateAt(7), false).ok, false)
  assert.match(tryMerge(stateAt(7), true).reasons[0], /This branch has conflicts that must be resolved/)
})
test('direct push to main', () => {
  assert.equal(tryPush(true).ok, false)
  assert.match(tryPush(true).output, /GH013: Repository rule violations found for refs\/heads\/main\.\nremote: - Changes must be made through a pull request\./)
  assert.equal(tryPush(false).ok, true)
})
