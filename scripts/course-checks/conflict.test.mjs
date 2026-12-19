// ConflictResolver must-pass: refuses "resolved" while any <<<<<<<, =======, >>>>>>> remain (the quest's check).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONFLICTED, resolve, check, markerLines } from '../../src/lib/course/conflict.ts'

test('the conflicted file has the three markers git wrote', () => {
  assert.deepEqual(markerLines(CONFLICTED).map((m) => m.l.slice(0, 7)), ['<<<<<<<', '=======', '>>>>>>>'])
  assert.equal(check(CONFLICTED).ok, false)
})
test('any single marker left is refused', () => {
  for (const m of ['<<<<<<< HEAD', '=======', '>>>>>>> upstream/intel-update']) {
    const t = resolve('ours').replace('status:', `${m}\nstatus:`)
    assert.equal(check(t).ok, false, m)
    assert.match(check(t).reason, /Conflict markers/)
  }
})
test('a line that merely contains ======= inside text is not a marker (same regex as the bot)', () => {
  assert.equal(markerLines('a ======= b\n').length, 0)
  assert.equal(markerLines('=======\n').length, 1)
})
test('keep mine passes; keep HQ\'s fails because HQ\'s codename won; keep both is not a valid briefing', () => {
  assert.equal(check(resolve('ours')).ok, true)
  assert.match(check(resolve('theirs')).reason, /HQ's version won/)
  // both: the first codename line is yours, so the bot's parser reads NightOwl: it passes, but the file has two codenames
  assert.equal(resolve('both').match(/codename:/g).length, 2)
})
test('deleting HQ\'s clearance line fails', () => {
  assert.match(check(resolve('ours').replace('clearance: LEVEL-5\n', '')).reason, /clearance/)
})
