/**
 * `git rebase -i main` on the season-2 quest branch messy/login (5 commits by Mira Frontend), replayed onto a newer main.
 * Each commit is modelled by the version of each file before and after it; a commit applies only if the file is
 * currently in the version it expects, which is what decides conflicts for this branch. Messages follow Git:
 * squash joins messages (blank line between), fixup keeps the previous one, reword uses the new message.
 * Checked against real git 2.53 runs of 16 todo lists (scripts/course-checks/rebase.test.mjs).
 */

export type Cmd = 'pick' | 'reword' | 'squash' | 'fixup' | 'drop'
export const CMDS: Cmd[] = ['pick', 'reword', 'squash', 'fixup', 'drop']
export type Commit = { id: string; msg: string; files: Record<string, [string | null, string]> }
export type Line = { cmd: Cmd; i: number }

export const MESSY: Commit[] = [
  { id: '1a2b3c4', msg: 'wip', files: { 'app/login.html': [null, 'empty form'] } },
  { id: '2b3c4d5', msg: 'add login form', files: { 'app/login.html': ['empty form', 'form (typo)'] } },
  { id: '3c4d5e6', msg: 'fix', files: { 'app/login.html': ['form (typo)', 'form'] } },
  { id: '4d5e6f7', msg: 'fix again', files: { 'app/login.js': [null, 'with console.log'] } },
  { id: '5e6f7a8', msg: 'remove console.log', files: { 'app/login.js': ['with console.log', 'clean'] } },
]
export const START: Line[] = MESSY.map((_, i) => ({ cmd: 'pick', i }))
export const CLEAN: Line[] = MESSY.map((_, i) => ({ cmd: i ? 'squash' : 'pick', i }))
export const CLEAN_MSG = 'feat: add login form'

export type Result =
  | { ok: true; log: { id: string; msg: string; from: number[] }[]; output: string }
  | { ok: false; stoppedAt: number | null; output: string }

const NEW = ['9e1d2c7', 'b84f0a3', '3c7e95d', 'e05a1b6', '71d4c8f']
const ADVICE = `hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
`

/** run the todo; `rewords` maps a line index to the message typed in the editor; `squashMsg` maps the index of the
 *  line that starts a squash group to the message typed in the second editor (default: Git's combined message) */
export function rebase(todo: Line[], rewords: Record<number, string> = {}, squashMsg: Record<number, string> = {}): Result {
  const first = todo.find((l) => l.cmd !== 'drop')
  if (first && (first.cmd === 'squash' || first.cmd === 'fixup')) {
    return { ok: false, stoppedAt: null, output: `error: cannot '${first.cmd}' without a previous commit\nYou can fix this with 'git rebase --edit-todo' and then run 'git rebase --continue'.\nOr you can abort the rebase with 'git rebase --abort'.\n` }
  }
  const files: Record<string, string | null> = {}
  const out: { msg: string; from: number[]; head: number; hasSquash: boolean }[] = []
  for (let n = 0; n < todo.length; n++) {
    const { cmd, i } = todo[n]
    if (cmd === 'drop') continue
    const c = MESSY[i]
    for (const [f, [from, to]] of Object.entries(c.files)) {
      const cur = files[f] ?? null
      if (cur !== from) {
        const conflict = cur === null
          ? `CONFLICT (modify/delete): ${f} deleted in HEAD and modified in ${c.id} (${c.msg}).  Version ${c.id} (${c.msg}) of ${f} left in tree.`
          : `Auto-merging ${f}\nCONFLICT (content): Merge conflict in ${f}`
        return { ok: false, stoppedAt: n, output: `error: could not apply ${c.id}... ${c.msg}\n${ADVICE}Could not apply ${c.id}... ${c.msg}\n${conflict}\n` }
      }
      files[f] = to
    }
    if (cmd === 'squash' || cmd === 'fixup') {
      const top = out[out.length - 1]
      top.from.push(i)
      if (cmd === 'squash') { top.msg += `\n\n${c.msg}`; top.hasSquash = true }
    } else out.push({ msg: cmd === 'reword' ? (rewords[n] ?? c.msg) : c.msg, from: [i], head: n, hasSquash: false })
  }
  const log = out.map((o, k) => ({ id: NEW[k], msg: o.hasSquash && squashMsg[o.head] !== undefined ? squashMsg[o.head] : o.msg, from: o.from })).reverse()
  return { ok: true, log, output: 'Successfully rebased and updated refs/heads/feature/login.\n' }
}

export const subject = (m: string) => m.split('\n')[0]
export function todoText(todo: Line[]) {
  return todo.map(({ cmd, i }) => `${cmd.padEnd(6)} ${MESSY[i].id} ${MESSY[i].msg}`).join('\n')
}
