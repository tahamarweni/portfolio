/**
 * Everything about you that is not a post lives here. Edit freely — the home page,
 * /whoami, the footer and metadata all read from this file.
 */
export const site = {
  name: 'Taha Marouani',
  handle: 'tahamarweni',
  url: 'https://www.taha-marouani.site',
  title: 'Taha Marouani — Platform Security Engineer & Researcher',
  jobTitle: 'Platform Security Engineer',
  description:
    'Taha Marouani, platform security engineer and researcher in Tunisia: penetration testing, cloud and Kubernetes security, detection engineering. Writeups, research and field notes.',
  roles: ['Cloud Security & DevSecOps', 'Penetration Testing', 'Detection Engineering', 'Red Team Infrastructure', 'DFIR & Threat Hunting'],
  location: 'Ben Arous, Tunisia',
  socials: {
    github: 'https://github.com/tahamarweni',
    linkedin: 'https://www.linkedin.com/in/taha-marouani',
    hackthebox: 'https://app.hackthebox.com/public/users/1732565',
  },
  nav: [
    { href: '/writeups', label: 'writeups', key: '01' },
    { href: '/blog', label: 'blog', key: '02' },
    { href: '/projects', label: 'projects', key: '03' },
    { href: '/whoami', label: 'profile', key: '04' },
  ],
} as const

export type Stance = 'offense' | 'defense' | 'neutral'

/**
 * The one line that holds the three strands together: how attackers think, how defenders work,
 * and building the fix as code.
 */
export const oneLiner = 'I look at an architecture like an attacker and fix it like a platform engineer: in code, without breaking production.'

/** years of hands-on security work, as the canonical profile states it ("trois ans") */
/** the id a heading or row gets, so other pages can link straight to it */
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const experienceYears = 3

export const arsenal: Record<'offense' | 'defense', { title: string; blurb: string; items: string[] }> = {
  offense: {
    title: 'Offense',
    blurb: 'Authorised testing that shows defence where it breaks: black-box and white-box pentests, red team infrastructure, Active Directory and API attacks.',
    items: ['Black & white-box pentest', 'Active Directory', 'C2 & Redirectors', 'Domain Fronting', 'Evilginx', 'API security · IDOR / BOLA', 'AWS / GCP / Cloudflare', 'Reverse Engineering'],
  },
  defense: {
    title: 'Defense',
    blurb: 'Threat hunting, detection-as-code and DFIR, and the platform work that turns each fix into a guardrail.',
    items: ['Microsoft Sentinel · KQL', 'Sigma', 'QRadar / AQL', 'Wazuh', 'TheHive · MISP · Cortex', 'ATT&CK', 'Kubernetes · GitOps', 'Terraform · Ansible', 'DFIR'],
  },
}

export type Experience = {
  org: string
  role: string
  period: string
  /** start month, yyyy-mm: orders the timeline, since several roles overlap */
  start: string
  stance: Stance
  headline: string
  points: string[]
  stack: string[]
  image?: string
  links?: { label: string; href: string }[]
}

