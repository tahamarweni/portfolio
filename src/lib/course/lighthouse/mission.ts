/**
 * Operation Lighthouse: rounds and challenges exactly as in the kit (lighthouse/challenges.py), and what a participant
 * saw at minute one. `missionList()` reproduces the kit's `mission` command (colours removed); checked against the real
 * script's output in scripts/course-checks/mission.test.mjs. Flags are never real: FAKE_FLAG.
 */

export type Kind = 'flag' | 'answer' | 'auto'
export type Challenge = { id: string; title: string; points: number; kind: Kind }
export type Round = { id: string; name: string; tools: string; challenges: Challenge[] }

const c = (id: string, title: string, points: number, kind: Kind): Challenge => ({ id, title, points, kind })
export const ROUNDS: Round[] = [
  { id: 'r1', name: 'Get around', tools: 'ls · cd · find · cat · file', challenges: [
    c('r1-welcome', 'Badge in', 50, 'flag'), c('r1-hidden', 'Hidden in plain sight', 100, 'flag'), c('r1-dash', 'Weird names', 100, 'flag'),
    c('r1-maze', 'The maze', 150, 'flag'), c('r1-text', 'Which one is text?', 100, 'flag')] },
  { id: 'r2', name: 'Pipes & grep', tools: '| · grep · cut · sort · uniq · wc · > 2>', challenges: [
    c('r2-count', 'How big is it?', 100, 'answer'), c('r2-top', 'Top attacker', 150, 'answer'), c('r2-ops', 'Head count', 100, 'answer'),
    c('r2-needle', 'Needle', 150, 'flag'), c('r2-stderr', 'Noise', 150, 'flag')] },
  { id: 'r3', name: 'Permissions & users', tools: 'chmod · su · sudo · groups · ssh keys', challenges: [
    c('r3-chmod', 'Run me', 100, 'flag'), c('r3-group', 'Need to know', 150, 'flag'), c('r3-sudo', 'Allowed', 150, 'flag'), c('r3-key', 'Too open', 150, 'flag')] },
  { id: 'r4', name: 'Processes', tools: 'ps · top · kill · signals', challenges: [
    c('r4-miner', 'The miner', 100, 'flag'), c('r4-signal', 'Ask nicely', 150, 'flag'), c('r4-respawn', 'Stay dead', 200, 'auto')] },
  { id: 'r5', name: 'Network & services', tools: 'ss · nc · curl · logs · loops', challenges: [
    c('r5-port', 'Open door', 100, 'flag'), c('r5-header', 'Secret handshake', 150, 'flag'), c('r5-logins', 'Knock knock', 150, 'answer'), c('r5-pin', 'The vault', 200, 'flag')] },
  { id: 'r6', name: 'Archives', tools: 'file · xxd · bzip2 · tar · gzip · base64', challenges: [c('r6-layers', 'Matryoshka', 200, 'flag')] },
  { id: 'fx', name: 'Incident', tools: 'ssh -t … incident · you are root', challenges: [
    c('fx-cron', 'Scheduled return', 150, 'auto'), c('fx-key', 'Spare key', 150, 'auto'), c('fx-user', 'Second root', 150, 'auto'),
    c('fx-suid', 'Magic shell', 150, 'auto'), c('fx-proc', 'Listener', 150, 'auto'), c('fx-clean', 'Surgeon', 250, 'auto')] },
]
export const ALL = ROUNDS.flatMap((r) => r.challenges)
export const TOTAL = ALL.reduce((s, x) => s + x.points, 0)
export const KIND: Record<Kind, string> = { flag: 'find the flag', answer: 'answer on the scoreboard', auto: 'press Scan on the scoreboard' }
export const FAKE_FLAG = 'SecurinetsENIT{not-a-real-flag-just-the-format}'

export function missionList(): string {
  let s = '\nOPERATION LIGHTHOUSE  ·  mission <id> to read one, add --hint if stuck\n\n'
  for (const r of ROUNDS) {
    s += `${r.name.toUpperCase()}  ${r.tools}\n`
    for (const x of r.challenges) s += `  ${x.id.padEnd(11)} ${x.title.padEnd(24)} ${String(x.points).padStart(3)} pts · ${KIND[x.kind]}\n`
    s += '\n'
  }
  return s + 'Flags look like SecurinetsENIT{...}. Paste them on the scoreboard.\nThe incident server: from YOUR computer, ssh -t <you>@<server> -p 443 incident\n\n'
}

/** the login banner of images/lab/profile.sh and the welcome.txt of lighthouse/gen.py, for a participant `user` */
export const BANNER = '\n  ▄▄▄ OPERATION LIGHTHOUSE ▄▄▄   Securinets ENIT\n  You are on the breached server. Start with:  cat welcome.txt\n  All missions:  mission      Stuck?  mission <id> --hint\n'
export const welcome = (user: string) =>
  `\n  Welcome to the incident team, agent ${user}.\n\n  Last night someone broke into this server. Your job: follow their traces.\n\n  Your first flag:  ${FAKE_FLAG}\n\n  Paste it on the scoreboard. Type  mission  to see all your missions.\n`

/** a whole first-minute session, in the format of the site's terminal replay ($ = a command) */
export function firstMinute(user = 'alice', host = 'lab1.lighthouse.example.com'): string {
  const t = (s: string) => s.replace(/^\n/, '').replace(/\n$/, '')
  return [
    `$ ssh ${user}@${host} -p 443`, `${user}@${host}'s password:`, t(BANNER), '',
    '$ ls', 'evidence  tools  welcome.txt',
    '$ cat welcome.txt', t(welcome(user)), '',
    '$ mission', t(missionList()).split('\n').slice(0, 16).join('\n'), '…',
  ].join('\n')
}
