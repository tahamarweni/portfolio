// IncidentHunt must-pass checks: the simulated scanner gives the kit's real scanner verdicts
// (fixture: lh scan_user run against the real finale image after each command sequence).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fx from './fixtures/incident-scan.json' with { type: 'json' }
import { START, run, scan, look, fixes, LOOKS } from '../../src/lib/course/lighthouse/incident.ts'

const split = (c) => c.startsWith('chmod u-s ') ? c.slice(10).split(' ').map((p) => `chmod u-s ${p}`) : [c]
for (const [name, sc] of Object.entries(fx)) {
  if (name === 'sed-passwd-uid') continue // editing /etc/passwd by hand is not offered in the widget
  test(`scanner verdicts match the real one: ${name}`, () => {
    let b = START
    for (const c of sc.cmds.flatMap(split)) { const r = run(b, c); assert.doesNotMatch(r.out, /not available/, c); b = r.box }
    assert.equal(b.restarted, sc.restarted)
    assert.deepEqual(Object.fromEntries(scan(b).map((c) => [c.id, [c.ok, c.msg]])), sc.scan)
  })
}
test('only documentation addresses in outputs', () => {
  for (const l of LOOKS) for (const ip of look(START, l.cmd).match(/\b\d+\.\d+\.\d+\.\d+\b/g) ?? []) assert.match(ip, /^(203\.0\.113\.|0\.0\.0\.0)/)
})
test('every offered fix is understood', () => {
  const all = new Set(['cron', 'keys', 'users', 'suid', 'net', 'procs'])
  for (const c of fixes(START, all)) assert.doesNotMatch(run(START, c).out, /not available/, c)
  assert.deepEqual(fixes(START, new Set()), [])
})
