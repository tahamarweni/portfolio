import { fanFor, ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Who Taha Marouani is: experience, findings and skills'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'profile', title: 'Education and experience.', sub: 'Experience across cloud security, DevSecOps, pentest and detection. Findings, rankings, certifications.', stance: 'defense', fan: fanFor('whoami') })
}
