/**
 * Level 6 of Git Quest: the real conflict (reproduced with git 2.53 on the quest repository) and the checks
 * the Quest Master ran on the result, in the same order and with the same messages (checks.py, check_intel).
 */

export const HEAD_PART = `##################################################
   SECURINETS ENIT  ::  OPERATION GIT QUEST
##################################################
objective: master version control, leave no trace
           (except beautiful commits)
`
export const OURS = 'codename: NightOwl\n'
export const THEIRS = 'codename: REDACTED-BY-HQ\n'
export const TAIL = `status:   STANDBY
clearance: LEVEL-5
##################################################
`
export const CONFLICTED = `${HEAD_PART}<<<<<<< HEAD\n${OURS}=======\n${THEIRS}>>>>>>> upstream/intel-update\n${TAIL}`
export const MY_CODENAME = 'NightOwl'

export type Choice = 'ours' | 'theirs' | 'both'
export function resolve(choice: Choice): string {
  const mid = choice === 'ours' ? OURS : choice === 'theirs' ? THEIRS : OURS + THEIRS
  return HEAD_PART + mid + TAIL
}

/** the bot's own regex (checks.py MARKER_RE), applied line by line */
const MARKER_RE = /^(<<<<<<<|>>>>>>>)( |$)|^=======$/
export const markerLines = (text: string) =>
  text.split('\n').map((l, i) => ({ n: i + 1, l })).filter(({ l }) => MARKER_RE.test(l))

/** key: value fields, exactly as the bot's parse_fields reads them (first occurrence wins) */
function fields(text: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const line of text.split('\n')) {
    const m = /^\s*[-*]?\s*([A-Za-z_]+)\s*:\s*(.*?)\s*$/.exec(line)
    if (m && !line.trim().startsWith('<!--') && !(m[1].toLowerCase() in out)) out[m[1].toLowerCase()] = m[2].replace(/^[`*_ ]+|[`*_ ]+$/g, '')
  }
  return out
}

export type Verdict = { ok: boolean; reason: string; hint?: string }
export function check(text: string): Verdict {
  const markers = markerLines(text)
  if (markers.length) {
    return { ok: false, reason: `Conflict markers were committed: \`${markers[0].n}:${markers[0].l}\``, hint: 'Open the file, delete the lines <<<<<<<, =======, >>>>>>>, keep the right content, git add, git commit, git push.' }
  }
  const f = fields(text)
  if ((f.clearance ?? '').toUpperCase() !== 'LEVEL-5') return { ok: false, reason: 'The line `clearance: LEVEL-5` from HQ is missing in `mission/briefing.txt`.', hint: 'When resolving, keep both: your codename and HQ\'s clearance line.' }
  const code = f.codename ?? ''
  if (['TBD', 'REDACTED-BY-HQ', ''].includes(code.toUpperCase())) return { ok: false, reason: `\`mission/briefing.txt\` says \`codename: ${code}\`: HQ's version won.`, hint: 'Resolve in your favour: the codename line must keep YOUR codename.' }
  if (code.toLowerCase() !== MY_CODENAME.toLowerCase()) return { ok: false, reason: `\`briefing.txt\` codename (\`${code}\`) ≠ your agent file codename (\`${MY_CODENAME}\`).`, hint: 'Use the same codename in both files.' }
  return { ok: true, reason: 'Level 6 passed.' }
}