/** most recent first: the two ongoing roles (Auvelisse, freelance) side by side, then the internships, then the club */
export const experience: Experience[] = [
  {
    org: 'Auvelisse',
    role: 'DevSecOps & Platform Engineer',
    period: 'Apr 2026 — Now',
    start: '2026-04',
    stance: 'defense',
    headline: 'Securing AUVA-X, a multi-site edge Kubernetes platform run through GitOps',
    points: [
      '**Keep a multi-site edge ==Kubernetes== platform reliable and secure** through ==GitOps==: fleet monitoring, alert response, onboarding of new sites.',
      '**Review and merge ==infrastructure-as-code== changes**: nothing reaches a cluster except through Git.',
      '**Tune admission and runtime security policies** (==policy-as-code==, ==network policies==) as real workloads expose gaps or noise.',
      '**Manage secrets, identities, certificates and access**, including access through a ==Warpgate== bastion.',
      '**Run ==backup restore drills==**, and keep runbooks and documentation accurate as the platform changes.',
      '**Take part in the architecture decisions** on how the platform scales and evolves, across ==cloud and on-premise== hardware.',
    ],
    stack: ['Kubernetes', 'GitOps', 'Infrastructure as code', 'Policy-as-code', 'Network policies', 'Runtime security', 'Certificates', 'Warpgate'],
  },
  {
    org: 'Freelance',
    role: 'Cloud & Infrastructure Security Consultant',
    period: 'Sep 2024 — Now',
    start: '2024-09',
    stance: 'offense',
    headline: 'Startups and SMEs whose infrastructure grew faster than their security',
    points: [
      '**Same method for every client**: a written scope, a black-box test, a white-box review, findings rated on impact, likelihood and effort, a safe order of fixes, then a ==re-test==.',
      '**==Black-box and white-box penetration tests==** of SME networks (10–20 hosts per VLAN): reconnaissance, exploitation, post-exploitation, ==privilege escalation==.',
      '**Patched CVEs and network misconfigurations** (segmentation, VLANs, firewall rules, Wi-Fi); hardened ==IAM on Azure, AWS and GCP==, removing ==standing privileges==, with remediation plans prioritised by risk (CVSS).',
      '**==DevSecOps audits== of CI/CD pipelines**: ==exposed secrets==, over-permissive tokens, unsafe deployment practices, with recommendations on which scanners and controls to adopt.',
      '**CI/CD, infrastructure pipelines and ==database access== security** for a database-platform startup.',
      '**==Purple team== exercises** replaying ==APT techniques== with the client’s defenders: what an attacker really reaches, and what detection actually sees.',
    ],
    stack: ['Pentest', 'Cloud IAM', 'Network segmentation', 'CI/CD security', 'Purple team', 'CVSS'],
  },
  {
    org: 'ODDO BHF Tunis',
    role: 'Cloud Security & Detection Intern (Azure)',
    period: 'Jul — Sep 2026',
    start: '2026-07',
    stance: 'defense',
    headline: 'Multi-agent AI and attack-path detection on Azure AI Foundry, through to production',
    points: [
      '**Designed and deployed a ==multi-agent system== and a ==RAG pipeline==** on ==Azure AI Foundry==, inside the group’s Azure environment, ==through to production==.',
      '**The multi-agent system serves the ==Vulnerability Operations Center==**: vulnerability triage, CVSS-based risk scoring and prioritisation, remediation tracking.',
      '**The agentic RAG pipeline supports security investigations**, ==CTI enrichment== and day-to-day SOC operations.',
      '**==Attack-path detection== across the group** (Azure and SaaS), aligned with the Cyber Kill Chain and ==MITRE ATT&CK==: it reasons over successive attack stages instead of isolated alerts.',
      '**Benchmarked ==Azure AI Foundry==-hosted models against locally hosted models** for vulnerability triage and CVSS scoring.',
      '**Owned the ==pre-production deployment==**: staging, validation against real operational data, and clearance for production.',
    ],
    stack: ['Azure AI Foundry', 'Multi-agent', 'Agentic RAG', 'CVSS', 'MITRE ATT&CK', 'Cyber Kill Chain'],
  },
  {
    org: 'BIAT IT',
    role: 'SOC Intern — Azure Threat Hunting',
    period: 'Jun — Aug 2025',
    start: '2025-06',
    stance: 'defense',
    headline: 'Threat hunting on Microsoft Sentinel in a bank’s security operations centre',
    points: [
      '**Ran ==5 hypothesis-driven hunts== in ==KQL== on Microsoft Sentinel** across the bank’s Azure environments (Entra ID identities, Azure activity), for intrusion traces and misconfigurations the existing alerts missed.',
      '**Followed ==APT groups== targeting Azure, the banking sector and France**, including supply-chain attacks; wrote ==5+ CTI reports== mapped to MITRE ATT&CK and turned them into hunt hypotheses.',
      '**Correlated ==IoCs and TTPs==** across historical incidents and logs.',
      '**Triaged multi-source SIEM alerts**: root-caused and resolved ==50+ false positives== in the detection logic, and tuned the rules to cut alert fatigue.',
      '**Investigated ==2 major incidents== end to end**: initial indicators, triage, forensic analysis, root cause and written report.',
    ],
    stack: ['Microsoft Sentinel', 'KQL', 'Entra ID', 'Threat intelligence', 'MITRE ATT&CK', 'Incident response'],
  },
  {
    org: 'Securinets ENIT',
    role: 'Infrastructure Lead, CTF Author & Trainer',
    period: 'Sep 2024 — Now',
    start: '2024-09',
    stance: 'neutral',
    headline: '4 multi-cloud CTF platforms, 200+ teams, 48-hour live events, no downtime',
    points: [
      '**Designed and operated ==4 multi-cloud competition platforms==** (Azure, AWS, GCP) hosting national and international CTFs for ==200+ teams== over 48-hour live events, ==without downtime==.',
      '**Ran containerised challenge workloads** (Docker), DNS and TLS through Cloudflare, and ==on-call monitoring and incident response== for the whole event window.',
      '**Provisioned every environment as code** with ==Terraform and Ansible==, so each event is rebuilt, reviewed and torn down reproducibly instead of by hand.',
      '**Hardened the club’s ==GitHub Actions== workflows** (secrets handling, token permissions, review before merge) and maintain the repositories that ship challenges to production.',
      '**Authored ==20+ DFIR, reverse-engineering and malware-analysis challenges==** built from PCAPs, disk images, memory dumps, Windows logs and packed PE binaries.',
      '**Train and mentor members** in forensics, reverse engineering and infrastructure.',
    ],
    image: '/img/cat-the-flag.png',
    stack: ['Azure', 'AWS', 'GCP', 'Terraform', 'Ansible', 'Docker', 'Cloudflare', 'GitHub Actions'],
    links: [{ label: 'GitHub', href: 'https://github.com/securinets-enit' }],
  },
]

