// SemverBumper must-pass: breaking → MAJOR, backwards-compatible feature → MINOR, fix → PATCH; lower parts reset.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bump, fmt, CHANGES, fromCommit } from '../../src/lib/course/semver.ts'

test('bumps reset the lower parts', () => {
  assert.equal(fmt(bump([1, 4, 2], 'patch')), '1.4.3')
  assert.equal(fmt(bump([1, 4, 2], 'minor')), '1.5.0')
  assert.equal(fmt(bump([1, 4, 2], 'major')), '2.0.0')
  assert.equal(fmt(bump([0, 9, 3], 'minor')), '0.10.0')
})
test('the brief’s two examples', () => {
  assert.equal(CHANGES.find((c) => c.id === 'param').answer, 'major')
  assert.equal(CHANGES.find((c) => c.id === 'typo-log').answer, 'patch')
  for (const p of ['major', 'minor', 'patch']) assert.ok(CHANGES.some((c) => c.answer === p))
})
test('conventional commits', () => {
  assert.equal(fromCommit('feat: add login form'), 'minor')
  assert.equal(fromCommit('fix(security): escape username in greeting (XSS)'), 'patch')
  assert.equal(fromCommit('feat(api)!: remove timeout'), 'major')
  assert.equal(fromCommit('refactor: x\n\nBREAKING CHANGE: connect() lost timeout'), 'major')
  assert.equal(fromCommit('docs: readme'), null)
})
