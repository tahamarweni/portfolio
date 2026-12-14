import { arsenal } from '@/lib/site'

/**
 * Tool marks for the arsenal ticker. Vendor logos (AWS, Google Cloud, Cloudflare, IBM for QRadar, Windows
 * for Active Directory) are the official Simple Icons paths; the rest have no usable mark, so they get a
 * line glyph drawn on the same 24 grid.
 */
const BRAND: Record<string, string> = {
  aws: 'M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.263-.168.311a.51.51 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.416-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.877.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167zM21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994z',
  gcp: 'M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-2.821-4.552l-.043.043.006-.05A9.344 9.344 0 0 0 12.19 2.38zm-.358 4.146c1.244-.04 2.518.368 3.486 1.15a5.186 5.186 0 0 1 1.862 4.078v.518c3.53-.07 3.53 5.262 0 5.193h-5.193l-.008.009v-.04H6.785a2.59 2.59 0 0 1-1.067-.23h.001a2.597 2.597 0 1 1 3.437-3.437l3.013-3.012A6.747 6.747 0 0 0 8.11 8.24c.018-.01.04-.026.054-.023a5.186 5.186 0 0 1 3.67-1.69z',
  cloudflare: 'M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727',
  ibm: 'M23.544 15.993c.038 0 .06-.017.06-.053v-.036c0-.035-.022-.052-.06-.052h-.09v.14zm-.09.262h-.121v-.498h.225c.112 0 .169.066.169.157 0 .079-.036.129-.09.15l.111.19h-.133l-.092-.17h-.07zm.434-.222v-.062c0-.2-.157-.357-.363-.357a.355.355 0 00-.363.357v.062c0 .2.156.358.363.358a.355.355 0 00.363-.358zm-.838-.03c0-.28.212-.492.475-.492.264 0 .475.213.475.491 0 .279-.211.491-.475.491a.477.477 0 01-.475-.49zM16.21 8.13l-.216-.624h-3.56v.624zm.413 1.19l-.216-.623h-3.973v.624zm2.65 7.147h3.107v-.624h-3.108zm0-1.192h3.107v-.623h-3.108zm0-1.19h1.864v-.624h-1.865zm0-1.191h1.864v-.624h-1.865zm0-1.191h1.864v-.624h-3.555l-.175.504-.175-.504h-3.555v.624h1.865v-.574l.2.574h3.33l.2-.574zm1.864-1.815h-3.142l-.217.624h3.359zm-7.46 3.006h1.865v-.624h-1.865zm0 1.19h1.865v-.623h-1.865zm-1.243 1.191h3.108v-.623h-3.108zm0 1.192h3.108v-.624h-3.108zm6.386-8.961l-.216.624h3.776v-.624zm-.629 1.815h4.19v-.624h-3.974zm-4.514 1.19h3.359l-.216-.623h-3.143zm2.482 2.383h2.496l.218-.624h-2.932zm.417 1.19h1.662l.218-.623h-2.098zm.416 1.191h.83l.218-.623h-1.266zm.414 1.192l.217-.624h-.432zm-12.433-.006l4.578.006c.622 0 1.18-.237 1.602-.624h-6.18zm4.86-3v.624h2.092c0-.216-.03-.425-.083-.624zm-3.616.624h1.865v-.624H6.217zm3.617-3.573h2.008c.053-.199.083-.408.083-.624H9.834zm-3.617 0h1.865v-.624H6.217zM9.55 7.507H4.973v.624h6.18a2.36 2.36 0 00-1.602-.624zm2.056 1.191H4.973v.624h6.884a2.382 2.382 0 00-.25-.624zm-5.39 2.382v.624h4.87c.207-.176.382-.387.519-.624zm4.87 1.191h-4.87v.624h5.389a2.39 2.39 0 00-.519-.624zm-6.114 3.006h6.634c.11-.193.196-.402.25-.624H4.973zM0 8.13h4.352v-.624H0zm0 1.191h4.352v-.624H0zm1.243 1.191h1.865v-.624H1.243zm0 1.191h1.865v-.624H1.243zm0 1.19h1.865v-.623H1.243zm0 1.192h1.865v-.624H1.243zM0 15.276h4.352v-.623H0zm0 1.192h4.352v-.624H0Z',
  windows: 'M0,0H11.377V11.372H0ZM12.623,0H24V11.372H12.623ZM0,12.623H11.377V24H0Zm12.623,0H24V24H12.623',
}

