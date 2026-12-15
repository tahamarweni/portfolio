import { ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — Cloud Security & DevSecOps'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({
    kicker: 'portfolio',
    title: 'Taha Marouani',
    sub: 'Cloud security and DevSecOps, from both edges: penetration testing, detection engineering and platform security.',
  })
}
