// GitHashPlayground must-pass: SHA-1 of "blob <bytes>\0<content>" equals `git hash-object --stdin`
// (hello\n, the empty file, a UTF-8 line with é: count BYTES, not characters), and commit ids match real git.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { hashObject, byteLength, commitText, hashChain, DEMO_CHAIN, DEMO_IDS } from '../../src/lib/course/git-objects.ts'

const fx = JSON.parse(readFileSync(new URL('./fixtures/git.json', import.meta.url)))

test('blob ids equal git hash-object --stdin', async () => {
  for (const b of fx.blobs) assert.equal(await hashObject('blob', b.content), b.sha, JSON.stringify(b.content))
})

test('size is counted in bytes: "é" is 2 bytes', () => {
  assert.equal(byteLength('café au lait\n'), 14)
  assert.equal('café au lait\n'.length, 13)
})

test('commit text equals git cat-file -p, and its hash equals the commit id', async () => {
  const chain = await hashChain(DEMO_CHAIN)
  chain.forEach((c, i) => {
    assert.equal(c.text, fx.chains.original[i].raw)
    assert.equal(c.id, fx.chains.original[i].id)
  })
  assert.deepEqual(DEMO_IDS, fx.chains.original.map((c) => c.id))
})

test('changing one character in the first commit changes every later id, as in real git', async () => {
  const edited = DEMO_CHAIN.map((c, i) => (i === 0 ? { ...c, message: 'init: Project skeleton' } : c))
  const chain = await hashChain(edited)
  assert.deepEqual(chain.map((c) => c.id), fx.chains.edited.map((c) => c.id))
  chain.forEach((c, i) => assert.notEqual(c.id, DEMO_IDS[i]))
})

test('commitText omits parent for a root commit', () => {
  assert.ok(!commitText({ ...DEMO_CHAIN[0] }).includes('parent'))
})
