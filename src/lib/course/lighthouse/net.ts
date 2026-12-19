/** Post 07: one HTTP connection step by step (documentation addresses), and brute-force arithmetic. */

export type Packet = { from: 'laptop' | 'resolver' | 'server'; to: 'laptop' | 'resolver' | 'server'; proto: string; line: string; explain: string }
export const STEPS: Packet[] = [
  { from: 'laptop', to: 'resolver', proto: 'DNS · UDP 53', line: 'A? lab.lighthouse.example.com', explain: 'Before anything, the name must become an address. Your machine asks its DNS resolver (usually your router or your ISP\'s) for the A record: the IPv4 address.' },
  { from: 'resolver', to: 'laptop', proto: 'DNS · UDP 53', line: 'lab.lighthouse.example.com. A 192.0.2.10', explain: 'The answer. It is cached for a while, so the next request skips this step. `dig lab.lighthouse.example.com` shows the same exchange.' },
  { from: 'laptop', to: 'server', proto: 'TCP', line: '192.0.2.50:51734 → 192.0.2.10:80  [SYN] seq=1000', explain: 'TCP opens a connection with a three-step handshake. Your side picks a random high source port (51734) and asks to synchronise, starting from a random sequence number.' },
  { from: 'server', to: 'laptop', proto: 'TCP', line: '192.0.2.10:80 → 192.0.2.50:51734  [SYN, ACK] seq=5000 ack=1001', explain: 'The server agrees (something is listening on port 80) and sends its own starting number. Nothing listening would get you a reset instead: "Connection refused".' },
  { from: 'laptop', to: 'server', proto: 'TCP', line: '192.0.2.50:51734 → 192.0.2.10:80  [ACK] ack=5001', explain: 'Both sides now know each other\'s numbers: the connection is open. From here, TCP numbers every byte so it can reorder and resend what gets lost.' },
  { from: 'laptop', to: 'server', proto: 'HTTP', line: 'GET / HTTP/1.1\nHost: lab.lighthouse.example.com\nUser-Agent: curl/8.18.0', explain: 'HTTP is plain text on top of TCP: a method and a path, then headers, one per line. `curl -H` adds a header of your choice; the Host header lets one server host many sites.' },
  { from: 'server', to: 'laptop', proto: 'HTTP', line: 'HTTP/1.1 200 OK\nContent-Type: text/html\n\n<!doctype html>…', explain: 'A status line (200 OK, 403 Forbidden, 404 Not Found…), headers, an empty line, then the body. `curl -i` shows the headers, `curl -v` shows everything.' },
  { from: 'laptop', to: 'server', proto: 'TCP', line: '[FIN, ACK] … [FIN, ACK] … [ACK]', explain: 'Each side says it is done sending, and the connection closes. With HTTPS, a TLS handshake happens right after the TCP one, and everything above is encrypted.' },
]

// ---------- brute force ----------
export type Space = { id: string; label: string; size: number; example: string }
export const SPACES: Space[] = [
  { id: 'pin4', label: '4-digit PIN', size: 1e4, example: '4271' },
  { id: 'pin6', label: '6-digit PIN', size: 1e6, example: '427135' },
  { id: 'low8', label: '8 lowercase letters', size: 26 ** 8, example: 'kqzmvwah' },
  { id: 'mix12', label: '12 characters, any of the 94 printable', size: 94 ** 12, example: 'T9#qv!Lm2@xZ' },
]
/** Lockout policy for the toggle: 5 tries, then locked for 15 minutes. */
export const LOCKOUT = { tries: 5, seconds: 15 * 60 }
export const MEASURED_RATE = 1e6 // the vault's code took all 10,000 PINs in 0.007–0.010 s over localhost on my laptop (5 runs): about a million a second

/** Worst-case seconds to try every candidate. With lockout, the attacker gets `tries` guesses per lockout period. */
export function worstCase(size: number, rate: number, lockout: boolean): number {
  const r = lockout ? Math.min(rate, LOCKOUT.tries / LOCKOUT.seconds) : rate
  return size / r
}

const UNITS: [number, string][] = [[365.25 * 86400, 'year'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']]
export const AGE_OF_UNIVERSE_S = 13.8e9 * 365.25 * 86400
export function human(sec: number): string {
  if (sec < 1) return 'under a second'
  if (sec > AGE_OF_UNIVERSE_S) return `${(sec / AGE_OF_UNIVERSE_S).toExponential(0).replace('e+', '×10^')} × the age of the universe`
  for (const [u, name] of UNITS) if (sec >= u) {
    const v = sec / u
    const n = v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? Math.round(v).toString() : (Math.round(v * 10) / 10).toString()
    return `${n} ${name}${n === '1' ? '' : 's'}`
  }
  return `${sec} seconds`
}
