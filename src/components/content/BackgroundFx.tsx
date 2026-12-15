'use client'
import dynamic from 'next/dynamic'

const GridScan = dynamic(() => import('@/components/reactbits/GridScan'), { ssr: false })
const DotLetters = dynamic(() => import('@/components/reactbits/LetterGlitch'), { ssr: false })

export function BackgroundFx({ kind }: { kind: 'scan' | 'grid' | 'glyphs' }) {
  const lines = '#26262a'
  return (
    <div className="absolute inset-0 -z-20 opacity-70">
      {kind === 'scan' && <GridScan linesColor={lines} scanColor="#d4925e" cells={22} glow={0.6} scanDuration={3.5} parallax={0.3} interactive={false} />}
      {kind === 'grid' && <GridScan linesColor={lines} scanColor="#7f9fce" cells={22} glow={0.6} scanDuration={4} parallax={0.3} interactive={false} />}
      {kind === 'glyphs' && <DotLetters glitchColors={['#1c2636', '#7f9fce', '#a9c3e8']} baseColor="#14171d" backgroundColor="#09090a" fontSize={13} speed={0.5} centerFade={0.5} />}
    </div>
  )
}
