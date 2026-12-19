/**
 * The life of one pull request (Git session 2, slide 28), against a ruleset on `main` like the one of raid stage 1:
 * require a pull request with 1 approval, and (the bonus stage) the `validate` status check.
 * Messages quoted as GitHub's are the ones seen in the workshop: the GH013 push rejection and the conflict banner.
 */

export type Check = 'running' | 'failed' | 'passed'
export type Review = 'none' | 'changes requested' | 'approved'
export type PrState = { review: Review; check: Check; conflict: boolean; merged: boolean }
export type Step = { who: string; what: string; tone?: 'bad' | 'good'; set: Partial<PrState>; why: string }

export const OPEN: PrState = { review: 'none', check: 'running', conflict: false, merged: false }

export const STEPS: Step[] = [
  { who: 'mira', what: 'opened this pull request: feature/login → main', set: {}, why: 'The PR is open. The validate check starts on its own, and a review is required.' },
  { who: 'validate', what: 'failed: members/mira.md is missing role:', tone: 'bad', set: { check: 'failed' }, why: 'The robot caught a mistake before any human looked.' },
  { who: 'bob', what: 'requested changes: "innerHTML with user input is an XSS. Use textContent."', tone: 'bad', set: { review: 'changes requested' }, why: 'A real security bug. Request changes blocks the merge until it is addressed.' },
  { who: 'mira', what: 'pushed 1 commit: fix: use textContent, add role', set: { check: 'running' }, why: 'The fix goes on the same branch. The PR updates itself and the check runs again.' },
  { who: 'validate', what: 'passed', tone: 'good', set: { check: 'passed' }, why: 'One requirement met. Still waiting for an approval.' },
  { who: 'bob', what: 'approved these changes', tone: 'good', set: { review: 'approved' }, why: 'Bob has write access, so his approval counts. 1 of 1.' },
  { who: 'alice', what: 'merged another PR into main, touching the same line', tone: 'bad', set: { conflict: true }, why: 'main moved under this branch and now conflicts with it (raid stage 4).' },
  { who: 'mira', what: 'merged main into feature/login and resolved the conflict', set: { conflict: false }, why: '`git pull origin main --no-rebase`, resolve, commit, push. Every rule is met.' },
  { who: 'mira', what: 'merged this pull request into main', tone: 'good', set: { merged: true }, why: 'Reviewed by a human, checked by a robot, no conflict.' },
]

export function stateAt(k: number): PrState {
  let s = { ...OPEN }
  for (let i = 0; i < k; i++) s = { ...s, ...STEPS[i].set }
  return s
}

export type Requirement = { label: string; ok: boolean; detail: string }
export function requirements(s: PrState): Requirement[] {
  return [
    { label: 'Review', ok: s.review === 'approved', detail: s.review === 'approved' ? '1 of 1 approval' : s.review === 'changes requested' ? 'changes requested' : '0 of 1 approval' },
    { label: 'validate', ok: s.check === 'passed', detail: s.check === 'running' ? 'running…' : s.check },
    { label: 'Conflicts', ok: !s.conflict, detail: s.conflict ? 'This branch has conflicts that must be resolved' : 'none' },
  ]
}

/** clicking "Merge pull request" now */
export function tryMerge(s: PrState, rulesOn: boolean): { ok: boolean; reasons: string[] } {
  if (s.merged) return { ok: false, reasons: ['Already merged.'] }
  const reasons: string[] = []
  if (s.conflict) reasons.push('This branch has conflicts that must be resolved.') // GitHub can't merge a conflict, ruleset or not
  if (rulesOn) {
    if (s.review !== 'approved') reasons.push('The ruleset requires 1 approving review from someone with write access.')
    if (s.check !== 'passed') reasons.push(`The ruleset requires the validate check to pass (it is ${s.check === 'running' ? 'still running' : 'failing'}).`)
  }
  return { ok: reasons.length === 0, reasons }
}

export const PUSH_REJECTED = `remote: error: GH013: Repository rule violations found for refs/heads/main.
remote: - Changes must be made through a pull request.`

/** skipping the PR: pushing straight to main */
export function tryPush(rulesOn: boolean): { ok: boolean; output: string } {
  return rulesOn ? { ok: false, output: PUSH_REJECTED } : { ok: true, output: 'To github.com:raid-owls/raid.git\n   1f0c2a9..8d3e7b4  main -> main' }
}
