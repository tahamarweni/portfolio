import { visit } from 'unist-util-visit'
import type { Blockquote, Paragraph, Root, Text } from 'mdast'

/**
 * Obsidian / GitHub style callouts in plain markdown:
 *
 *   > [!tip]+ Optional title      (+ = collapsible, open; - = collapsible, closed)
 *   > body…
 *
 * Becomes <Callout type="tip" title="…" fold="open">…</Callout>.
 */
const RE = /^\[!([a-zA-Z-]+)\]([+-])?[ \t]*([^\n]*)\n?/

export function remarkCallouts() {
  return (tree: Root) => {
    visit(tree, 'blockquote', (node: Blockquote, index, parent) => {
      const first = node.children[0] as Paragraph | undefined
      if (!parent || index === undefined || first?.type !== 'paragraph') return
      const text = first.children[0] as Text | undefined
      if (text?.type !== 'text') return
      const m = RE.exec(text.value)
      if (!m) return
      const [, type, fold, title] = m
      text.value = text.value.slice(m[0].length)
      if (!text.value) first.children.shift()
      // drop a leading line break left behind by the title line
      if (first.children[0]?.type === 'break') first.children.shift()
      const children = first.children.length ? node.children : node.children.slice(1)

      const attrs: Array<{ type: 'mdxJsxAttribute'; name: string; value: string }> = [
        { type: 'mdxJsxAttribute', name: 'type', value: type.toLowerCase() },
      ]
      if (title.trim()) attrs.push({ type: 'mdxJsxAttribute', name: 'title', value: title.trim() })
      if (fold) attrs.push({ type: 'mdxJsxAttribute', name: 'fold', value: fold === '+' ? 'open' : 'closed' })

      parent.children[index] = {
        type: 'mdxJsxFlowElement',
        name: 'Callout',
        attributes: attrs,
        children,
      } as unknown as Blockquote
    })
  }
}
