// Fixtures for the Operation Lighthouse components, produced by the REAL kit code and real tools.
// Run: node scripts/course-checks/gen-linux-fixtures.mjs <path-to-linux-lighthouse-kit-folder>
import { spawnSync } from 'node:child_process'
import { gnuPath } from './gnu-path.mjs'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'

const KIT = process.argv[2]
if (!KIT || !existsSync(`${KIT}/images/lab/mission`)) { console.error('usage: gen-linux-fixtures.mjs <kit folder>'); process.exit(1) }
const OUT = new URL('./fixtures/linux.json', import.meta.url)
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
const noAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, '')

// the kit's `mission` script, with its library path pointed at the kit instead of /opt/lighthouse/lib
const script = readFileSync(`${KIT}/images/lab/mission`, 'utf8').replace('/opt/lighthouse/lib', KIT)
const mission = (args) => noAnsi(spawnSync('python3', ['-I', '-', ...args], { input: script, encoding: 'utf8' }).stdout)

// strace of GNU cat (writing to a pipe, as when you pipe or the replay captures it); keep the syscalls after it opens the file
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
function trace(file) {
  const d = mkdtempSync(join(tmpdir(), 'lh-strace-'))
  writeFileSync(join(d, 'hostname.txt'), 'lighthouse\n')
  const cat = spawnSync('sh', ['-c', 'command -v gnucat || command -v cat'], { encoding: 'utf8' }).stdout.trim()
  spawnSync('strace', ['-o', join(d, 't'), cat, file], { cwd: d, encoding: 'utf8' })
  const lines = readFileSync(join(d, 't'), 'utf8').split('\n')
  const from = lines.findIndex((l) => l.startsWith('openat') && l.includes(`"${file}"`))
  return lines.slice(from).filter((l) => l && !/locale|LC_MESSAGES|^\+\+\+|^mmap|^munmap|fadvise/.test(l))
    .map((l) => l.replace(/0x[0-9a-f]+/g, '0x…').replace(/"gnucat: "/, '"cat: "').replace(/, 8\)\s+= 8$/, ', 5) = 5'))
}
const out = { ...prev, strace: { ok: trace('hostname.txt'), denied: trace('/etc/shadow') }, mission: { list: mission([]), welcomeBrief: mission(['r1-welcome']) } }
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
console.log('wrote fixtures/linux.json')

// ---------- real bash expansions for ExpansionVisualizer (post 02) ----------
{
  const { CASES } = await import('./expand-cases.mjs')
  const { FILES, VARS } = await import('../../src/lib/course/lighthouse/expand.ts')
  const { mkdirSync } = await import('node:fs')
  const home = mkdtempSync(join(tmpdir(), 'lh-home-'))
  for (const f of FILES) {
    if (f.endsWith('/')) mkdirSync(join(home, f), { recursive: true })
    else writeFileSync(join(home, f), '')
  }
  const expand = {}
  for (const c of CASES) {
    const vars = Object.entries({ ...VARS, HOME: home }).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join('; ')
    const script = `cd ${JSON.stringify(home)}; ${vars}; a() { printf '%s\\0' "$@"; }; a ${c.replaceAll('/home/agent', home)}`
    const r = spawnSync('bash', ['--noprofile', '--norc', '-c', script], { encoding: 'utf8', env: { LC_ALL: 'C', PATH: gnuPath() } })
    const argv = r.stdout.split('\0').slice(0, -1).map((a) => a.replaceAll(home, '/home/agent'))
    expand[c] = argv // argv[0] is the command word as bash would pass it
  }
  const cur = JSON.parse(readFileSync(OUT, 'utf8'))
  writeFileSync(OUT, JSON.stringify({ ...cur, expand }, null, 2) + '\n')
  console.log(`expand: ${CASES.length} cases`)
}

// ---------- matryoshka (post 03): the kit's r6 recipe with the FAKE flag; every tool tried on every layer, for real ----------
{
  const { FAKE_FLAG } = await import('../../src/lib/course/lighthouse/mission.ts')
  const { readdirSync, rmSync, cpSync } = await import('node:fs')
  const base = mkdtempSync(join(tmpdir(), 'lh-peel-'))
  const py = `
import base64, gzip, io, tarfile, bz2, subprocess, sys
flag = sys.argv[1]
gz = gzip.compress(base64.b64encode(flag.encode()) + b"\\n", mtime=0)
tbuf = io.BytesIO()
with tarfile.open(fileobj=tbuf, mode="w") as tf:
    ti = tarfile.TarInfo("payload.gz"); ti.size, ti.mtime, ti.mode = len(gz), 1764000000, 0o644
    tf.addfile(ti, io.BytesIO(gz))
open(sys.argv[2], "wb").write(subprocess.run(["xxd"], input=bz2.compress(tbuf.getvalue()), capture_output=True, check=True).stdout)
`
  spawnSync('python3', ['-I', '-c', py, FAKE_FLAG, join(base, 'package.dat')], { encoding: 'utf8' })
  const sh = (cwd, cmd) => {
    const r = spawnSync('bash', ['--noprofile', '--norc', '-c', cmd], { cwd, encoding: 'utf8', env: { LC_ALL: 'C', PATH: gnuPath() } })
    return { out: (r.stdout + r.stderr).trimEnd(), code: r.status }
  }
  const TOOLS = {
    xxd: (f) => `xxd -r ${f} > unhexed`,
    bunzip2: (f) => `bunzip2 ${f}`,
    tar: (f) => `tar xvf ${f}`,
    gunzip: (f) => `gunzip ${f}`,
    base64: (f) => `base64 -d ${f} > decoded`,
  }
  const RIGHT = ['xxd', 'bunzip2', 'tar', 'gunzip', 'base64']
  const layers = []
  let dir = base, cur = 'package.dat'
  for (let i = 0; i <= RIGHT.length; i++) {
    const layer = { file: cur, fileOut: sh(dir, `file ${cur}`).out, tries: {} }
    if (i === RIGHT.length) { layer.content = readFileSync(join(dir, cur), 'utf8').trimEnd(); layers.push(layer); break }
    let next = null
    for (const [tool, cmd] of Object.entries(TOOLS)) {
      const d = mkdtempSync(join(tmpdir(), 'lh-try-'))
      cpSync(join(dir, cur), join(d, cur))
      const before = new Set(readdirSync(d))
      const c = cmd(cur)
      const r = sh(d, c)
      const orig = readFileSync(join(dir, cur))
      const now = readdirSync(d)
      const fresh = now.filter((f) => !before.has(f))
      const changed = now.includes(cur) && !readFileSync(join(d, cur)).equals(orig)
      const made = fresh[0] ?? (changed ? cur : null)
      const sizeOf = (f) => readFileSync(join(d, f)).length
      const t = { cmd: c, out: r.out, code: r.code, made, madeFile: made ? sh(d, `file ${made}`).out : null, madeSize: made ? sizeOf(made) : null }
      layer.tries[tool] = t
      if (tool === RIGHT[i]) next = { d, made }
      else rmSync(d, { recursive: true, force: true })
    }
    layers.push(layer)
    dir = next.d; cur = next.made
  }
  const cur2 = JSON.parse(readFileSync(OUT, 'utf8'))
  writeFileSync(OUT, JSON.stringify({ ...cur2, peel: { right: RIGHT, layers } }, null, 2) + '\n')
  // the component replays exactly this file
  writeFileSync(new URL('../../src/lib/course/lighthouse/peel.data.json', import.meta.url), JSON.stringify({ layers }, null, 2) + '\n')
  console.log(`peel: ${layers.length} layers`)
}
