/**
 * Everything about you that is not a post lives here. Edit freely — the home page,
 * /whoami, the footer and metadata all read from this file.
 */
export const site = {
  name: 'Taha Marouani',
  handle: '7ankalis',
  url: 'https://taha-marouani.site',
  title: 'Taha Marouani — Offensive & Defensive Security',
  description:
    'Red team infrastructure, detection engineering, DFIR and HackTheBox writeups by Taha Marouani.',
  roles: ['Red Team Infrastructure', 'Detection Engineering', 'Penetration Testing', 'DFIR & Threat Hunting'],
  location: 'Tunis, Tunisia',
  cv: '/taha-marouani-cv.pdf',
  socials: {
    github: 'https://github.com/7ankalis',
    linkedin: 'https://www.linkedin.com/in/taha-marouani/',
    hackthebox: 'https://app.hackthebox.com/profile/1732565',
    ctftime: 'https://ctftime.org/team/392973',
  },
  nav: [
    { href: '/writeups', label: 'writeups', key: '01' },
    { href: '/blog', label: 'blog', key: '02' },
    { href: '/projects', label: 'ops', key: '03' },
    { href: '/whoami', label: 'whoami', key: '04' },
  ],
} as const

export type Stance = 'offense' | 'defense' | 'neutral'

export const intro = [
  'Telecommunications engineering student at ENIT, working the whole kill chain from both ends.',
  'I build the infrastructure a red team hides behind, then build the detections that should catch it.',
]

export const arsenal: Record<'offense' | 'defense', { title: string; blurb: string; items: string[] }> = {
  offense: {
    title: 'Offense',
    blurb: 'C2 infrastructure, initial access and the network engineering that keeps an operation alive.',
    items: ['Mythic C2', 'Domain Fronting', 'Redirectors', 'Evilginx', 'Active Directory', 'AWS / GCP / Cloudflare', 'Pwn', 'Reverse Engineering'],
  },
  defense: {
    title: 'Defense',
    blurb: 'Detection-as-code, SOC tooling, DFIR, and threat intelligence that holds up.',
    items: ['Sigma', 'QRadar / AQL', 'Wazuh', 'TheHive · MISP · Cortex', 'Atomic Red Team', 'ATT&CK', 'DFIR', 'Malware Analysis'],
  },
}

export type Experience = {
  org: string
  role: string
  period: string
  stance: Stance
  headline: string
  points: string[]
  stack: string[]
  image?: string
  links?: { label: string; href: string }[]
}

export const experience: Experience[] = [
  {
    org: 'Freelance',
    role: 'Security Consultant',
    period: 'Sep 2025 — Now',
    stance: 'offense',
    headline: 'Security assessment & penetration testing',
    points: [
      'White-box and black-box penetration tests of small business networks, 10–20 endpoints per VLAN.',
      'Assessed segmentation, firewall rules and Wi-Fi security for unauthorized access paths.',
      'Found excessive privileges and access-control issues across cloud and on-prem, with prioritized remediation.',
      'Reviewed deployments and CI/CD pipelines for exposed secrets, insecure permissions and unsafe practices.',
    ],
    stack: ['Pentest', 'Active Directory', 'Cloud IAM', 'CI/CD', 'Wi-Fi'],
  },
  {
    org: 'ODDO BHF Tunis',
    role: 'Vulnerability Management Intern',
    period: 'Summer 2025',
    stance: 'defense',
    headline: 'AI-augmented vulnerability management',
    points: [
      'Engineered a multi-agent AI system for an internal Vulnerability Operations Center and risk management.',
      'Built a production-ready agentic RAG system for internal operations.',
      'Built an AI-augmented kill chain detection system to predict and remediate advanced threats.',
    ],
    image: '/img/ghrab-rag.png',
    stack: ['Agentic RAG', 'Multi-Agent', 'Vulnerability Management', 'Benchmarking'],
    links: [
      { label: 'Live', href: 'https://the-kernel.space' },
      { label: 'Code', href: 'https://github.com/7ankalis/rag-ghrab' },
    ],
  },
  {
    org: 'BIAT IT',
    role: 'SOC & CTI Intern',
    period: 'Summer 2025',
    stance: 'defense',
    headline: 'SOC and threat intelligence',
    points: [
      'Built an on-prem open-source SOC lab: Wazuh, TheHive, MISP, Cortex, deployed with Docker.',
      'Reviewed and enhanced threat intelligence reports of previously filtered incidents.',
      'Analyzed XDR/NDR logs to trace lateral movement attempts.',
      'Performed a threat hunt based on traces from a critical recent incident.',
    ],
    image: '/img/soc-lab.png',
    stack: ['Wazuh', 'TheHive', 'MISP', 'Cortex', 'XDR/NDR', 'Threat Hunting'],
  },
  {
    org: 'Securinets ENIT',
    role: 'Co-founder · CTF Author & Infra',
    period: 'Mar 2025 — Now',
    stance: 'neutral',
    headline: 'National CTFs with zero downtime',
    points: [
      'Co-founded the ENIT branch of the Tunisian national cybersecurity organization.',
      'Ran infrastructure for 2 national and 2 local CTFs serving 200+ teams with 0 downtime.',
      'Authored 15+ DFIR, reverse engineering and pwn tasks.',
      'Optimized CI/CD and GitHub workflows for author collaboration.',
    ],
    image: '/img/cat-the-flag.png',
    stack: ['CTF Infra', 'DFIR', 'Reversing', 'Pwn', 'CI/CD'],
  },
]

