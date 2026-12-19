/**
 * Post 06: the lab's round-4 process tree and what signals do to it, modelled on the kit (init.py, sysupdated,
 * beacon.py) and verified against a real run of the same mechanics (see the post). You are agent.
 */
// same value as mission.ts (procs.test.mjs checks it); a copy so node --test can load this file without a bundler
const FAKE_FLAG = 'SecurinetsENIT{not-a-real-flag-just-the-format}'

export type Proc = { pid: number; ppid: number; user: 'root' | 'agent' | 'svc'; comm: string; cmd: string; note?: string }
export type Sig = 'TERM' | 'KILL' | 'INT' | 'USR1'
export type State = { t: number; procs: Proc[]; nextPid: number; pending: { at: number; what: 'miner' | 'beacon' }[]; beaconSays: string | null }

const MINER = `/usr/local/lib/.cache/xmr-lite --pool pool.minexmr.example:4444 --wallet ${FAKE_FLAG} --threads 1`
export const START: State = {
  t: 0,
  nextPid: 412,
  pending: [],
  beaconSays: null,
  procs: [
    { pid: 1, ppid: 0, user: 'root', comm: 'lighthouse-init', cmd: '/usr/bin/python3 /opt/lighthouse/bin/lighthouse-init', note: 'PID 1: starts everything, restarts beacon and svcd if they die' },
    { pid: 23, ppid: 1, user: 'root', comm: 'sshd', cmd: 'sshd: /usr/sbin/sshd [listener]' },
    { pid: 31, ppid: 1, user: 'agent', comm: 'sysupdated', cmd: '/bin/bash /usr/lib/ubuntu-sysupdate/sysupdated', note: '"system update helper (totally legit)": a loop that restarts the miner every 3 s' },
    { pid: 40, ppid: 31, user: 'agent', comm: 'xmr-lite', cmd: MINER, note: 'the fake miner: tops the CPU list' },
    { pid: 44, ppid: 1, user: 'agent', comm: 'beacon', cmd: '/usr/bin/python3 /opt/lighthouse/bin/beacon', note: 'answers only SIGUSR1' },
    { pid: 45, ppid: 1, user: 'svc', comm: 'svcd', cmd: '/usr/bin/python3 /opt/lighthouse/bin/svcd', note: "the attacker's services (part 07)" },
    { pid: 377, ppid: 23, user: 'root', comm: 'sshd', cmd: 'sshd: agent [priv]' },
    { pid: 390, ppid: 377, user: 'agent', comm: 'bash', cmd: '-bash', note: 'you' },
  ],
}

const alive = (s: State, comm: string) => s.procs.some((p) => p.comm === comm)

/** Send a signal as agent. Returns the new state and what bash's kill builtin prints (empty = sent). */
export function kill(s: State, pid: number, sig: Sig): { s: State; out: string; effect: string } {
  const p = s.procs.find((x) => x.pid === pid)
  if (!p) return { s, out: `bash: kill: (${pid}) - No such process`, effect: 'Nothing has that PID (any more).' }
  if (p.user !== 'agent') return { s, out: `bash: kill: (${pid}) - Operation not permitted`, effect: `It belongs to ${p.user}. You can only signal your own processes.` }
  const n: State = structuredClone(s)
  const remove = (id: number) => {
    // children of a dead process are adopted by PID 1
    n.procs = n.procs.filter((x) => x.pid !== id).map((x) => (x.ppid === id ? { ...x, ppid: 1 } : x))
  }
  if (p.comm === 'beacon' && sig !== 'KILL') {
    n.beaconSays = sig === 'USR1' ? `beacon: hello agent. ${FAKE_FLAG}` : 'beacon: rude. I only answer to SIGUSR1.'
    return { s: n, out: '', effect: sig === 'USR1' ? 'beacon handled USR1 and wrote its answer to ~/evidence/beacon.txt.' : `beacon caught ${sig}, complained in ~/evidence/beacon.txt, and kept running. TERM, INT and HUP are requests a program may handle.` }
  }
  if (p.comm === 'bash' && sig !== 'KILL') return { s, out: '', effect: `Your interactive shell ignores ${sig === 'INT' ? 'INT' : 'TERM'}: it would be too easy to lose it. KILL would end your session.` }
  remove(pid)
  if (p.comm === 'xmr-lite' && alive(n, 'sysupdated')) {
    n.pending.push({ at: n.t + 3, what: 'miner' })
    return { s: n, out: '', effect: `${sig} ended the miner. Its parent, sysupdated, checks every 3 seconds…` }
  }
  if (p.comm === 'beacon') { n.pending.push({ at: n.t + 2, what: 'beacon' }); return { s: n, out: '', effect: 'KILL can\'t be caught: beacon is gone. But PID 1 babysits it…' } }
  if (p.comm === 'sysupdated') return { s: n, out: '', effect: alive(n, 'xmr-lite') ? 'The respawner is gone. Its child, the miner, keeps running, now adopted by PID 1. Kill it now and it stays dead.' : 'The respawner is gone, and the miner with it: round 4 solved.' }
  if (p.comm === 'xmr-lite') return { s: n, out: '', effect: 'The miner is gone, and nothing will bring it back.' }
  if (p.comm === 'bash') return { s: n, out: '', effect: 'You killed your own shell: the SSH session closes.' }
  return { s: n, out: '', effect: `${p.comm} is gone.` }
}

/** Advance time by `sec` seconds, running the respawns that come due. */
export function tick(s: State, sec: number): { s: State; events: string[] } {
  const n: State = structuredClone(s)
  n.t += sec
  const events: string[] = []
  for (const job of [...n.pending].sort((a, b) => a.at - b.at)) {
    if (job.at > n.t) continue
    n.pending = n.pending.filter((j) => j !== job)
    if (job.what === 'miner' && alive(n, 'sysupdated') && !alive(n, 'xmr-lite')) {
      const parent = n.procs.find((p) => p.comm === 'sysupdated')!
      n.procs.push({ ...START.procs.find((p) => p.comm === 'xmr-lite')!, pid: n.nextPid++, ppid: parent.pid })
      events.push(`sysupdated: no xmr-lite running → started it again (PID ${n.nextPid - 1}).`)
    }
    if (job.what === 'beacon' && !alive(n, 'beacon')) {
      n.procs.push({ ...START.procs.find((p) => p.comm === 'beacon')!, pid: n.nextPid++ })
      events.push(`lighthouse-init: beacon died → started it again (PID ${n.nextPid - 1}).`)
    }
  }
  return { s: n, events }
}

/** The scanner's check for "Stay dead": neither the miner nor its respawner running. */
export const stayDead = (s: State) => !alive(s, 'xmr-lite') && !alive(s, 'sysupdated')

/** `ps -ef --forest`-style rows, children under parents. */
export function forest(s: State): { p: Proc; depth: number }[] {
  const out: { p: Proc; depth: number }[] = []
  const walk = (ppid: number, depth: number) => {
    for (const p of s.procs.filter((x) => x.ppid === ppid).sort((a, b) => a.pid - b.pid)) { out.push({ p, depth }); walk(p.pid, depth + 1) }
  }
  walk(0, 0)
  return out
}
