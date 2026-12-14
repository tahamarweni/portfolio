import { visit } from 'unist-util-visit'
import type { Code, Root } from 'mdast'

/**
 * ```terminal title="root@kali" prompt="#"
 * $ nmap -sCV 10.10.11.42
 * 22/tcp open  ssh
 * ```
 * Lines starting with `$ ` or `# ` are typed out as commands, the rest is printed
 * as output — an asciinema-style replay that plays when scrolled into view.
 */
export function remarkTerminal() {
  return (tree: Root) => {
    visit(tree, 'code', (node: Code, index, parent) => {
      if (!parent || index === undefined || node.lang !== 'terminal') return
      const meta = node.meta ?? ''
      const attr = (k: string) => new RegExp(`${k}="([^"]*)"`).exec(meta)?.[1]
      const attrs = [{ type: 'mdxJsxAttribute', name: 'code', value: node.value }]
      for (const k of ['title', 'speed']) {
        const v = attr(k)
        if (v) attrs.push({ type: 'mdxJsxAttribute', name: k, value: v })
      }
      parent.children[index] = {
        type: 'mdxJsxFlowElement',
        name: 'Terminal',
        attributes: attrs,
        children: [],
      } as unknown as Code
    })
  }
}