export type Project = {
  name: string
  codename?: string
  stance: Stance
  status: 'active' | 'shipped' | 'classified'
  summary: string
  points: string[]
  stack: string[]
  series?: string
  image?: string
  links?: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    name: 'Resilient C2 Infrastructure for Red Team Operations',
    codename: 'Infra Kes7a',
    image: '/img/c2-infra.png',
    stance: 'offense',
    status: 'active',
    summary: 'OPSEC-compliant, fault-tolerant multi-cloud C2 architecture for long and short engagements.',
    points: [
      'Multi-cloud design across AWS, GCP, DigitalOcean and Cloudflare with fail-over domains.',
      'Domain fronting for network-level blending; hardened redirectors that leak nothing about the stack.',
      'Mythic C2 with HTTP, HTTPx and DNS malleable profiles.',
      'Phishing infrastructure built for undetected initial access.',
    ],
    stack: ['Mythic', 'AWS CloudFront', 'Cloudflare', 'GCP', 'Apache', 'DNS'],
    series: 'infra-kes7a',
  },
  {
    name: 'Detection-as-Code for IBM QRadar',
    codename: 'What The Sigma',
    stance: 'defense',
    status: 'shipped',
    summary: 'Sigma → AQL conversion, idempotent deployment, Atomic Red Team validation and an honest ATT&CK coverage map.',
    points: [
      'Probes the live QRadar API before trusting it, and lets the answer shape the architecture.',
      'Picks between two pySigma pipelines, one of which fails open, and records why.',
      'Proves detections fire by re-running the rule\'s query over the attack window.',
    ],
    stack: ['Sigma', 'pySigma', 'QRadar', 'AQL', 'Atomic Red Team', 'ATT&CK Navigator'],
    series: 'what-the-sigma',
  },
  {
    name: 'Evasive Phishing Infrastructure for MFA Bypass',
    stance: 'offense',
    status: 'active',
    summary: 'Multi-layered, APT-style phishing infrastructure using trusted cloud services.',
    points: ['Custom Evilginx phishlets for multiple trusted services.', 'Trusted cloud services for seamless evasion.'],
    stack: ['Evilginx', 'Cloud', 'OPSEC'],
  },
  {
    name: 'RF Threat Detection Platform',
    codename: 'Everything That Transmits',
    image: '/img/rf-logo.png',
    stance: 'defense',
    status: 'classified',
    summary: 'Confidential public-sector engagement on RF threat detection.',
    points: [],
    stack: ['RF', 'SDR', 'Detection'],
    links: [{ label: 'Code', href: 'https://github.com/7ankalis/rf-detection' }],
  },
  {
    name: 'Malware Analysis Lab',
    image: '/img/malware-lab.png',
    stance: 'defense',
    status: 'shipped',
    summary: 'On-prem and cloud malware lab; static, dynamic and reverse engineering of Zeus and WannaCry.',
    points: [
      'Reverse engineered samples and classified differences in tradecraft.',
      'Replicated behavior and rebuilt base source code; mapped evasion to MITRE IDs.',
    ],
    stack: ['IDA / Ghidra', 'FLOSS', 'Noriben', 'FakeNet', 'Wireshark'],
  },
]

export const education = [
  { school: 'National Engineering School of Tunis (ENIT)', degree: 'Engineering Degree, Telecommunications', period: '2024 — 2027' },
  { school: 'CPGE — PTSI', degree: 'Top 9% in the National Entrance Exam to Engineering Schools', period: 'until 2024' },
  { school: 'Baccalauréat (Technical)', degree: 'With honors — 17.36, ranked 108th nationally', period: '2020' },
]
