// The workshop's lab ran ubuntu:24.04, i.e. GNU coreutils. Ubuntu 26.04 defaults to the Rust uutils and installs GNU's as
// gnu<name>. This builds a PATH where every gnu<name> is reachable as <name>, so checks compare against GNU's behaviour.
import { mkdtempSync, readdirSync, symlinkSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let cached
export function gnuPath() {
  if (cached) return cached
  const bin = mkdtempSync(join(tmpdir(), 'gnu-bin-'))
  if (existsSync('/usr/bin')) for (const f of readdirSync('/usr/bin')) if (/^gnu[a-z]/.test(f) && !/^gnu(arch|plot|tar|pg|uplot)/.test(f)) {
    try { symlinkSync(`/usr/bin/${f}`, join(bin, f.slice(3))) } catch { /* duplicate */ }
  }
  cached = `${bin}:${process.env.PATH}`
  return cached
}
