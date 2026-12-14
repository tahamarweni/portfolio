/**
 * Marks for the roles in the hero ticker. None of these disciplines has an official logo, so each
 * gets one drawn in the site's line style (24 grid, 1.5 stroke), in its stance colour.
 */
const ICONS: Record<string, React.ReactNode> = {
  // a cloud with a shield inside it
  'Cloud Security & DevSecOps': (
    <>
      <path d="M7 18.5h10.2a4.3 4.3 0 0 0 .5-8.6 5.9 5.9 0 0 0-11.3 1.4A3.6 3.6 0 0 0 7 18.5Z" />
      <path d="M12 10.2l2.6 1v1.9c0 1.7-1.1 2.9-2.6 3.5-1.5-.6-2.6-1.8-2.6-3.5v-1.9Z" fill="currentColor" fillOpacity=".22" />
    </>
  ),
  // servers routing out through a single redirector
  'Red Team Infrastructure': (
    <>
      <rect x="2.5" y="3.5" width="11" height="4.6" rx="1.2" />
      <rect x="2.5" y="9.7" width="11" height="4.6" rx="1.2" />
      <rect x="2.5" y="15.9" width="11" height="4.6" rx="1.2" />
      <circle cx="5.2" cy="5.8" r=".7" fill="currentColor" stroke="none" />
      <circle cx="5.2" cy="12" r=".7" fill="currentColor" stroke="none" />
      <circle cx="5.2" cy="18.2" r=".7" fill="currentColor" stroke="none" />
      <path d="M13.5 5.8C17 5.8 17.4 10 19.3 10M13.5 18.2C17 18.2 17.4 14 19.3 14M13.5 12H17.2" strokeDasharray="1.6 1.6" />
      <circle cx="19.8" cy="12" r="2.2" />
    </>
  ),
  // a radar sweep with one hit on it
  'Detection Engineering': (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="4.4" opacity=".45" />
      <path d="M12 12L18.1 5.9A8.6 8.6 0 0 0 12 3.4Z" fill="currentColor" fillOpacity=".22" stroke="none" />
      <path d="M12 12L18.1 5.9" />
      <path d="M12 2v1.6M12 20.4V22M2 12h1.6M20.4 12H22" opacity=".6" />
      <circle cx="8.3" cy="15.2" r="1.25" fill="currentColor" stroke="none" />
    </>
  ),
  // a padlock with a breach running through it
  'Penetration Testing': (
    <>
      <path d="M7.6 10.5V7.6a4.4 4.4 0 0 1 8.8 0v2.9" />
      <rect x="4.5" y="10.5" width="15" height="10.2" rx="2.2" />
      <path d="M12.6 12.4L10.6 15.4H13.4L11.4 18.8" strokeLinejoin="round" />
    </>
  ),
  // a magnifier over a fingerprint
  'DFIR & Threat Hunting': (
    <>
      <circle cx="10.4" cy="10.4" r="6.8" />
      <path d="M15.4 15.4L21 21" strokeWidth="2" />
      <path d="M7.2 10.6C7.4 8.6 8.8 7.3 10.5 7.3C12.4 7.3 13.7 8.7 13.8 10.6" opacity=".7" />
      <path d="M8.6 13.4C8.4 12.8 8.4 12.2 8.5 11.4C8.7 10.2 9.5 9.4 10.5 9.4C11.6 9.4 12.4 10.3 12.4 11.6V12.6" />
      <path d="M10.5 11.4V14.4" />
    </>
  ),
}

export function RoleIcon({ role, className }: { role: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      {ICONS[role]}
    </svg>
  )
}

export const roleStance = (role: string) => (/infrastructure|penetration/i.test(role) ? 'offense' : 'defense')
