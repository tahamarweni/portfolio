/** Post 03: the round-6 matryoshka. Every outcome is a real run recorded by scripts/course-checks/gen-linux-fixtures.mjs. */
import data from './peel.data.json' with { type: 'json' }

export type Try = { cmd: string; out: string; code: number; made: string | null; madeFile: string | null; madeSize: number | null }
export type Layer = { file: string; fileOut: string; tries: Record<string, Try>; content?: string }
export const LAYERS = data.layers as Layer[]
export const TOOLS = ['xxd', 'bunzip2', 'tar', 'gunzip', 'base64'] as const
export type Tool = (typeof TOOLS)[number]
export const TOOL_LABEL: Record<Tool, string> = { xxd: 'xxd -r', bunzip2: 'bunzip2', tar: 'tar xvf', gunzip: 'gunzip', base64: 'base64 -d' }

export type Outcome = { next: number | null; note: string }
/** Where a try leads: the index of the layer it produced, or null (stuck), plus a one-line explanation. */
export function outcome(layer: number, tool: Tool): Outcome {
  const L = LAYERS[layer]
  const t = L.tries[tool]
  const next = t.made ? LAYERS.findIndex((x, i) => i > layer && x.file === t.made && x.fileOut === t.madeFile) : -1
  if (next > layer) {
    if (next > layer + 1) return { next, note: `GNU tar recognised the compression by itself and unpacked straight through: two layers in one.` }
    return { next, note: `One layer off. Ask file what you've got now.` }
  }
  const clobber = t.cmd.endsWith(`> ${L.file}`)
  if (clobber) return { next: null, note: `The shell opens ${L.file} for writing, and empties it, before xxd even starts. In a real terminal your evidence is now gone: this is why you work in a copy.` }
  if (t.madeFile && /empty/.test(t.madeFile)) return { next: null, note: `It ran, but produced an empty file: wrong tool for this kind of data.` }
  if (t.code === 0 && !t.made) return { next: null, note: `It exited with 0 but nothing came out: success doesn't mean it did what you wanted.` }
  return { next: null, note: `Refused. Read the error, then read file's answer again.` }
}
