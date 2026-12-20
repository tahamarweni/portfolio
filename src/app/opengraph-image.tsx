import { fanFor, ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — Platform security engineer & researcher'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({
    kicker: 'portfolio',
    title: 'Taha Marouani',
    sub: 'Offense and defense: penetration testing, detection engineering and platform security.',
    fan: fanFor('home'),
  })
}
