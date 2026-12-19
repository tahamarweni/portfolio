// WorkflowRunViewer must-pass: steps run in order; a failing step stops the job; shows which event triggered it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { run, EVENTS } from '../../src/lib/course/workflow.ts'

test('every run names its event', () => {
  for (const e of EVENTS) for (const b of [false, true]) assert.ok(run(e.id, b).event.length > 0)
})
test('a failing step stops the job: later steps are skipped', () => {
  const r = run('push', true)
  const i = r.steps.findIndex((s) => s.state === 'failure')
  assert.ok(i > 0)
  assert.ok(r.steps.slice(i + 1).every((s) => s.state === 'skipped' && s.log.length === 0))
  assert.ok(r.steps.slice(0, i).every((s) => s.state === 'success'))
  assert.equal(r.conclusion, 'failure')
})
test('green run: all steps succeed in order', () => {
  const r = run('push', false)
  assert.deepEqual(r.steps.map((s) => s.state), ['success', 'success', 'success', 'success'])
  assert.equal(r.conclusion, 'success')
})
test('a comment that is not /check: job skipped', () => {
  const r = run('chat', false)
  assert.equal(r.jobRan, false); assert.equal(r.steps.length, 0); assert.equal(r.conclusion, 'skipped')
})
test('the Quest Master never checks out the fork', () => {
  const logs = run('check', false).steps.flatMap((s) => s.log).join('\n')
  assert.match(logs, /clone --bare/)
  assert.doesNotMatch(logs, /SecurinetsENIT\{[0-9a-f]/) // never a real-looking flag
})
