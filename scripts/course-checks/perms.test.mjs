// ChmodCalculator / DirPermissionSim must-pass checks, against real chmod, stat and permission errors.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { gnuPath } from './gnu-path.mjs'
import { join } from 'node:path'
import { chmod, toLs, toOctal, dirOp, DIR_OPS, classBits } from '../../src/lib/course/lighthouse/chmod.ts'

const dir = mkdtempSync(join(tmpdir(), 'lh-perm-'))
const sh = (cmd) => spawnSync('bash', ['-c', `umask 022; ${cmd}`], { cwd: dir, encoding: 'utf8', env: { LC_ALL: 'C', PATH: gnuPath() } })
writeFileSync(join(dir, 'f'), '')

test('octal → ls string equals stat %A', () => {
  for (const m of [0o644, 0o755, 0o600, 0o777, 0o000, 0o640, 0o4755, 0o4644, 0o2755, 0o1777, 0o1776, 0o2745, 0o7777, 0o6711]) {
    const r = sh(`chmod ${m.toString(8)} f && stat -c '%a %A' f`).stdout.trim()
    assert.equal(`${parseInt(r.split(' ')[0], 8).toString(8)} -${toLs(m)}`, `${m.toString(8)} ${r.split(' ')[1]}`, m.toString(8))
    assert.equal(parseInt(toOctal(m), 8), m)
  }
})
const STARTS = [0o644, 0o600, 0o755, 0o4755, 0o1777, 0o000, 0o751]
const ARGS = ['u+x', '+x', 'a+x', 'go-w', '-w', 'a=r', '=r', 'u=rwx,g=rx,o=', 'o-rwx', 'g+w', '+w', 'u-s', 'u+s', 'g+s', '+t', 'o+t', 'u=rw', 'ug+x', 'a-x', 'u+X', 'a+X', 'go=', '640', '4755', 'u+rwx,go-rwx']
test(`symbolic chmod equals real chmod (${STARTS.length * ARGS.length} cases)`, () => {
  for (const s of STARTS) for (const a of ARGS) {
    const r = sh(`chmod ${s.toString(8)} f && chmod ${a} f; stat -c '%a' f`).stdout.trim()
    const mine = chmod(s, a)
    assert.equal(typeof mine === 'number' ? mine.toString(8) : mine.error, parseInt(r, 8).toString(8), `${s.toString(8)} + ${a}`)
  }
  assert.ok('error' in chmod(0o644, 'u+q'))
})
test('directory rwx: every owner triple, every operation, same success and message as real tools', () => {
  for (let b = 0; b < 8; b++) {
    for (const op of Object.keys(DIR_OPS)) {
      const r = sh(`rm -rf case; mkdir case; echo 'case notes' > case/notes.txt; chmod 644 case/notes.txt; chmod ${b}00 case; ${DIR_OPS[op]} 2>&1 && echo __OK; chmod 700 case`)
      const out = r.stdout.trim()
      const m = dirOp(b, op)
      assert.equal(m.ok, out.endsWith('__OK'), `${b} ${op}: ${out}`)
      if (!m.ok) assert.equal(m.out, out.replace(/^bash: line \d+: /, 'bash: '), `${b} ${op}`)
      else if (m.out) assert.equal(out.replace(/\n?__OK$/, ''), m.out, `${b} ${op}`)
    }
  }
})
test('class selection: owner bits apply to the owner even when others have more', () => {
  assert.equal(classBits(0o077, 'owner'), 0)
  assert.equal(classBits(0o750, 'group'), 5)
  assert.equal(classBits(0o750, 'other'), 0)
})
