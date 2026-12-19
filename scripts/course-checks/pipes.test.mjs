// PipelineBuilder / StreamsDiagram must-pass checks, against real bash + coreutils with LC_ALL=C.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { gnuPath } from './gnu-path.mjs'
import { join } from 'node:path'
import { makeLog, pipeline, STAGES, ATTACKER, BUSY, REDIRS, wire } from '../../src/lib/course/lighthouse/pipes.ts'

const dir = mkdtempSync(join(tmpdir(), 'lh-pipes-'))
const log = makeLog()
writeFileSync(join(dir, 'access.log'), log.join('\n') + '\n')
const sh = (cmd) => spawnSync('bash', ['-c', cmd], { cwd: dir, encoding: 'utf8', env: { LC_ALL: 'C', PATH: gnuPath() } })
const real = (stages) => { const o = sh(['cat access.log', ...stages].join(' | ')).stdout; return o === '' ? [] : o.replace(/\n$/, '').split('\n') }

test('log: ~500 lines, documentation IPs only', () => {
  assert.ok(log.length > 400 && log.length < 600, String(log.length))
  for (const l of log) assert.match(l.split(' ')[0], /^(192\.0\.2|198\.51\.100|203\.0\.113)\.\d+$/)
})
test('the trap: busiest overall is not the top /admin client', () => {
  assert.deepEqual(pipeline(["cut -d' ' -f1", 'sort', 'uniq -c', 'sort -n', 'tail -1']).map((s) => s.trim().split(' ')[1]), [BUSY])
  assert.deepEqual(pipeline(["grep ' /admin'", "cut -d' ' -f1", 'sort', 'uniq -c', 'sort -n', 'tail -1']).map((s) => s.trim().split(' ')[1]), [ATTACKER])
})
// every pipeline of 1–3 stages, plus the long ones from the post
const combos = STAGES.map((s) => [s])
for (const a of STAGES) for (const b of STAGES) combos.push([a, b])
for (const a of ["grep ' /admin'", "cut -d' ' -f1", "cut -d' ' -f9"]) for (const b of STAGES) for (const c of STAGES) combos.push([a, b, c])
combos.push(["grep ' /admin'", "cut -d' ' -f1", 'sort', 'uniq -c', 'sort -n', 'tail -1'], ["cut -d' ' -f1", 'uniq -c', 'sort -rn', 'head -5'], ["grep -v ' 200 '", "cut -d' ' -f9", 'sort', 'uniq -c', 'sort -rn'])
test(`browser tools equal real coreutils on ${combos.length} pipelines`, () => {
  for (const c of combos) assert.deepEqual(pipeline(c), real(c), c.join(' | '))
})
test('redirections wire fds exactly as bash does', () => {
  writeFileSync(join(dir, 'in.txt'), 'IN\n')
  for (const r of REDIRS) {
    const res = sh(`rm -f out.txt err.txt; echo OLD > out.txt; p(){ read -t 0.1 x; echo "OUT$x"; echo ERR >&2; }; p ${r.replace('grep x', "sed 's/^/piped:/'")}`)
    const out = readFileSync(join(dir, 'out.txt'), 'utf8'), err = existsSync(join(dir, 'err.txt')) ? readFileSync(join(dir, 'err.txt'), 'utf8') : ''
    const where = (word) => {
      const piped = res.stdout.includes(`piped:${word}`)
      if (piped) return 'grep (pipe)'
      if (res.stdout.includes(word) || res.stderr.includes(word)) return 'terminal'
      if (out.includes(word)) return out.startsWith('OLD') ? 'out.txt (append)' : 'out.txt'
      if (err.includes(word)) return 'err.txt'
      return '/dev/null'
    }
    const w = wire(r)
    assert.equal(w[1], where('OUT'), `${r} stdout`)
    assert.equal(w[2], where('ERR'), `${r} stderr`)
    assert.equal(w[0] === 'in.txt', res.stdout.includes('OUTIN') || out.includes('OUTIN'), `${r} stdin`)
  }
})
