// Must-pass checks for CentralizedVsDistributed (COMPONENTS.md): "Server down" stops commits only in the
// centralized model; distributed clones keep the full history.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, setMode, toggleServer, commit, log, historyHolders, canCommit, SVN_DOWN } from '../../src/lib/course/cvd.ts'

test('centralized, server up: commit reaches the server', () => {
  const s = commit(initial('centralized'), 'alice')
  assert.equal(s.out.ok, true)
  assert.equal(s.server.length, 4)
  assert.match(s.out.lines.at(-1), /^Committed revision 4\.$/)
  assert.ok(s.devs.every((d) => d.history === null), 'developers hold files only')
})

test('centralized, server down: commit and log both fail, nothing changes', () => {
  const down = toggleServer(initial('centralized'))
  assert.equal(canCommit(down), false)
  const c = commit(down, 'bob')
  assert.equal(c.out.ok, false)
  assert.deepEqual(c.out.lines, [SVN_DOWN])
  assert.equal(c.server.length, 3)
  assert.equal(log(down, 'bob').out.ok, false)
  assert.deepEqual(historyHolders(down), [])
})

test('distributed, server down: everyone commits and reads history locally', () => {
  let s = toggleServer(initial('distributed'))
  assert.equal(canCommit(s), true)
  s = commit(s, 'carol')
  assert.equal(s.out.ok, true)
  assert.match(s.out.lines[0], /^\[main [0-9a-f]{7}\] /)
  assert.equal(s.devs.find((d) => d.name === 'carol').history.length, 4)
  assert.equal(s.devs.find((d) => d.name === 'alice').history.length, 3, 'a local commit does not touch other clones')
  assert.equal(s.server.length, 3, 'nor the server')
  const l = log(s, 'carol')
  assert.equal(l.out.ok, true)
  assert.equal(l.out.lines[0].slice(0, 7), s.out.lines[0].slice(6, 13), 'log shows the hash commit printed')
  assert.deepEqual(historyHolders(s), ['alice', 'bob', 'carol', 'dave'])
})

test('every clone starts with the same commits under the same hashes', () => {
  const s = initial('distributed')
  const ids = s.devs.map((d) => d.history.map((c) => c.id).join())
  assert.equal(new Set(ids).size, 1)
  assert.deepEqual(s.server.map((c) => c.id), s.devs[0].history.map((c) => c.id))
})

test('switching model keeps the server state and resets history', () => {
  const s = setMode(commit(toggleServer(initial('centralized')), 'alice'), 'distributed')
  assert.equal(s.down, true)
  assert.equal(s.mode, 'distributed')
  assert.equal(s.devs[0].history.length, 3)
})
