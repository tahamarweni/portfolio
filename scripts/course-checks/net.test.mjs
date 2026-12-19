// ConnectionStepper / BruteForceChart must-pass checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STEPS, SPACES, worstCase, human, MEASURED_RATE, LOCKOUT, AGE_OF_UNIVERSE_S } from '../../src/lib/course/lighthouse/net.ts'

test('connection uses documentation addresses only and the handshake in order', () => {
  for (const s of STEPS) for (const ip of s.line.match(/\d+\.\d+\.\d+\.\d+/g) ?? []) assert.match(ip, /^192\.0\.2\./)
  assert.deepEqual(STEPS.filter((s) => s.proto === 'TCP').slice(0, 3).map((s) => /\[([A-Z, ]+)\]/.exec(s.line)[1]), ['SYN', 'SYN, ACK', 'ACK'])
})
test('keyspaces', () => {
  assert.deepEqual(SPACES.map((s) => s.size), [10000, 1000000, 208827064576, 94 ** 12])
})
test('worst cases', () => {
  assert.equal(worstCase(1e4, MEASURED_RATE, false), 0.01)
  assert.equal(human(worstCase(1e4, MEASURED_RATE, false)), 'under a second')
  // 10,000 PINs at 5 per 15 minutes = 2,000 lockout periods = 500 hours
  assert.equal(worstCase(1e4, MEASURED_RATE, true), 1e4 / (LOCKOUT.tries / LOCKOUT.seconds))
  assert.equal(human(worstCase(1e4, 1e9, true)), '21 days')
  assert.equal(human(26 ** 8 / 1e4), '242 days')
  assert.equal(human(worstCase(94 ** 12, 1e10, false)), '1,508,100 years') // ~1.5 million years even at 10^10/s
  assert.ok(worstCase(94 ** 12, 1, false) < AGE_OF_UNIVERSE_S * 1e7)
  assert.equal(human(0.5), 'under a second')
})
