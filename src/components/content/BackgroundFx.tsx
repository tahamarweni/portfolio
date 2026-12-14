'use client'
import dynamic from 'next/dynamic'
import { useTheme } from '@/lib/theme'

const GridScan = dynamic(() => import('@/components/reactbits/GridScan'), { ssr: false })
const DotLetters = dynamic(() => import('@/components/reactbits/LetterGlitch'), { ssr: false })

export function BackgroundFx({ kind }: { kind: 'scan' | 'grid' | 'glyphs' }) {
  // WebGL and canvas effects read their colours once: remount them when the theme changes
  const theme = useTheme(), L = theme === 'light'
  const lines = L ? '#d4ccc3' : '#26262a'
  return (
    <div key={theme} className="absolute inset-0 -z-20 opacity-70">
      {kind === 'scan' && <GridScan linesColor={lines} scanColor={L ? '#d32f2f' : '#ff4040'} cells={22} glow={0.6} scanDuration={3.5} parallax={0.3} interactive={false} />}
      {kind === 'grid' && <GridScan linesColor={lines} scanColor={L ? '#2b7a5f' : '#55a185'} cells={22} glow={0.6} scanDuration={4} parallax={0.3} interactive={false} />}
      {kind === 'glyphs' && <DotLetters glitchColors={L ? ['#bcd9cc', '#2b7a5f', '#1d664d'] : ['#1c3a30', '#55a185', '#7fe0b5']} baseColor={L ? '#e3dcd4' : '#141c18'} backgroundColor={L ? '#f3eee8' : '#09090a'} fontSize={13} speed={0.5} centerFade={0.5} />}
    </div>
  )
}
