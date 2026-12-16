import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../../', import.meta.url))
export const posts = join(root, 'content/posts')
export const covers = join(root, 'design/covers')

// Read the order from the articles themselves. Fail before writing if a part is missing.
export function series(name, count) {
  const parts = []
  for (const dir of readdirSync(posts, { withFileTypes: true })) {
    if (!dir.isDirectory() || !existsSync(join(posts, dir.name, 'index.md'))) continue
    const article = readFileSync(join(posts, dir.name, 'index.md'), 'utf8')
    const front = article.split('---')[1]
    if (front?.match(/^series: "(.+)"$/m)?.[1] !== name) continue
    const index = Number(front.match(/^seriesOrder: (\d+)/m)[1])
    if (parts[index]) throw Error('Duplicate part ' + index)
    parts[index] = dir.name
  }
  if (parts.length !== count || parts.includes(undefined)) throw Error('Incomplete series ' + name)
  return parts
}

export async function launch() {
  const require = createRequire(import.meta.url)
  const cache = join(homedir(), '.npm/_npx')
  let chromium
  try {
    chromium = require('playwright').chromium
  } catch {
    const installed = readdirSync(cache).map(d => join(cache, d))
    chromium = require(require.resolve('playwright', { paths: installed })).chromium
  }
  return chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' })
}