export type Project = {
  /** its page: /projects/<slug> */
  slug: string
  /** a milestone (client finding) rather than a build: listed on the milestones side */
  milestone?: boolean
  /** public source code: shows an open-source badge */
  repo?: string
  /** its banner: a technical sheet from design/covers/project-<slug>/, copied to /img/projects/<slug>.png */
  cover?: string
  name: string
  codename?: string
  stance: Stance
  status: 'active' | 'shipped' | 'classified'
  period?: string
  distinction?: string
  summary: string
  points: string[]
  /** display-only keywords, shown as #tags on its page (unlike `tags`, they pull in no posts) */
  topics?: string[]
  /** per point, in order: the techniques and weakness classes that point is about */
  findingTags?: string[][]
  stack: string[]
  series?: string
  /** tags whose posts and writeups belong on its page, besides its series */
  tags?: string[]
  image?: string
  links?: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    slug: 'client-pentest',
    cover: '/img/projects/client-pentest.png',
    milestone: true,
    name: 'Client Penetration Test',
    stance: 'offense',
    status: 'classified',
    distinction: 'Escalated to a regulatory breach assessment',
    summary:
      'A freelance, authorized penetration test for a client operating across several continents. Several critical findings put sensitive production data within reach, and the real exposure turned out far wider than the client believed.',
    points: [
      'Critical exposure: sensitive production data was reachable far beyond its intended boundary, across the organisation’s entities in several countries.',
      'Large-scale impact: a significant volume of personal and business records was exposed, enough to warrant a formal regulatory assessment.',
      'Original technique: a new way of mapping the target’s internals without modifying a single record.',
      'Chained weaknesses: individually minor issues combined into a path to the systems that mattered most.',
      'Privileged foothold: one chain ended in authenticated access to internal operational functions.',
      'Perimeter bypass: edge protections were circumvented to reach core systems directly.',
      'Business impact: every finding tied to its regulatory and supply-chain consequences, with a prioritised remediation path.',
    ],
    topics: ['penetration-testing', 'red-team', 'api-security', 'broken-access-control', 'idor', 'bola', 'missing-authentication', 'multi-tenant-isolation', 'pii-exposure', 'gdpr', 'attack-chaining', 'waf-bypass', 'supply-chain-risk', 'responsible-disclosure'],
    findingTags: [
      ['missing-authentication', 'broken-access-control', 'pii-exposure', 'CWE-306', 'API2:2023'],
      ['data-breach', 'large-scale-exposure', 'regulatory-impact', 'gdpr'],
      ['non-destructive-recon', 'id-space-walking', 'hidden-tenant-discovery', 'bola', 'API1:2023'],
      ['attack-chaining', 'stored-xss', 'business-logic', 'CWE-79'],
      ['privileged-foothold', 'authorization-bypass', 'broken-function-level-authorization', 'API5:2023'],
      ['waf-bypass', 'origin-ip-exposure', 'header-trust-abuse'],
      ['business-impact', 'supply-chain-risk', 'remediation-planning', 'responsible-disclosure'],
    ],
    stack: ['Penetration testing', 'Attack chaining', 'Risk assessment', 'Regulatory impact', 'Supply-chain risk', 'Remediation planning', 'Responsible disclosure'],
  },
  {
    slug: 'azure-attack-paths',
    cover: '/img/projects/azure-attack-paths.png',
    name: 'Azure Attack Path Analysis',
    stance: 'defense',
    status: 'active',
    summary: 'Assets (CMDB), Azure misconfigurations and CVEs, combined into the paths an attacker could take through the network.',
    points: [
      'Takes the asset inventory (CMDB), the list of configurations and misconfigurations, and the CVEs.',
      'Maps each to MITRE ATT&CK and chains them into possible attack paths: privilege escalation and lateral movement from one asset to the next.',
      'Output: chained attack paths, each step mapped to an ATT&CK technique.',
    ],
    topics: ['cloud-security', 'azure', 'attack-paths', 'attack-graphs', 'vulnerability-management', 'misconfiguration', 'cve', 'lateral-movement', 'privilege-escalation', 'mitre-attack', 'exposure-management'],
    stack: ['Azure', 'CMDB', 'CVE', 'MITRE ATT&CK', 'Attack paths'],
  },
  {
    slug: 'infra-kes7a',
    cover: '/img/projects/infra-kes7a.png',
    name: 'Purple Team C2 Framework: Resilient Multi-Cloud Infrastructure',
    codename: 'Infra Kes7a',
    image: '/img/c2-infra.png',
    stance: 'offense',
    status: 'shipped',
    period: 'Nov 2025 — May 2026',
    summary: 'Multi-cloud red team infrastructure built to test and improve detection, for persistent, weeks-long adversary emulation.',
    points: [
      'Multi-tier design that separates disposable front-line redirectors from protected C2 back-ends, so any exposed node can be replaced without losing the operation.',
      'Every tier provisioned and configured as code: any component redeployed, rotated or torn down reproducibly.',
      'Managed domains and DNS, issued and rotated TLS certificates; domain fronting, trusted cloud services and malleable C2 profiles that mimic enterprise traffic, to test how far static, dynamic and EDR analysis could see.',
      'Replayed real threat-actor TTPs against enterprise-style targets, producing ATT&CK-labelled telemetry with known ground truth.',
      'Purple team loop: correlated the activity with SIEM and EDR telemetry, wrote Sigma and YARA rules, tuned each until it caught its technique without noise, and measured coverage in ATT&CK Navigator.',
    ],
    topics: ['red-team', 'purple-team', 'c2', 'command-and-control', 'adversary-emulation', 'redirectors', 'domain-fronting', 'malleable-c2', 'opsec', 'infrastructure-as-code', 'multi-cloud', 'detection-engineering', 'sigma', 'yara', 'mitre-attack'],
    stack: ['Infrastructure as code', 'Redirectors', 'Domain fronting', 'Malleable C2', 'TLS / PKI', 'Sigma', 'YARA', 'ATT&CK Navigator'],
    series: 'infra-kes7a',
  },
  {
    slug: 'azure-soc-stack',
    cover: '/img/projects/azure-soc-stack.png',
    tags: ['sysmon', 'siem', 'soc'],
    name: 'Monitoring & Response Stack on Azure',
    image: '/img/soc-lab.png',
    stance: 'defense',
    status: 'shipped',
    period: 'Jun 2025 — Jan 2026',
    summary: 'A SOC lab on Azure: SIEM, case management, automated analysis and threat intelligence, in a segmented virtual network.',
    points: [
      'Wazuh, TheHive, Cortex and MISP on Azure, with access restricted to management paths.',
      'Sysmon, Windows Event Logs and Linux syslog normalised into a common schema, so sources correlate and alert together.',
      'ATT&CK-mapped rules validated against a GOAD Active Directory range: Kerberoasting, AS-REP Roasting, ACL abuse, Pass-the-Hash, Pass-the-Ticket, DCSync.',
      'SOAR playbooks for IoC lookups, MISP correlation and enrichment, with cases opened automatically in TheHive.',
    ],
    topics: ['blue-team', 'soc', 'siem', 'soar', 'azure', 'wazuh', 'thehive', 'misp', 'threat-intelligence', 'log-normalisation', 'sysmon', 'active-directory-attacks', 'detection-engineering', 'mitre-attack'],
    stack: ['Azure', 'Wazuh', 'TheHive', 'Cortex', 'MISP', 'Sysmon', 'SOAR'],
  },
  {
    slug: 'what-the-sigma',
    cover: '/img/projects/what-the-sigma.png',
    name: 'Detection-as-Code for IBM QRadar',
    codename: 'What The Sigma',
    stance: 'defense',
    status: 'active',
    summary: 'A GitHub Actions pipeline where Git is the source of truth: Sigma rules converted to QRadar AQL and deployed on merge.',
    points: [
      'Community Sigma rules converted to IBM QRadar AQL with pySigma and deployed automatically on merge.',
      'After each deployment, Atomic Red Team replays the ATT&CK techniques and checks that the expected QRadar offences fire.',
      'Every rule change versioned, with automated rollback to the last known-good state if a deployment floods analysts with false positives.',
      'ATT&CK Navigator layers regenerated after each cycle to document real coverage.',
    ],
    topics: ['detection-as-code', 'detection-engineering', 'sigma', 'qradar', 'aql', 'ci-cd', 'github-actions', 'atomic-red-team', 'attack-simulation', 'rollback', 'coverage-mapping', 'mitre-attack'],
    stack: ['Sigma', 'pySigma', 'QRadar', 'AQL', 'GitHub Actions', 'Atomic Red Team', 'ATT&CK Navigator'],
    series: 'what-the-sigma',
  },
  {
    slug: 'agentic-ai-soar',
    cover: '/img/projects/agentic-ai-soar.png',
    tags: ['soc', 'threat-detection'],
    name: 'Agentic AI-SOAR for Security Investigation',
    stance: 'defense',
    status: 'active',
    summary: 'A multi-agent SOAR built with CrewAI for alert triage, investigation, CTI enrichment, hunting and response planning.',
    points: [
      'LLM agents reason over normalised alerts and query security tools through controlled APIs and tool-calling.',
      'Shared incident state and memory: entities, IoCs, evidence, timelines, ATT&CK techniques, hypotheses and findings.',
      'Generates contextual KQL, SPL and Elastic queries, pivots across related entities and explains its recommendations; containment always needs a human to authorise it.',
    ],
    topics: ['ai-security', 'llm-agents', 'multi-agent', 'soar', 'soc-automation', 'alert-triage', 'threat-hunting', 'cti-enrichment', 'kql', 'spl', 'human-in-the-loop', 'mitre-attack'],
    stack: ['CrewAI', 'LLM agents', 'KQL', 'SPL', 'Elastic', 'MITRE ATT&CK'],
  },
  {
    slug: 'ai-red-team',
    cover: '/img/projects/ai-red-team.png',
    name: 'Agentic AI Red Team Framework',
    stance: 'offense',
    status: 'shipped',
    period: '2026',
    summary: 'Red teaming autonomous “AI SRE”-style agents: prompt injection and tool-call abuse, and the detections that catch them.',
    points: [
      'A lab LLM agent with tool-calling access: filesystem, HTTP, and a mock incident and ticketing API.',
      'Direct and indirect prompt-injection payloads planted in tool outputs, retrieved documents and web content.',
      'Chained harmless tool calls into unintended actions; tested agent-boundary and approval-gate bypasses.',
      'Delivered a threat model and a detection ruleset that flags anomalous tool-call sequences, for SOC integration.',
    ],
    topics: ['ai-red-teaming', 'llm-security', 'prompt-injection', 'indirect-prompt-injection', 'tool-call-abuse', 'agent-security', 'approval-gate-bypass', 'threat-modelling', 'detection-engineering', 'owasp-llm-top-10'],
    stack: ['Prompt injection', 'Tool-calling', 'LLM agents', 'Threat modelling', 'Detection rules'],
  },
  {
    slug: 'goad-lab',
    cover: '/img/projects/goad-lab.png',
    tags: ['active-directory', 'bloodhound', 'kerberos', 'adcs'],
    name: 'Active Directory Attack Lab',
    codename: 'GOAD',
    stance: 'offense',
    status: 'shipped',
    period: 'Jan 2026',
    summary: 'A multi-machine AD range replicating an enterprise Windows estate, attacked end to end and documented for the blue team.',
    points: [
      'Domain controllers, workstations and cross-domain trusts.',
      'Attack chains mapped to MITRE ATT&CK: Kerberoasting, AS-REP Roasting, ACL abuse, Pass-the-Hash, Pass-the-Ticket, DCSync, lateral movement.',
      'Each TTP documented with its IoCs and detection vectors; the same range validated the Azure monitoring stack’s detections.',
    ],
    topics: ['active-directory', 'red-team', 'kerberoasting', 'as-rep-roasting', 'acl-abuse', 'pass-the-hash', 'pass-the-ticket', 'dcsync', 'lateral-movement', 'bloodhound', 'impacket', 'detection-engineering', 'mitre-attack'],
    stack: ['GOAD', 'BloodHound', 'Rubeus', 'Mimikatz', 'Impacket', 'MITRE ATT&CK'],
  },
  {
    slug: 'mfa-phishing-research',
    cover: '/img/projects/mfa-phishing-research.png',
    tags: ['red-team', 'opsec'],
    name: 'Phishing Infrastructure for MFA-Bypass Research',
    stance: 'offense',
    status: 'shipped',
    period: 'Jan — May 2026',
    summary: 'Lab research into why phishing-resistant MFA matters: an APT-inspired, multi-layer phishing setup, built and used only in a controlled lab.',
    points: [
      'Evilginx reverse-proxy phishlets demonstrating MFA bypass on representative lab services.',
      'Trusted cloud services, used to study how detection and evasion mechanisms behave.',
      'The lesson for defenders: phishing-resistant MFA such as FIDO2, and conditional access.',
    ],
    topics: ['phishing', 'mfa-bypass', 'adversary-in-the-middle', 'evilginx', 'session-hijacking', 'red-team', 'apt-emulation', 'fido2', 'phishing-resistant-mfa', 'conditional-access', 'identity-security'],
    stack: ['Evilginx', 'Cloud', 'MFA', 'FIDO2'],
  },
  {
    slug: 'malware-analysis',
    cover: '/img/projects/malware-analysis.png',
    tags: ['reverse-engineering', 'dfir'],
    name: 'Malware Analysis & DFIR',
    image: '/img/malware-lab.png',
    stance: 'defense',
    status: 'shipped',
    period: 'Oct 2024 — Mar 2025',
    summary: 'Reverse engineering of the Zeus banking trojan and WannaCry ransomware, from sample to detection.',
    points: [
      'Static and dynamic analysis in an isolated sandbox with IDA, Ghidra and gdb.',
      'Reconstructed the infection chains, mapped behaviour to MITRE ATT&CK, and extracted host- and network-based IoCs.',
      'Wrote persistence- and behaviour-based YARA signatures and validated them in the SOC lab.',
    ],
    topics: ['malware-analysis', 'reverse-engineering', 'dfir', 'static-analysis', 'dynamic-analysis', 'banking-trojan', 'ransomware', 'zeus', 'wannacry', 'ioc-extraction', 'yara', 'sandboxing', 'mitre-attack'],
    stack: ['IDA', 'Ghidra', 'gdb', 'YARA', 'MITRE ATT&CK'],
  },
]

