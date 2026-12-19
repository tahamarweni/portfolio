// MissionTerminal must-pass: uses the real `mission` output from the kit (flag replaced by a fake).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { missionList, TOTAL, ALL, firstMinute, FAKE_FLAG } from '../../src/lib/course/lighthouse/mission.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/linux.json', import.meta.url)))
test('mission list equals the kit script output', () => assert.equal(missionList(), fx.mission.list))
test('28 challenges, 3,950 points (FACTS.md)', () => { assert.equal(ALL.length, 28); assert.equal(TOTAL, 3950) })
test('no real flag in the replay', () => {
  const s = firstMinute()
  assert.ok(s.includes(FAKE_FLAG))
  assert.doesNotMatch(s, /SecurinetsENIT\{[0-9a-f]{32}\}/)
})
