// LinuxLayers / SyscallTrace / SchedulerTimeline must-pass checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LAYERS, TRACE_OK, TRACE_DENIED, schedule } from '../../src/lib/course/lighthouse/kernel.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/linux.json', import.meta.url))).strace
const norm = (s) => s.replace(/\s+/g, ' ')
test('layers list real examples', () => {
  const k = LAYERS.find((l) => l.id === 'kernel').examples.join(' ')
  assert.match(k, /scheduler/); assert.match(k, /driver/)
  assert.match(LAYERS.find((l) => l.id === 'libs').examples.join(' '), /glibc/)
})
test('cat trace equals a real strace of GNU cat', () => {
  assert.deepEqual(TRACE_OK.map((c) => norm(c.line)), fx.ok.map(norm))
  assert.deepEqual(TRACE_DENIED.map((c) => norm(c.line)), fx.denied.map(norm))
  assert.deepEqual(TRACE_OK.map((c) => c.line.split('(')[0]).filter((n) => ['openat', 'read', 'write', 'close'].includes(n)).slice(0, 4), ['openat', 'read', 'write', 'read'])
})
const procs = [{ name: 'miner', nice: 0, wants: 'always' }, { name: 'backup', nice: 0, wants: 'always' }, { name: 'bash', nice: 0, wants: 'bursts' }]
test('CPU time conserved: every slot on every core is used while something is runnable', () => {
  for (const cores of [1, 2]) {
    const { slots, cpu } = schedule(procs, cores, 50, [10, 30])
    const used = slots.flat().filter(Boolean).length
    assert.equal(Object.values(cpu).reduce((a, b) => a + b, 0), used * 4)
    assert.equal(used, slots.length * cores)
  }
})
test('more processes than cores: time slicing (both always-runnable processes get turns on 1 core)', () => {
  const { slots } = schedule(procs, 1, 20)
  const names = new Set(slots.map((r) => r[0]))
  assert.ok(names.has('miner') && names.has('backup'))
})
test('a waking bash runs right away', () => {
  const { slots } = schedule(procs, 1, 40, [17])
  assert.equal(slots[17][0], 'bash')
})
test('nice 19 gets a much smaller share', () => {
  const { cpu } = schedule([{ name: 'miner', nice: 19, wants: 'always' }, { name: 'backup', nice: 0, wants: 'always' }], 1, 400)
  assert.ok(cpu.miner * 10 < cpu.backup)
})
