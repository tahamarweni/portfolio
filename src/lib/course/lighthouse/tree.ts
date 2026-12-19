/** Post 03: the top of the Linux tree (hier(7), Filesystem Hierarchy Standard). "lives" checked with findmnt on Ubuntu 26.04. */
export type Dir = { path: string; what: string; lives: 'disk' | 'RAM (tmpfs)' | 'kernel (proc)' | 'kernel (sysfs)' | 'kernel (devtmpfs)' | 'link'; try: string; attacker?: string }
export const TREE: Dir[] = [
  { path: '/etc', what: 'System configuration, as plain text files: users, passwords hashes, services, cron, SSH.', lives: 'disk', try: 'ls /etc | head', attacker: 'Persistence lives here: a line in /etc/crontab, a new key in sshd_config, a user added to /etc/passwd.' },
  { path: '/home', what: "One folder per person: their files and their personal settings (the dot-files).", lives: 'disk', try: 'ls -la ~', attacker: 'Dot-files run code at login: ~/.bashrc and ~/.profile are a favourite hiding place.' },
  { path: '/root', what: "The administrator's home, outside /home so it works even if /home isn't mounted.", lives: 'disk', try: 'sudo ls -la /root' },
  { path: '/var/log', what: 'Logs: who logged in (auth.log), what the web server served, what the kernel said.', lives: 'disk', try: 'ls -lt /var/log | head', attacker: 'The first thing an intruder wants to wipe, and the first thing you want to read.' },
  { path: '/tmp', what: 'Scratch space anyone can write to, emptied at reboot.', lives: 'RAM (tmpfs)', try: 'ls -la /tmp', attacker: 'World-writable, so droppers like it, as does /var/tmp, which survives reboots.' },
  { path: '/usr/bin', what: 'The programs: ls, cat, grep, python3. /bin is now just a link to it on most distributions.', lives: 'disk', try: 'ls /usr/bin | wc -l', attacker: 'Malware named like a system tool (/usr/bin/kworkerd) hopes you won\'t notice one more name.' },
  { path: '/dev', what: 'Devices as files: disks (/dev/nvme0n1, /dev/sda), /dev/null (the bin), /dev/urandom (random bytes).', lives: 'kernel (devtmpfs)', try: 'ls -l /dev/null /dev/urandom' },
  { path: '/proc', what: 'The kernel talking: one folder per running process, plus live system info. Nothing here is on a disk.', lives: 'kernel (proc)', try: 'cat /proc/uptime', attacker: '/proc/<pid>/exe and /proc/<pid>/cmdline tell you what a suspicious process really is.' },
  { path: '/sys', what: 'Devices and drivers, as the kernel sees them.', lives: 'kernel (sysfs)', try: 'ls /sys/class/net' },
  { path: '/var', what: 'Data that changes: logs, mail, caches, databases, website files (/var/www), backups.', lives: 'disk', try: 'du -sh /var/* 2>/dev/null' },
  { path: '/opt', what: 'Software installed outside the package manager, one folder each.', lives: 'disk', try: 'ls /opt' },
  { path: '/boot', what: 'The kernel itself (vmlinuz) and the initramfs that GRUB loads at boot (part 01).', lives: 'disk', try: 'ls /boot' },
  { path: '/bin', what: 'Historically the essential commands. On Ubuntu it is a symbolic link to usr/bin.', lives: 'link', try: 'ls -ld /bin' },
]
