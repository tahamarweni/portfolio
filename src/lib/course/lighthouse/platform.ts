/** Post 09: the load-test numbers (FACTS.md: real runs on the AWS setup, 50 fake students, 25 per lab server) and the architecture. */

export type Run = { id: string; label: string; lab: [number, number, number]; incident: [number, number]; web: [number, number]; ok: string }
export const RUNS: Run[] = [
  { id: 'burst', label: 'all 50 in the same second', lab: [14.2, 15.5, 15.7], incident: [3.3, 4.4], web: [3, 9], ok: '50/50' },
  { id: 'ramp', label: '50 spread over 30 s', lab: [1.0, 1.5, 2.1], incident: [0.6, 1.2], web: [2, 6], ok: '50/50' },
]

export type Node = { id: string; title: string; sub: string; col: 0 | 1 | 2; detail: string }
export const NODES: Node[] = [
  { id: 'laptop', col: 0, title: 'participant laptop', sub: 'ssh, a browser', detail: 'Nothing to install: any terminal with ssh. Rounds 1–6 with ssh alice@… -p 443, the finale with ssh -t alice@… -p 443 incident, and the scoreboard in a browser.' },
  { id: 'cf', col: 1, title: 'Cloudflare', sub: 'DNS · HTTPS for the board', detail: 'The scoreboard is proxied (Cloudflare terminates HTTPS). The lab servers are DNS-only, because Cloudflare\'s proxy doesn\'t carry SSH. The slides were on S3 behind Cloudflare too.' },
  { id: 'board', col: 2, title: 'scoreboard', sub: 't3.small · web, SQLite, salt, scanner', detail: 'The website and its SQLite database, the flag salt, and the scanner. It drives the lab servers over SSH on the private network, with a key they accept only from its private address. Its own SSH is open only to the admin\'s IP.' },
  { id: 'lab', col: 2, title: 'lab servers ×2', sub: 'm7i-flex.large · 2 vCPU, 8 GB', detail: 'Each holds up to 25 participants. A participant is a Linux account (password only) whose every login is forced into lh-enter, which docker execs them into their own two containers. It only ever receives each participant\'s derived secrets, never the salt.' },
  { id: 'containers', col: 2, title: 'lab-alice, box-alice', sub: 'two containers per participant', detail: 'lab-<user>: Ubuntu, user agent, rounds 1–6, 256 MB, half a CPU, 200 processes. box-<user>: the breached server, root, 128 MB, a quarter CPU, 100 processes. Both: no network, all capabilities dropped except a few, restarted unless stopped.' },
]
export const EDGES: { from: string; to: string; label: string }[] = [
  { from: 'laptop', to: 'cf', label: 'https: scoreboard' },
  { from: 'cf', to: 'board', label: 'proxied' },
  { from: 'laptop', to: 'lab', label: 'ssh :443 (or :22), DNS-only' },
  { from: 'board', to: 'lab', label: 'ssh, private network' },
  { from: 'lab', to: 'containers', label: 'ForceCommand → lh-enter → docker exec' },
]
