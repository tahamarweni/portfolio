// QuestFunnelChart must-pass: a committed JSON of aggregate counts with its pull date; no usernames in the file.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const raw = readFileSync(new URL('../../content/data/quest-funnel.json', import.meta.url), 'utf8')
const f = JSON.parse(raw)
test('pull date', () => assert.match(f.pulled, /^\d{4}-\d{2}-\d{2}$/))
test('only numbers and fixed keys', () => {
  const allowed = new Set(['pulled', 'source', 'session1', 'session2', 'raid', 'started', 'reached', 'finished', 'level', 'stage', 'count'])
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk)
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { assert.ok(allowed.has(k), `key ${k}`); if (!['pulled', 'source'].includes(k)) walk(x) }
    else assert.equal(typeof v, 'number')
  }
  walk(f)
  assert.doesNotMatch(raw, /7ankalis|tahamarweni|@/)
})
test('funnel is monotone', () => {
  for (const s of [f.session1, f.session2]) {
    assert.ok(s.reached[0].count <= s.started)
  }
})
