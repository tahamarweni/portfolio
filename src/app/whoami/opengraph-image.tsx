import { ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Who Taha Marouani is: experience, findings and skills'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'whoami', title: 'The path so far.', sub: 'Experience across cloud security, DevSecOps, pentest and detection. Findings, rankings, certifications.', stance: 'defense' })
}
