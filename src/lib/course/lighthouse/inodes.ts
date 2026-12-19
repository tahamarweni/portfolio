/** Post 03: names, inodes, hard links and symlinks. Checked against real coreutils in inodes.test.mjs. */
export type FS = { names: Record<string, { ino: number; sym?: string }>; inodes: Record<number, { data: string }>; nextIno: number }
export const START: FS = { names: { 'report.txt': { ino: 1048601 } }, inodes: { 1048601: { data: 'the intruder came in at 03:12' } }, nextIno: 1048602 }

export const OPS = {
  hard: 'ln report.txt hard.txt',
  soft: 'ln -s report.txt soft.txt',
  rm: 'rm report.txt',
  recreate: "echo 'a brand new file' > report.txt",
} as const
export type Op = keyof typeof OPS

const links = (fs: FS, ino: number) => Object.values(fs.names).filter((n) => n.ino === ino && !n.sym).length

/** Apply one command; returns the new state and what the terminal prints (empty = success). */
export function apply(fs: FS, op: Op): { fs: FS; out: string } {
  const n = structuredClone(fs)
  const exists = (x: string) => x in n.names
  switch (op) {
    case 'hard':
      if (!exists('report.txt')) return { fs, out: "ln: failed to access 'report.txt': No such file or directory" }
      if (exists('hard.txt')) return { fs, out: "ln: failed to create hard link 'hard.txt': File exists" }
      n.names['hard.txt'] = { ino: n.names['report.txt'].ino }
      return { fs: n, out: '' }
    case 'soft':
      if (exists('soft.txt')) return { fs, out: "ln: failed to create symbolic link 'soft.txt': File exists" }
      n.names['soft.txt'] = { ino: n.nextIno, sym: 'report.txt' }
      n.inodes[n.nextIno] = { data: 'report.txt' }
      n.nextIno++
      return { fs: n, out: '' }
    case 'rm': {
      if (!exists('report.txt')) return { fs, out: "rm: cannot remove 'report.txt': No such file or directory" }
      const ino = n.names['report.txt'].ino
      delete n.names['report.txt']
      if (!Object.values(n.names).some((x) => x.ino === ino)) delete n.inodes[ino]
      return { fs: n, out: '' }
    }
    case 'recreate': {
      if (exists('report.txt')) { n.inodes[n.names['report.txt'].ino].data = 'a brand new file'; return { fs: n, out: '' } }
      n.names['report.txt'] = { ino: n.nextIno }
      n.inodes[n.nextIno] = { data: 'a brand new file' }
      n.nextIno++
      return { fs: n, out: '' }
    }
  }
}

export function cat(fs: FS, name: string): string {
  const e = fs.names[name]
  if (!e) return `cat: ${name}: No such file or directory`
  if (e.sym) {
    const t = fs.names[e.sym]
    return t ? fs.inodes[t.ino].data : `cat: ${name}: No such file or directory`
  }
  return fs.inodes[e.ino].data
}

/** Like `ls -li`, sorted by name: inode, link count, name (→ target for symlinks). */
export function lsli(fs: FS): { name: string; ino: number; links: number; sym?: string; type: '-' | 'l' }[] {
  return Object.keys(fs.names).sort().map((name) => {
    const e = fs.names[name]
    return e.sym ? { name, ino: e.ino, links: 1, sym: e.sym, type: 'l' as const } : { name, ino: e.ino, links: links(fs, e.ino), type: '-' as const }
  })
}
