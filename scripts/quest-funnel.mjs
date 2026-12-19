// Aggregates the Git Quest funnel from the PUBLIC issue labels of the quest repositories and writes
// content/data/quest-funnel.json. Only counts are written: no logins, no issue numbers.
// Run: node scripts/quest-funnel.mjs   (needs `gh` logged in, or GH_TOKEN; read-only API calls)
// A `level-N` / `raid-N` label means the bot verified that level/stage (see bot.py: labels are added for new passes).
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

// the organiser's own test and admin accounts: their dry runs are not participants
const OWN = new Set(['7ankalis', 'tahamarweni', 'securinets-enit'])

function all(repo) {
  const out = []
  for (let page = 1; ; page++) {
    const batch = JSON.parse(execFileSync('gh', ['api', `repos/securinets-enit/${repo}/issues?state=all&per_page=100&page=${page}`], { encoding: 'utf8', maxBuffer: 64 << 20 }))
    out.push(...batch)
    if (batch.length < 100) return out
  }
}
const issues = (repo) => all(repo)
  .filter((i) => !i.pull_request && !OWN.has(i.user.login))
  .map((i) => ({ who: i.user.login, labels: new Set(i.labels.map((l) => l.name)) }))

function solo(list, kind, levels) {
  // one participant can open several issues: merge their labels
  const by = new Map()
  for (const i of list) if (i.labels.has(kind)) by.set(i.who, new Set([...(by.get(i.who) ?? []), ...i.labels]))
  const people = [...by.values()]
  return {
    started: people.length,
    reached: levels.map((n) => ({ level: n, count: people.filter((l) => l.has(`level-${n}`)).length })),
    finished: people.filter((l) => l.has('finished')).length,
  }
}
function raid(list) {
  const teams = list.filter((i) => i.labels.has('raid')).map((i) => i.labels) // one issue per team
  return {
    started: teams.length,
    reached: [1, 2, 3, 4, 5, 6].map((n) => ({ stage: n, count: teams.filter((l) => l.has(`raid-${n}`)).length })),
    finished: teams.filter((l) => l.has('raid-finished')).length,
  }
}

const s1 = issues('git-quest'), s2 = issues('git-quest-2')
const out = {
  pulled: new Date().toISOString().slice(0, 10),
  source: 'public issue labels of github.com/securinets-enit/git-quest and git-quest-2, excluding the organiser’s own test accounts',
  session1: solo(s1, 'quest', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  session2: solo(s2, 'quest', [0, 1, 2, 3, 4, 5, 6]),
  raid: raid(s2),
}
writeFileSync(new URL('../content/data/quest-funnel.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')
console.log(JSON.stringify(out))
