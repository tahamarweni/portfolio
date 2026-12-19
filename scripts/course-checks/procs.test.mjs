// ProcessTreeSignals / CronExplainer must-pass checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { START, kill, tick, stayDead, forest } from '../../src/lib/course/lighthouse/procs.ts'
import { parse, nextRuns, describe } from '../../src/lib/course/lighthouse/cron.ts'
import { FAKE_FLAG } from '../../src/lib/course/lighthouse/mission.ts'

const pidOf = (s, comm) => s.procs.find((p) => p.comm === comm)?.pid
test('the miner shows its wallet (the fake flag) in its command line', () => {
  assert.ok(START.procs.find((p) => p.comm === 'xmr-lite').cmd.includes(`--wallet ${FAKE_FLAG}`))
})
test('killing the miner alone: it comes back with a new PID within 3 s', () => {
  let s = kill(START, pidOf(START, 'xmr-lite'), 'TERM').s
  assert.equal(pidOf(s, 'xmr-lite'), undefined)
  s = tick(s, 3).s
  assert.ok(pidOf(s, 'xmr-lite') && pidOf(s, 'xmr-lite') !== 40)
  assert.equal(stayDead(s), false)
})
test('parent first, then the miner: stays dead (the scanner\'s condition)', () => {
  let s = kill(START, pidOf(START, 'sysupdated'), 'TERM').s
  assert.equal(s.procs.find((p) => p.comm === 'xmr-lite').ppid, 1, 'orphan adopted by PID 1')
  s = kill(s, pidOf(s, 'xmr-lite'), 'KILL').s
  s = tick(s, 10).s
  assert.equal(stayDead(s), true)
})
test('miner first, then the parent before the respawn: also stays dead', () => {
  let s = kill(START, pidOf(START, 'xmr-lite'), 'TERM').s
  s = kill(s, pidOf(s, 'sysupdated'), 'TERM').s
  assert.equal(stayDead(tick(s, 10).s), true)
})
test('beacon: TERM/INT are caught, USR1 answers, KILL ends it but init restarts it', () => {
  let r = kill(START, 44, 'TERM'); assert.match(r.s.beaconSays, /rude/); assert.ok(pidOf(r.s, 'beacon'))
  r = kill(START, 44, 'USR1'); assert.equal(r.s.beaconSays, `beacon: hello agent. ${FAKE_FLAG}`)
  r = kill(START, 44, 'KILL'); assert.equal(pidOf(r.s, 'beacon'), undefined)
  assert.ok(pidOf(tick(r.s, 2).s, 'beacon'))
})
test("other users' processes: bash's real message", () => {
  assert.equal(kill(START, 1, 'KILL').out, 'bash: kill: (1) - Operation not permitted')
  assert.equal(kill(START, 45, 'TERM').out, 'bash: kill: (45) - Operation not permitted')
  assert.equal(kill(START, 9999, 'TERM').out, 'bash: kill: (9999) - No such process')
})
test('forest puts children under parents', () => {
  const f = forest(START).map((r) => `${r.depth}:${r.p.comm}`)
  assert.ok(f.indexOf('2:xmr-lite') === f.indexOf('1:sysupdated') + 1)
})

const FROM = new Date(2026, 11, 19, 17, 0) // Saturday 19 December 2026, 17:00
const runs = (line, system = false) => { const p = parse(line, system); assert.ok(p.ok, p.error); return nextRuns(p, FROM).map((d) => `${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`) }
test('cron next runs', () => {
  assert.equal(FROM.getDay(), 6)
  assert.deepEqual(runs('*/5 * * * * x'), ['12-19 17:05', '12-19 17:10', '12-19 17:15'])
  assert.deepEqual(runs('17 3 * * * root find /tmp -type f -mtime +7 -delete', true), ['12-20 3:17', '12-21 3:17', '12-22 3:17'])
  assert.deepEqual(runs('30 2 * * 1-5 x'), ['12-21 2:30', '12-22 2:30', '12-23 2:30'])
  assert.deepEqual(runs('0 9 1 * 1 x'), ['12-21 9:00', '12-28 9:00', '1-1 9:00'])
  assert.deepEqual(runs('0 0 * * sun x'), ['12-20 0:00', '12-27 0:00', '1-3 0:00'])
  assert.deepEqual(runs('0 0 * * 7 x'), ['12-20 0:00', '12-27 0:00', '1-3 0:00'])
  assert.deepEqual(runs('@monthly x'), ['1-1 0:00', '2-1 0:00', '3-1 0:00'])
  assert.deepEqual(runs('@reboot x'), [])
})
test('cron descriptions and errors', () => {
  const d = (l, sys = false) => describe(parse(l, sys))
  assert.equal(d('*/5 * * * * root x', true), 'Every 5 minutes, every day.')
  assert.equal(d('30 2 * * 1-5 x'), 'At 02:30 on weekdays.')
  assert.match(d('0 9 1 * 1 x'), /either one is enough/)
  assert.equal(parse('*/5 * * * * root cmd', true).user, 'root')
  assert.equal(parse('61 * * * * x').ok, false)
  assert.equal(parse('SHELL=/bin/bash').ok, false)
})
