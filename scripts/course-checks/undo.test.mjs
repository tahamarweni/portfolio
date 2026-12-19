// UndoMap must-pass: every answer names the command, whether it rewrites history, and the danger level.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { UNDO } from '../../src/lib/course/undo.ts'

test('every answer is complete', () => {
  assert.ok(UNDO.length >= 8)
  for (const a of UNDO) {
    assert.ok(a.commands.length && a.commands.every((c) => c.startsWith('git ')), a.id)
    assert.equal(typeof a.rewrites, 'boolean', a.id)
    assert.ok(['safe', 'careful', 'destructive'].includes(a.danger), a.id)
    assert.ok(a.why.length > 20, a.id)
  }
  assert.equal(new Set(UNDO.map((a) => a.id)).size, UNDO.length)
})
test('the three situations the brief names are covered', () => {
  for (const id of ['wrong-branch', 'pushed', 'lost']) assert.ok(UNDO.find((a) => a.id === id))
  const pushed = UNDO.find((a) => a.id === 'pushed')
  assert.equal(pushed.rewrites, false)
  assert.equal(pushed.commands[0], 'git revert <hash>')
})
test('rewriting history is never presented as safe on pushed commits', () => {
  for (const a of UNDO) if (a.rewrites) assert.equal(a.pushedOk, false, a.id)
})
