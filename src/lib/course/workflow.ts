/**
 * Two real Git Quest workflows, as GitHub Actions runs them: an event → the workflow's `on:` → the job's `if:` →
 * steps in order; a failing step fails the job and the remaining steps don't run.
 * Quest CI log lines are the ones `.github/quest/ci_inspect.py` prints; Quest Master's describe what bot.py does.
 */

export type EventId = 'push' | 'dispatch' | 'check' | 'chat' | 'issue'
export const EVENTS: { id: EventId; label: string; event: string; where: 'fork' | 'hq' }[] = [
  { id: 'push', label: 'git push to main (your fork)', event: 'push', where: 'fork' },
  { id: 'dispatch', label: 'Run workflow button (your fork)', event: 'workflow_dispatch', where: 'fork' },
  { id: 'issue', label: 'open a [QUEST] issue (HQ)', event: 'issues: opened', where: 'hq' },
  { id: 'check', label: 'comment /check (HQ)', event: 'issue_comment: created', where: 'hq' },
  { id: 'chat', label: 'comment "thanks!" (HQ)', event: 'issue_comment: created', where: 'hq' },
]

export type StepState = 'success' | 'failure' | 'skipped'
export type RunStep = { name: string; state: StepState; log: string[] }
export type Run = { workflow: string; file: string; event: string; job: string; jobRan: boolean; why: string; steps: RunStep[]; conclusion: 'success' | 'failure' | 'skipped' }

const CI_OK = [
  '🛰️  Quest CI — booting inspection droid…', '   repository owner : agent', '   agent file       : agents/agent.md', '',
  '   ✅ agent    : agent', '   ✅ codename : NightOwl', '   ✅ motto    : Hack fast, defend faster', '', '🟢 All systems online. Welcome aboard, agent.',
]
const CI_FAIL = [
  '🛰️  Quest CI — booting inspection droid…', '   repository owner : agent', '   agent file       : agents/agent.md', '',
  "Error: Missing field 'motto:' → every agent needs a motto — add a line like  motto: Hack fast, defend faster",
  "   ❌ Missing field 'motto:' → every agent needs a motto — add a line like  motto: Hack fast, defend faster",
  '', '🔴 Inspection FAILED — fix the items above, commit, push. CI will run again automatically.', 'Error: Process completed with exit code 1.',
]

function steps(defs: { name: string; ok: boolean; log: string[] }[]): { steps: RunStep[]; ok: boolean } {
  const out: RunStep[] = []
  let failed = false
  for (const d of defs) {
    if (failed) { out.push({ name: d.name, state: 'skipped', log: [] }); continue }
    out.push({ name: d.name, state: d.ok ? 'success' : 'failure', log: d.log })
    if (!d.ok) failed = true
  }
  return { steps: out, ok: !failed }
}

export function run(id: EventId, broken: boolean): Run {
  const ev = EVENTS.find((e) => e.id === id)!
  if (ev.where === 'fork') {
    const r = steps([
      { name: 'Set up job', ok: true, log: ['Runner: ubuntu-latest (a fresh virtual machine)', 'GITHUB_TOKEN permissions: contents: read'] },
      { name: '📥 Checkout your code', ok: true, log: ['uses: actions/checkout@v5', 'checked out main of agent/git-quest'] },
      { name: '🔍 Inspect your agent file', ok: !broken, log: ['run: python3 .github/quest/ci_inspect.py "$OWNER"', ...(broken ? CI_FAIL : CI_OK)] },
      { name: 'Complete job', ok: true, log: ['Cleaning up: the virtual machine is destroyed'] },
    ])
    return { workflow: '🛰️ Quest CI', file: '.github/workflows/quest-ci.yml', event: ev.event, job: 'inspect', jobRan: true,
      why: id === 'push' ? '`on: push: branches: [main]` matches, and `if: github.event.repository.fork == true` holds in your fork.' : '`on: workflow_dispatch` adds the Run workflow button.',
      steps: r.steps, conclusion: r.ok ? 'success' : 'failure' }
  }
  if (id === 'chat') {
    return { workflow: '🤖 Quest Master', file: '.github/workflows/quest-bot.yml', event: ev.event, job: 'quest', jobRan: false,
      why: 'The workflow starts (every comment is an issue_comment event), but the job\'s `if:` requires the body to start with /check: the job is skipped, nothing runs.',
      steps: [], conclusion: 'skipped' }
  }
  const check = id === 'check'
  const r = steps([
    { name: 'Set up job', ok: true, log: ['Runner: ubuntu-latest', 'GITHUB_TOKEN permissions: contents: read, issues: write'] },
    { name: 'Checkout HQ (never a fork)', ok: true, log: ['uses: actions/checkout@v5 with persist-credentials: false', 'checked out securinets-enit/git-quest (HQ), not the student\'s fork'] },
    { name: 'Run the Quest Master', ok: true, log: [
      'run: python3 .github/quest/bot.py',
      'read the event JSON: issue author, comment author, labels',
      ...(check ? ['comment author == issue author: allowed', 'react 👀 on the comment'] : ['add the label quest']),
      'git clone --bare https://github.com/agent/git-quest.git   (no checkout: no files, no hooks)',
      'root commit of the fork == HQ\'s root commit: a real fork',
      ...(check ? ['level 4: git show main:team/roster.md has both lines; one roster commit by noreply@github.com (the web edit) … ok',
        'level 5: feature/gadget exists … but merge-base --is-ancestor feature/gadget main fails: not merged yet'] : ['level 0: fork found … ok']),
      'add labels: level-' + (check ? '4' : '0'), 'comment: the flag SecurinetsENIT{…} and the next mission',
    ] },
    { name: 'Complete job', ok: true, log: ['Cleaning up: QUEST_SALT never left this job'] },
  ])
  return { workflow: '🤖 Quest Master', file: '.github/workflows/quest-bot.yml', event: ev.event, job: 'quest', jobRan: true,
    why: check ? 'An issue_comment whose body starts with /check, on an issue (not a PR), in HQ (not a fork).' : 'issues: opened, and the title starts with [QUEST].',
    steps: r.steps, conclusion: r.ok ? 'success' : 'failure' }
}
