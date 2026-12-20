import { fanFor, ogImage, ogSize, ogType } from '@/lib/og'

export const alt = 'Taha Marouani — projects'
export const size = ogSize
export const contentType = ogType

export default function Image() {
  return ogImage({ kicker: 'projects', title: 'Projects.', sub: 'Pentests, red team infrastructure, detection pipelines and labs, offense and defense.', stance: 'offense', fan: fanFor('projects') })
}
