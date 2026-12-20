import { fanFor, ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — field notes'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'blog', title: 'Field notes.', sub: 'Answers to my own questions, written down so they stick.', stance: 'defense', fan: fanFor('blog') })
}
