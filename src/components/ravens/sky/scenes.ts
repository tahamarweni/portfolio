// Coordinates here are viewport pixels. Sky unprojects each waypoint before steering.
export const ledgeScenes = ['allopreen', 'conversation', 'peck', 'tug', 'drum', 'cache', 'retrieve', 'snatch', 'wipe', 'walk', 'sun', 'nap', 'shake', 'stretch', 'scratch'] as const
export const airScenes = ['intruder', 'eviction', 'courtship', 'thermal', 'away', 'scatter', 'inspect', 'mob'] as const
export type LedgeScene = typeof ledgeScenes[number]
export type AirScene = typeof airScenes[number]
export type SceneName = LedgeScene | AirScene
export const isLedge = (name: SceneName): name is LedgeScene => (ledgeScenes as readonly string[]).includes(name)
export const social = (name: SceneName) => name === 'allopreen' || name === 'conversation'
export const territorial = (name: SceneName) => name === 'intruder' || name === 'eviction'

export function ledgePose(name: LedgeScene, t: number, id: number) {
  const envelope = Math.min(1, t * 2, Math.max(0, 6 - t) * 2)
  const beat = (hz: number) => (0.5 - 0.5 * Math.cos(t * hz * 2 * Math.PI)) * envelope
  let pitch = 0.62, fold = 1, head = 0, gape = 0, hackle = 0.15, lids = 0
  let droop = 0, stretch = 0, foot = 0, walk = 0, bank = 0
  switch (name) {
    case 'allopreen':
      pitch -= id ? 0.72 * envelope : 0.52 * beat(0.85)
      head = id ? 0.25 * envelope : 0.18 * beat(1.7)
      lids = id ? 0.65 * envelope : 0
      gape = id ? 0 : 0.22 * beat(1.7)
      break
    case 'conversation': {
      const turn = Math.max(0, Math.sin(t * 2.8 + id * Math.PI)) * envelope
      pitch -= turn * 0.45
      gape = turn * 0.45
      hackle += turn * 0.2
      break
    }
    case 'sun': droop = envelope; fold -= 0.54 * envelope; lids = 0.45 * envelope; break
    case 'nap': lids = 0.88 * envelope; head = 1.7 * envelope; pitch += 0.14 * envelope; break
    case 'stretch': stretch = envelope; foot = -envelope; break
    case 'scratch': foot = (0.6 * envelope + 0.4 * beat(3)); head = 0.8 * envelope; break
    case 'shake': bank = 0.24 * Math.sin(t * 29) * envelope; hackle += beat(4) * 0.8; break
    case 'walk': walk = envelope; bank = 0.12 * Math.sin(t * 8) * envelope; foot = Math.sin(t * 8) * 0.5 * envelope; break
    case 'tug': {
      const pull = beat(0.65)
      pitch -= 1.35 * Math.min(envelope, pull * 1.7)
      head = 0.4 * pull; gape = 0.28 * (envelope - pull)
      bank = 0.12 * pull
      break
    }
    case 'wipe': pitch -= envelope * 1.32; head = Math.sin(t * 5) * 0.64 * envelope; break
    default: pitch -= 1.36 * beat(name === 'drum' ? 2 : 0.8); break
  }
  return { pitch, fold, head, gape, hackle, lids, droop, stretch, foot, walk, bank }
}

export const territoryPhases = ['probe', 'alert', 'pursuit', 'pincer', 'stoop', 'grapple', 'tumble', 'expel', 'victory', 'reunion'] as const
export type TerritoryPhase = typeof territoryPhases[number]
export function territoryMark(phase: TerritoryPhase, id: number, t: number, w: number, h: number, jx: number, jy: number) {
  const side = id === 0 ? -1 : 1
  const wing = Math.min(w * 0.22, 185)
  if (id === 2) {
    if (phase === 'expel' || phase === 'victory' || phase === 'reunion') return [w + 180, h * 0.22, 80]
    const swing = phase === 'grapple' || phase === 'tumble' ? 10 : wing * 0.44
    return [w * 0.54 + Math.sin(t * 0.7) * swing, h * 0.4 + Math.sin(t * 1.1) * swing * 0.38, 60]
  }
  switch (phase) {
    case 'probe': case 'alert': return [w * 0.45 + side * wing, h * 0.31, 110]
    case 'pursuit': return [jx - wing * 0.6, jy + side * 38, 85]
    case 'pincer': return [jx + side * wing * 0.65, jy + 20, 65]
    case 'stoop': return [jx + side * 26, jy - (id ? 24 : 132), 60]
    case 'grapple': case 'tumble': return [jx + side * (id ? 44 : 5), jy - (id ? 28 : 8), 60]
    case 'expel': return [Math.min(w * 0.92, jx - 45) + side * 22, jy + side * 28, 100]
    case 'victory': return [w * 0.73 + side * 40, h * 0.29, 80]
    case 'reunion': return [w * 0.48 + side * 32 + Math.sin(t * 0.45) * wing, h * 0.35, 120]
  }
}
