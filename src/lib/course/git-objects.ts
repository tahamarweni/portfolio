/**
 * How Git names objects: SHA-1 of "<type> <size>\0<content>", where size is the content's length in BYTES.
 * Same result as `git hash-object` (blobs) and as the ids `git cat-file -p` shows (commits).
 * Checked against real git in scripts/course-checks/git-objects.test.mjs.
 */

const enc = new TextEncoder()

/** the exact bytes Git hashes for an object */
export function objectBytes(type: 'blob' | 'commit' | 'tree', content: string | Uint8Array): Uint8Array {
  const body = typeof content === 'string' ? enc.encode(content) : content
  const header = enc.encode(`${type} ${body.length}\0`)
  const out = new Uint8Array(header.length + body.length)
  out.set(header)
  out.set(body, header.length)
  return out
}

export async function sha1hex(bytes: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest('SHA-1', bytes as BufferSource)
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const hashObject = (type: 'blob' | 'commit', content: string) => sha1hex(objectBytes(type, content))

/** how many bytes a string is in UTF-8 (what Git counts), as opposed to its length in characters */
export const byteLength = (s: string) => enc.encode(s).length

/** the header as a reader should see it, with the NUL byte made visible */
export const visibleHeader = (type: string, content: string) => `${type} ${byteLength(content)}\\0`

// ---------- commits ----------

export type CommitFields = { tree: string; parent?: string; author: string; committer: string; message: string }

/** the text of a commit object, exactly as `git cat-file -p <commit>` prints it */
export function commitText(c: CommitFields): string {
  return [`tree ${c.tree}`, ...(c.parent ? [`parent ${c.parent}`] : []), `author ${c.author}`, `committer ${c.committer}`, '', c.message, ''].join('\n')
}

/** a three-commit history, taken from a real repository (see the fixture generator) */
const WHO = 'alice <alice@example.com> 1762246800 +0100'
export const DEMO_CHAIN: Omit<CommitFields, 'parent'>[] = [
  { tree: '5dadd1311caf60dbb1c640bf8060a87309319eee', author: WHO, committer: WHO, message: 'init: project skeleton' },
  { tree: '7811985edc58a00b9f6b8890b2ef33b1734a40a6', author: WHO, committer: WHO, message: 'feat: add login page' },
  { tree: '4e0608bb04ce4bd9b8ec781e276deb308cc26dc0', author: WHO, committer: WHO, message: 'fix: typo in README' },
]
/** their real ids, so the page can render them before any JavaScript runs */
export const DEMO_IDS = ['6b90ffbf7cfc1badebc9998b736ff98902a15d26', '527fb3e0b4c21439ea4ee3adec98c82c2e44157b', 'bebe4b8b1369d0d0fe5dc5b4932034b7c785ed1d']

/** recompute a chain: each commit names its parent by hash, so changing one commit changes every later id */
export async function hashChain(commits: Omit<CommitFields, 'parent'>[]): Promise<{ text: string; id: string }[]> {
  const out: { text: string; id: string }[] = []
  for (const c of commits) {
    const text = commitText({ ...c, parent: out.at(-1)?.id })
    out.push({ text, id: await hashObject('commit', text) })
  }
  return out
}
