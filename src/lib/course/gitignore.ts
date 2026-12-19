/**
 * A .gitignore matcher for one root .gitignore, following gitignore(5):
 * - blank lines and lines starting with # are ignored; ! negates; the LAST matching pattern wins;
 * - a trailing / matches directories only;
 * - a / at the start or in the middle anchors the pattern to the .gitignore's folder; otherwise it matches at any depth;
 * - * and ? never match /, ** matches across folders;
 * - a file inside an ignored folder can't be re-included ("it is not possible to re-include a file if a parent
 *   directory of that file is excluded").
 * Checked against `git check-ignore --no-index` (git 2.53) in scripts/course-checks/gitignore.test.mjs.
 */

export type Rule = { line: number; text: string; negate: boolean; dirOnly: boolean; anchored: boolean; re: RegExp }

function globToRegex(glob: string): string {
  let out = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === '*') {
      if (glob[i + 1] === '*') {
        const atStart = i === 0, slashAfter = glob[i + 2] === '/', atEnd = i + 2 === glob.length
        if ((atStart || glob[i - 1] === '/') && slashAfter) { out += '(?:.*/)?'; i += 2; continue } // **/ : zero or more folders
        if (glob[i - 1] === '/' && atEnd) { out += '.*'; i += 1; continue }                          // /** : everything inside
        out += '[^/]*'; i += 1; continue                                                              // other ** acts like *
      }
      out += '[^/]*'
    } else if (c === '?') out += '[^/]'
    else if (c === '[') {
      const j = glob.indexOf(']', i + 2)
      if (j === -1) { out += '\\['; continue }
      let cls = glob.slice(i + 1, j)
      if (cls[0] === '!') cls = '^' + cls.slice(1)
      out += `[${cls.replace(/\\/g, '\\\\')}]`
      i = j
    } else if (c === '\\' && i + 1 < glob.length) { out += glob[++i].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') }
    else out += c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
  }
  return out
}

export function parse(text: string): Rule[] {
  const rules: Rule[] = []
  text.split('\n').forEach((raw, idx) => {
    let t = raw.replace(/(?<!\\)\s+$/, '')
    if (!t || t.startsWith('#')) return
    let negate = false
    if (t.startsWith('!')) { negate = true; t = t.slice(1) }
    else if (t.startsWith('\\!') || t.startsWith('\\#')) t = t.slice(1)
    let dirOnly = false
    if (t.endsWith('/')) { dirOnly = true; t = t.slice(0, -1) }
    if (!t) return
    const anchored = t.includes('/')
    if (t.startsWith('/')) t = t.slice(1)
    rules.push({ line: idx + 1, text: raw.trim(), negate, dirOnly, anchored, re: new RegExp(`^${globToRegex(t)}$`) })
  })
  return rules
}

function lastMatch(rules: Rule[], path: string, isDir: boolean): Rule | null {
  const base = path.slice(path.lastIndexOf('/') + 1)
  let hit: Rule | null = null
  for (const r of rules) {
    if (r.dirOnly && !isDir) continue
    if (r.re.test(r.anchored ? path : base)) hit = r
  }
  return hit
}

export type Verdict = { ignored: boolean; by: Rule | null; viaDir?: string }

/** is this file (a path relative to the repository root) ignored, and which rule decided it */
export function check(rules: Rule[], path: string): Verdict {
  const parts = path.split('/')
  for (let i = 1; i < parts.length; i++) {
    const dir = parts.slice(0, i).join('/')
    const r = lastMatch(rules, dir, true)
    if (r && !r.negate) return { ignored: true, by: r, viaDir: dir } // excluded folder: nothing inside can come back
  }
  const r = lastMatch(rules, path, false)
  return { ignored: !!r && !r.negate, by: r }
}
