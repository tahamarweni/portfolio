/** Post 01 data: the layers of a Linux system, a real strace of GNU cat, and a toy CFS-like scheduler. */

// ---------- layers (deck slide 8) ----------
export type Layer = { id: string; name: string; what: string; examples: string[]; try: string }
export const LAYERS: Layer[] = [
  { id: 'you', name: 'You', what: 'A person typing, or a script, or a service waiting for requests.', examples: ['a terminal window', 'an SSH session', 'a cron job'], try: 'whoami' },
  { id: 'programs', name: 'Shell and programs', what: 'Ordinary programs in user space: they can compute, but anything touching hardware or other processes goes through the kernel.', examples: ['bash', 'ls, cat, grep (coreutils)', 'python3', 'sshd', 'nginx'], try: 'ps -e | head' },
  { id: 'libs', name: 'System libraries', what: 'Shared code that wraps system calls in friendly functions: printf, fopen, getaddrinfo.', examples: ['glibc (libc.so.6)', 'libm', 'libssl'], try: 'ldd /bin/ls' },
  { id: 'kernel', name: 'Kernel (Linux)', what: 'The one program running in kernel mode. It shares the CPU, owns memory, drives devices, enforces permissions, and runs the network stack.', examples: ['the scheduler', 'virtual memory', 'filesystems (ext4, btrfs)', 'device drivers (loadable modules)', 'the TCP/IP stack', 'namespaces and cgroups'], try: 'uname -r' },
  { id: 'hw', name: 'Hardware', what: 'CPU cores, RAM, disks, network cards, USB devices. Only the kernel talks to them directly.', examples: ['CPU', 'RAM', 'NVMe disk', 'Wi-Fi card'], try: 'nproc' },
]

// ---------- strace of GNU cat (deck slide 10); lines equal scripts/course-checks/fixtures/linux.json ----------
export type Call = { line: string; who: 'kernel'; explain: string }
export const TRACE_OK: Call[] = [
  { line: 'openat(AT_FDCWD, "hostname.txt", O_RDONLY) = 3', who: 'kernel', explain: 'cat asks the kernel to open the file. The kernel checks the permissions and returns a file descriptor: the number 3 (0, 1 and 2 are already taken by stdin, stdout and stderr).' },
  { line: 'fstat(3, {st_mode=S_IFREG|0664, st_size=11, ...}) = 0', who: 'kernel', explain: 'What is fd 3? A regular file of 11 bytes. cat uses this to pick a buffer size.' },
  { line: 'read(3, "lighthouse\\n", 262144)         = 11', who: 'kernel', explain: 'Read up to 256 KiB from fd 3. The kernel copies the 11 bytes from the disk (or its page cache) into cat\'s memory.' },
  { line: 'write(1, "lighthouse\\n", 11)            = 11', who: 'kernel', explain: 'Write those bytes to fd 1, standard output. cat doesn\'t know or care whether that\'s a terminal, a file or a pipe.' },
  { line: 'read(3, "", 262144)                     = 0', who: 'kernel', explain: 'Read again: 0 bytes means end of file.' },
  { line: 'close(3)                                = 0', who: 'kernel', explain: 'Give the file descriptor back.' },
  { line: 'close(1)                                = 0', who: 'kernel', explain: 'Close stdout (and check that every byte really got written).' },
  { line: 'close(2)                                = 0', who: 'kernel', explain: 'Close stderr.' },
  { line: 'exit_group(0)                           = ?', who: 'kernel', explain: 'Exit with status 0: success. The kernel frees everything the process had; the shell reads the 0 as $?.' },
]
export const TRACE_DENIED: Call[] = [
  { line: 'openat(AT_FDCWD, "/etc/shadow", O_RDONLY) = -1 EACCES (Permission denied)', who: 'kernel', explain: 'The kernel checks the file\'s permissions against your user and refuses: -1, error EACCES. This is where permissions are enforced: not in cat, in the kernel.' },
  { line: 'fcntl(1, F_GETFL)                       = 0x… (flags O_RDWR)', who: 'kernel', explain: 'A small check on stdout before printing the error.' },
  { line: 'write(2, "cat: ", 5) = 5', who: 'kernel', explain: 'The error message goes to fd 2, standard error, in pieces…' },
  { line: 'write(2, "/etc/shadow", 11)             = 11', who: 'kernel', explain: '…the file name…' },
  { line: 'write(2, ": Permission denied", 19)     = 19', who: 'kernel', explain: '…and the text for EACCES.' },
  { line: 'write(2, "\\n", 1)                       = 1', who: 'kernel', explain: 'End of the line.' },
  { line: 'close(1)                                = 0', who: 'kernel', explain: 'Close stdout.' },
  { line: 'close(2)                                = 0', who: 'kernel', explain: 'Close stderr.' },
  { line: 'exit_group(1)                           = ?', who: 'kernel', explain: 'Exit with status 1: failure. `echo $?` would print 1.' },
]

// ---------- scheduler (deck slide 11) ----------
// nice → weight, from the kernel's sched_prio_to_weight table (kernel/sched/core.c)
export const NICE_WEIGHT: Record<number, number> = { 0: 1024, 5: 335, 10: 110, 19: 15 }
export type Proc = { name: string; nice: number; wants: 'always' | 'bursts' }
export type Tick = { core: number; run: (string | null)[] }

/**
 * Simulate `ticks` slices of 4 ms on `cores` cores. Each slice goes to the runnable process with the smallest
 * weighted runtime (runtime × 1024 / weight), like CFS's virtual runtime. 'bursts' processes (bash waiting for keys)
 * are runnable only in the slices listed in `wakeups`.
 */
export function schedule(procs: Proc[], cores: number, ticks: number, wakeups: number[] = []): { slots: (string | null)[][]; cpu: Record<string, number> } {
  const vr: Record<string, number> = Object.fromEntries(procs.map((p) => [p.name, 0]))
  const cpu: Record<string, number> = Object.fromEntries(procs.map((p) => [p.name, 0]))
  const slots: (string | null)[][] = []
  for (let t = 0; t < ticks; t++) {
    const runnable = procs.filter((p) => p.wants === 'always' || wakeups.includes(t))
    // a waking process doesn't get credit for the time it slept: bring it to the minimum vruntime (as CFS does)
    const min = Math.min(...procs.filter((p) => p.wants === 'always').map((p) => vr[p.name]), Infinity)
    for (const p of runnable) if (p.wants === 'bursts' && isFinite(min)) vr[p.name] = Math.min(vr[p.name], min) - 1
    const pick = [...runnable].sort((a, b) => vr[a.name] - vr[b.name] || a.name.localeCompare(b.name)).slice(0, cores)
    const row: (string | null)[] = Array(cores).fill(null)
    pick.forEach((p, i) => { row[i] = p.name; cpu[p.name] += 4; vr[p.name] += 4 * 1024 / NICE_WEIGHT[p.nice] })
    slots.push(row)
  }
  return { slots, cpu }
}