/** the home page's urgent pill: the newest thing worth a click */
export const milestone = {
  label: 'Latest milestone',
  title: 'Client data breach, found & reported',
  href: '/projects/client-pentest#findings',
}

export const education = [
  {
    school: 'École Nationale d’Ingénieurs de Tunis (ENIT)', short: 'ENIT', degree: 'Engineering degree in Telecommunications', period: 'Sep 2023 — 2027', start: '2023-09',
    points: [
      'Networks, telecom systems and infrastructure. Final year.',
      'Top grade in the ICT department for both independent projects: resilient multi-cloud infrastructure, and malware analysis & reverse engineering.',
    ],
  },
  {
    school: 'IPEI El Manar', short: 'IPEI El Manar', degree: 'Preparatory classes, Physics & Technology (PT)', period: 'Sep 2020 — Jul 2023', start: '2020-09',
    points: ['Top 9% in the national entrance competition for engineering schools.'],
  },
  {
    school: 'Tunisia', short: 'Baccalauréat', degree: 'Baccalauréat Technique', period: 'Jun 2020', start: '2020-06',
    points: ['17.36/20, highest honours (mention Très Bien).'],
  },
]

export const certifications = [
  { name: 'Certified Penetration Testing Specialist (CPTS)', issuer: 'Hack The Box', status: 'in progress', scope: 'Penetration testing and Active Directory enumeration' },
  { name: 'Reverse Engineering 101', issuer: 'Kaspersky', status: 'earned', scope: 'Windows PE binaries written in C/C++, Rust and Go' },
  { name: 'CCNAv7: Introduction to Networks', issuer: 'Cisco', status: 'earned', scope: 'Networking fundamentals' },
  { name: 'Machine Learning Specialization', issuer: 'Stanford Online', status: 'earned', scope: 'Machine learning' },
] as const

