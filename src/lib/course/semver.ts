/** Semantic Versioning 2.0.0 (semver.org): MAJOR.MINOR.PATCH. */

export type Part = 'major' | 'minor' | 'patch'
export type Version = [number, number, number]

export function bump([M, m, p]: Version, part: Part): Version {
  if (part === 'major') return [M + 1, 0, 0]
  if (part === 'minor') return [M, m + 1, 0]
  return [M, m, p + 1]
}
export const fmt = (v: Version) => v.join('.')

export type Change = { id: string; text: string; answer: Part; why: string }
export const CHANGES: Change[] = [
  { id: 'param', text: 'Removed the `timeout` parameter from the public `connect()` function', answer: 'major',
    why: 'Code that passes `timeout` stops working. Any backward-incompatible change to the public API bumps MAJOR.' },
  { id: 'typo-log', text: 'Fixed a typo in a log message', answer: 'patch',
    why: 'Nobody calling your API can tell the difference, except by reading logs. A backward-compatible fix: PATCH.' },
  { id: 'export', text: 'Added a new `export()` function; nothing else changed', answer: 'minor',
    why: 'New functionality that existing code doesn’t have to know about: MINOR, and PATCH goes back to 0.' },
  { id: 'xss', text: 'Escaped the username in the greeting (the XSS fix of part 05)', answer: 'patch',
    why: 'A bug fix that doesn’t change how anyone calls your code: PATCH. Security fixes are usually patches, released fast.' },
  { id: 'rename', text: 'Renamed the public function `greet()` to `welcome()`', answer: 'major',
    why: 'Every caller of `greet()` breaks. Keep `greet()` as a deprecated alias for one MINOR release, then remove it in the next MAJOR.' },
  { id: 'optional', text: 'Added an optional `lang` parameter to `greet()`, defaulting to the old behaviour', answer: 'minor',
    why: 'Old calls behave exactly as before, and there’s a new capability: MINOR.' },
  { id: 'internal', text: 'Rewrote an internal helper for speed; the public API and its results are identical', answer: 'patch',
    why: 'SemVer is about the public API. Same API, same behaviour: PATCH (some teams use MINOR for notable internal work; both keep the promise).' },
  { id: 'node', text: 'Dropped support for an old runtime version your users might still run', answer: 'major',
    why: 'Users on that runtime can no longer upgrade safely. Most projects treat that as breaking: MAJOR.' },
]

/** conventional commits → the bump a release tool would pick (feat → minor, fix → patch, `!` or BREAKING CHANGE → major) */
export function fromCommit(msg: string): Part | null {
  const m = /^(\w+)(\([^)]*\))?(!)?:/.exec(msg)
  if (!m) return null
  if (m[3] || /\nBREAKING CHANGE:/.test(msg)) return 'major'
  if (m[1] === 'feat') return 'minor'
  if (m[1] === 'fix') return 'patch'
  return null
}
