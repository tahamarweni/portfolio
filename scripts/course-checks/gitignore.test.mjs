// GitignoreTester must-pass: same verdicts as `git check-ignore --no-index` for every recorded rule set,
// including the quest's must-ignore / must-keep lists, `.env*` hiding `.env.example`, `!.env.example`
// bringing it back, anchored patterns, and the impossibility of re-including a file in an ignored folder.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse, check } from '../../src/lib/course/gitignore.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url))).ignore

for (const c of fx.cases) {
  test(`rules ${JSON.stringify(c.rules)}`, () => {
    const rules = parse(c.rules)
    const got = fx.files.filter((f) => check(rules, f).ignored)
    assert.deepEqual(got, c.ignored)
  })
}

test('the quest answer: must-ignore and must-keep lists', () => {
  const rules = parse('.env\n*.log\nbuild/\n__pycache__/')
  for (const f of ['.env', 'debug.log', 'logs/app.log', 'build/app.bin', '__pycache__/x.pyc', 'app/__pycache__/greet.cpython-312.pyc']) assert.equal(check(rules, f).ignored, true, f)
  for (const f of ['.env.example', '.gitignore', 'app/config.txt', 'app/greet.js']) assert.equal(check(rules, f).ignored, false, f)
})

test('the deciding rule is reported, like check-ignore -v', () => {
  const v = check(parse('.env*\n!.env.example'), '.env.example')
  assert.equal(v.ignored, false)
  assert.equal(v.by.text, '!.env.example')
  assert.equal(check(parse('logs/\n!logs/keep.log'), 'logs/keep.log').viaDir, 'logs')
})