export const rankings = [
  { event: 'Hack The Box Sherlock Holmes 2025', result: '1st in Tunisia', detail: '38th of 11,342 worldwide', category: 'DFIR' },
  { event: 'Kaspersky Corporate CTF 2025', result: '34th in MENA', detail: 'regional ranking', category: 'CTF' },
  { event: 'Cube CTF 2025', result: '5th of 375 teams', detail: 'top 1.3%', category: 'CTF' },
] as const

export type Milestone = { kind: 'finding' | 'research' | 'ranking'; when: string; title: string; line: string; href?: string; cta?: string; latest?: boolean }

/** the projects page's left side: findings, research and results, newest first */
export const milestones: Milestone[] = [
  { kind: 'finding', when: 'Client work', title: 'Client data breach, found & reported', line: 'Critical exposure of a client’s production data, escalated to a regulatory breach assessment.', href: '/projects/client-pentest', cta: 'read the findings', latest: true },
  { kind: 'research', when: '2026', title: 'Research paper accepted at I2CIT', line: 'An IEEE conference. The paper goes to IEEE for publication next.' },
  ...rankings.map((r) => ({ kind: 'ranking' as const, when: r.event.match(/\d{4}/)?.[0] ?? '', title: `${r.result}, ${r.event.replace(/ \d{4}$/, '')}`, line: `${r.detail} · ${r.category}`, href: '/whoami#board', cta: 'see the board' })),
]

