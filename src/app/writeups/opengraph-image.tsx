import { ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — writeups'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'writeups', title: 'Compromise log.', sub: 'Every box, room and sherlock, from first packet to root.', stance: 'offense' })
}
