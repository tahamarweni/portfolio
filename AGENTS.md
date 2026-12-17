<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Blog cover art

Every blog and series cover is a **technical sheet**: an engineering drawing of the article's real mechanism (section, elevation, plan, radial, instrument, schematic or isometric: a different view per sheet), with callouts and a title block, in a palette unique to its series. Before making or changing any cover, read `design/covers/PAINTER.md` (method + catalogue) and `design/covers/STYLE.md` (specification) and follow them exactly: draw with `design/covers/technical/kit.js` in `design/covers/<series>/sheet.html` and render with `node design/covers/technical/render.mjs <series>`.