/** Real-world findings worth leading with — the field counterpart to the rankings. Kept generic: client work stays confidential. */
export const findings = [
  { result: 'Critical exposure of production data', context: 'Freelance client pentest — reachable far beyond its intended boundary', tag: 'CRITICAL', href: '/projects/client-pentest#f-01' },
  { result: 'Personal and business records exposed at scale', context: 'Escalated to a regulatory breach assessment', tag: 'PII', href: '/projects/client-pentest#f-02' },
  { result: 'Original, zero-write mapping technique', context: 'The target’s internals mapped without modifying a single record', tag: 'TECHNIQUE', href: '/projects/client-pentest#f-03' },
] as const

/** what I know, and where I used it: every row points at evidence on this site */
export const skills: { area: string; items: string[]; where: string }[] = [
  { area: 'Cloud & identity', items: ['Azure', 'AWS', 'GCP', 'IAM / RBAC', 'Least privilege', 'Microsoft Entra ID', 'Azure AI Foundry', 'Cloudflare'], where: 'Freelance, ODDO BHF, BIAT IT, Securinets' },
  { area: 'Platform & IaC', items: ['Kubernetes', 'GitOps', 'Terraform', 'Ansible', 'Docker', 'Policy-as-code', 'Linux hardening', 'Active Directory'], where: 'Auvelisse, Securinets, C2 framework' },
  { area: 'DevSecOps', items: ['GitHub Actions security', 'Secure SDLC', 'Pre-production gates', 'Secret scanning · SAST · SCA · DAST', 'Trivy', 'Secrets management', 'Warpgate', 'CVSS'], where: 'Freelance, Auvelisse, Securinets' },
  { area: 'PKI & certificates', items: ['PKI design', 'X.509', 'TLS', 'Issuance, renewal & rotation'], where: 'Auvelisse, Securinets, C2 framework' },
  { area: 'Networking', items: ['TCP/IP', 'Routing & switching', 'VLANs & segmentation', 'Firewalling', 'DNS', 'Chisel · Proxychains', 'Wi-Fi security', 'Wireshark'], where: 'Freelance, Securinets, Cisco CCNAv7 ITN' },
  { area: 'Detection & response', items: ['Microsoft Sentinel (KQL)', 'Wazuh', 'Elastic', 'IBM QRadar', 'QRadar SOAR', 'TheHive · Cortex', 'Shuffle', 'MISP · OpenCTI', 'Sysmon'], where: 'BIAT IT, Azure monitoring stack, AI-SOAR' },
  { area: 'Detection engineering', items: ['Sigma', 'YARA', 'pySigma', 'MITRE ATT&CK & Navigator', 'Cyber Kill Chain', 'Atomic Red Team', 'Caldera', 'Purple teaming'], where: 'What The Sigma, C2 framework, BIAT IT, ODDO BHF' },
  { area: 'Threat intelligence', items: ['CTI reporting', 'IoC extraction', 'TTP analysis', 'APT tracking'], where: 'BIAT IT, malware analysis' },
  { area: 'Offensive security', items: ['Black & white-box pentest', 'Red teaming', 'Adversary emulation', 'OWASP Top 10 · API (IDOR, BOLA, JWT)', 'Code review', 'AD attacks', 'BloodHound · Rubeus · Mimikatz · Impacket', 'Nmap', 'Evilginx'], where: 'Freelance, GOAD lab, C2 framework' },
  { area: 'Malware & forensics', items: ['Static & dynamic analysis', 'Sandboxing', 'IDA · Ghidra · gdb', 'Disk & memory forensics', 'PCAP analysis'], where: 'Malware analysis project, Securinets challenges' },
  { area: 'AI & LLM security', items: ['Agent red teaming', 'Prompt injection', 'Tool-calling abuse', 'Guardrail bypass testing', 'RAG', 'Multi-agent (CrewAI, Azure AI Foundry)'], where: 'ODDO BHF, AI-SOAR, AI red team framework' },
  { area: 'Governance', items: ['ISO 27001', 'NIS2', 'GDPR', 'Risk management', 'Vulnerability management'], where: 'Freelance' },
  { area: 'Programming', items: ['Python', 'Go', 'Bash', 'C', 'C++', 'C# / .NET', 'Git'], where: 'Across projects' },
]

export const languages = [
  { name: 'French', level: 'Professional' },
  { name: 'English', level: 'Professional' },
  { name: 'Arabic', level: 'Native' },
] as const
