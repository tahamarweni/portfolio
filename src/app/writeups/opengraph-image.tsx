import { fanFor, ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — writeups'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'writeups', title: 'Lab writeups.', sub: 'Hack The Box investigations and TryHackMe rooms.', stance: 'offense', fan: fanFor('writeups') })
}