const LINE: Record<string, React.ReactNode> = {
  // command and control: one server, agents on the ends of its lines
  c2: (<><rect x="9" y="9" width="6" height="6" rx="1.2" /><path d="M9 9L5 5M15 9l4-4M9 15l-4 4M15 15l4 4" /><circle cx="4" cy="4" r="1.6" /><circle cx="20" cy="4" r="1.6" /><circle cx="4" cy="20" r="1.6" /><circle cx="20" cy="20" r="1.6" /></>),
  // a globe with a mask in front of it
  fronting: (<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c-3 3-3 14 0 17M12 3.5c3 3 3 14 0 17" opacity=".45" /><path d="M6.5 10.2c1.6-1.2 3.6-1.2 5.5 0 1.9-1.2 3.9-1.2 5.5 0-.3 2.6-2.2 3.8-3.8 3.2-.7-.3-1.2-.8-1.7-.8s-1 .5-1.7.8c-1.6.6-3.5-.6-3.8-3.2Z" fill="currentColor" fillOpacity=".25" /></>),
  // traffic bent through a relay
  redirect: (<><path d="M3 17h5.5a3.5 3.5 0 0 0 3.5-3.5v-3A3.5 3.5 0 0 1 15.5 7H20" /><path d="M17.5 4.5L20 7l-2.5 2.5" /><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" /><path d="M3 7h3M3 12h3" opacity=".45" /></>),
  // the phishing hook
  hook: (<><path d="M14 3v11.5a4.5 4.5 0 0 1-9 0V12" /><path d="M5 12l-2 2.5M5 12l2.2 2.2" /><circle cx="14" cy="3" r="1" fill="currentColor" stroke="none" /><path d="M17 6.5c1.6.6 2.8 2 3 3.8M17 9.6c.6.3 1 .8 1.1 1.4" opacity=".5" /></>),
  // pwned
  skull: (<><path d="M12 3c-4.4 0-7.5 3-7.5 7 0 2.5 1.2 4 2.5 5v3h10v-3c1.3-1 2.5-2.5 2.5-5 0-4-3.1-7-7.5-7Z" /><circle cx="9" cy="10.5" r="1.7" fill="currentColor" stroke="none" /><circle cx="15" cy="10.5" r="1.7" fill="currentColor" stroke="none" /><path d="M12 13.2l-.9 1.6h1.8Z" fill="currentColor" stroke="none" /><path d="M10 18v3M14 18v3M12 18v3" /></>),
  // a chip read backwards
  reverse: (<><rect x="6" y="6" width="12" height="12" rx="1.5" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" opacity=".5" /><path d="M14.5 10.2a3 3 0 1 0 .3 3.2" /><path d="M14.6 8.4v2h-2" /></>),
  // an API call with a broken lock on the object id
  api: (<><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /><path d="M13.5 5l-3 14" opacity=".55" /></>),
  // a query over the hunt: the magnifier on a log line
  hunt: (<><path d="M3 6h9M3 10h6M3 14h5" opacity=".5" /><circle cx="15" cy="13" r="4.5" /><path d="M18.3 16.3L21 19" /></>),
  // the helm: a cluster steered from one place
  wheel: (<><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 4.5v5.3M12 14.2v5.3M4.9 9.7l5 1.6M14.1 12.7l5 1.6M4.9 14.3l5-1.6M14.1 11.3l5-1.6" opacity=".7" /></>),
  // infrastructure as code: stacked blocks declared from a file
  iac: (<><path d="M4 5.5l6 3.4v6.6l-6-3.4Z" /><path d="M11.5 9l6-3.4v6.6l-6 3.4Z" fill="currentColor" fillOpacity=".22" /><path d="M11.5 17.4l6-3.4v5.2l-6 3.4Z" opacity=".55" /></>),
  // Sigma rules
  sigma: (<><path d="M17.5 5H6.5l6 7-6 7h11" /><path d="M17.5 5v2M17.5 19v-2" /></>),
  // Wazuh: a shield with the W
  wazuh: (<><path d="M12 2.8l7.5 3v5.6c0 4.6-3.2 8.4-7.5 9.8-4.3-1.4-7.5-5.2-7.5-9.8V5.8Z" /><path d="M8 9l1.8 6L12 10.5l2.2 4.5L16 9" /></>),
  // TheHive, MISP, Cortex: a comb
  hive: (<><path d="M8 3.5l3.5 2v4L8 11.5l-3.5-2v-4ZM16 3.5l3.5 2v4L16 11.5l-3.5-2v-4ZM12 10.5l3.5 2v4L12 18.5l-3.5-2v-4Z" /><path d="M12 18.5V21" opacity=".5" /></>),
  // Atomic Red Team
  atom: (<><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" /><ellipse cx="12" cy="12" rx="9" ry="3.6" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" /></>),
  // ATT&CK: the matrix, a few techniques lit
  matrix: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" opacity=".5" /><rect x="10.2" y="4.2" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="4.2" y="10.2" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="16.2" y="16.2" width="3.6" height="3.6" fill="currentColor" stroke="none" /></>),
  // DFIR: a disk under the glass
  disk: (<><ellipse cx="10" cy="7" rx="6.5" ry="2.6" /><path d="M3.5 7v8c0 1.4 2.9 2.6 6.5 2.6M16.5 7v3.5" /><path d="M3.5 11c0 1.4 2.9 2.6 6.5 2.6" opacity=".5" /><circle cx="16.5" cy="16.5" r="3" /><path d="M18.7 18.7L21 21" /></>),
  // malware: the bug
  bug: (<><rect x="8" y="7.5" width="8" height="12" rx="4" /><path d="M9.5 7.5a2.5 2.5 0 0 1 5 0M12 11v8.5M8 11H4.5M8 15H4M8 18.5l-2.5 2M16 11h3.5M16 15h4M16 18.5l2.5 2M9.8 5.3L8 3.5M14.2 5.3L16 3.5" /></>),
}

const MARKS: Record<string, string[]> = {
  'Black & white-box pentest': ['skull'], 'C2 & Redirectors': ['c2', 'redirect'], 'Domain Fronting': ['fronting'], Evilginx: ['hook'],
  'Active Directory': ['windows'], 'API security · IDOR / BOLA': ['api'], 'AWS / GCP / Cloudflare': ['aws', 'gcp', 'cloudflare'],
  'Reverse Engineering': ['reverse'], 'Microsoft Sentinel · KQL': ['hunt'], Sigma: ['sigma'], 'QRadar / AQL': ['ibm'], Wazuh: ['wazuh'],
  'TheHive · MISP · Cortex': ['hive'], 'ATT&CK': ['matrix'], 'Kubernetes · GitOps': ['wheel'], 'Terraform · Ansible': ['iac'], DFIR: ['disk'],
}

export function ToolMark({ name, className }: { name: string; className?: string }) {
  if (BRAND[name]) return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={BRAND[name]} /></svg>
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {LINE[name]}
    </svg>
  )
}

export function Marquee() {
  const items = [
    ...arsenal.offense.items.map((label) => ({ label, stance: 'offense' })),
    ...arsenal.defense.items.map((label) => ({ label, stance: 'defense' })),
  ]
  const row = [...items, ...items]
  return (
    <div className="relative overflow-hidden border-y border-line bg-ink-1/80 py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-marquee items-center gap-3 font-mono text-sm text-mute hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} data-stance={t.stance} aria-hidden={i >= items.length || undefined}
            className="group flex items-center gap-3 whitespace-nowrap rounded-full border border-paper/[0.07] bg-ink/60 py-1.5 pl-1.5 pr-4 transition hover:border-[var(--accent)]/50 hover:text-paper">
            <span className="flex items-center gap-1">
              {(MARKS[t.label] ?? []).map((m) => (
                <span key={m} className="grid size-7 place-items-center rounded-full bg-[var(--accent)]/10 text-[var(--accent-hi)] transition group-hover:bg-[var(--accent)]/20">
                  <ToolMark name={m} className="size-[15px]" />
                </span>
              ))}
            </span>
            {t.label}
          </span>
        ))}
      </div>
    </div>
  )
}
