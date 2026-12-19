// SpoofedCommitDemo must-pass: any typed identity is accepted as author; only "signed with a key on this account +
// verified email" gives Verified; otherwise GitHub's reason names.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { show, command } from '../../src/lib/course/signing.ts'

const base = { name: 'Linus Torvalds', email: 'torvalds@linux-foundation.org', signed: false, keyIsSigningKey: true }
test('unsigned spoof: GitHub shows the other account, no badge', () => {
  const s = show(base)
  assert.equal(s.account, 'torvalds'); assert.equal(s.badge, 'none'); assert.equal(s.reason, 'unsigned')
})
test('signed with my key but claiming another account: Unverified', () => {
  assert.equal(show({ ...base, signed: true }).badge, 'Unverified')
})
test('my verified email + my signing key: the only Verified case', () => {
  assert.deepEqual(show({ ...base, name: 'anyone', email: 'agent@example.com', signed: true }).badge, 'Verified')
  const all = []
  for (const email of ['agent@example.com', 'agent@old-school.example', 'torvalds@linux-foundation.org', 'nobody@example.org'])
    for (const signed of [false, true]) for (const keyIsSigningKey of [false, true]) {
      const s = show({ name: 'x', email, signed, keyIsSigningKey })
      if (s.badge === 'Verified') all.push([email, signed, keyIsSigningKey])
    }
  assert.deepEqual(all, [['agent@example.com', true, true]])
})
test('reason names', () => {
  assert.equal(show({ ...base, email: 'agent@example.com', signed: true, keyIsSigningKey: false }).reason, 'unknown_key')
  assert.equal(show({ ...base, email: 'nobody@example.org', signed: true }).reason, 'no_user')
  assert.equal(show({ ...base, email: 'agent@old-school.example', signed: true }).reason, 'unverified_email')
})
test('the name is never checked', () => {
  assert.equal(show({ name: 'Definitely Linus', email: 'agent@example.com', signed: true, keyIsSigningKey: true }).badge, 'Verified')
})
test('command quoting', () => {
  assert.equal(command({ ...base, signed: true }), 'git -c user.name="Linus Torvalds" -c user.email="torvalds@linux-foundation.org" commit -S -m "fix: harmless typo"')
})
