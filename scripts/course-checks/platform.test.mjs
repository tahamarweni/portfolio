// LoadTestChart / ArchitectureDiagram checks: numbers are FACTS.md's, ordered, and the diagram is consistent.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { RUNS, NODES, EDGES } from '../../src/lib/course/lighthouse/platform.ts'

test('percentiles are ordered', () => {
  for (const r of RUNS) {
    assert.ok(r.lab[0] <= r.lab[1] && r.lab[1] <= r.lab[2])
    assert.ok(r.incident[0] <= r.incident[1] && r.web[0] <= r.web[1])
  }
})
const FACTS = new URL('../../../../../blog-series-brief/FACTS.md', import.meta.url)
test('numbers match FACTS.md', { skip: !existsSync(FACTS) && 'brief folder not present' }, () => {
  const rows = readFileSync(FACTS, 'utf8').split('\n').filter((l) => /^\| (all 50|50 logins)/.test(l))
  assert.equal(rows.length, 2)
  rows.forEach((row, i) => {
    const n = [...row.split('|').slice(2).join('|').matchAll(/(\d+(?:\.\d+)?) ?(s|ms)\b/g)].map((m) => +m[1])
    const r = RUNS[i]
    assert.deepEqual(n, [...r.lab, ...r.incident, ...r.web])
    assert.match(row, new RegExp(r.ok))
  })
})
test('diagram edges point at nodes, no addresses anywhere', () => {
  const ids = new Set(NODES.map((n) => n.id))
  for (const e of EDGES) assert.ok(ids.has(e.from) && ids.has(e.to), `${e.from}->${e.to}`)
  assert.doesNotMatch(JSON.stringify({ NODES, EDGES }), /\b\d+\.\d+\.\d+\.\d+\b/)
})
