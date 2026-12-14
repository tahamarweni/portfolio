@AGENTS.md

# Project: taha-marouani.site (Next.js portfolio)

Successor to the Hugo/Blowfish site in `../mywebsite` (still live until DNS moves).

- Content: `content/` → Velite → `.velite/` (generated, gitignored). Query via `src/lib/content.ts`, never import `.velite` JSON directly in pages.
- All routes are static (`generateStaticParams`). Keep them that way: no request-time data.
- `src/components/reactbits/` is vendored third-party code: lint-ignored; edit only to fix bugs.
- Brand: ink/slate background, greige text `#f7f2ee`, mint `#55a185` = defense, signal red `#ff4040` = offense.
  Libre Baskerville **italic** for display titles only (`.display`), Geist for text, Geist Mono for labels/code.
  Accent comes from `data-stance` on a parent; use `var(--accent)` rather than hard-coding mint or red.
- `content/data/htb-stats.json` must only hold public fields (see the workflow's `jq` filter).
- Verify visual changes with screenshots (desktop 1440 and mobile 390), not just a passing build.
- Never `git push`. Commit only when asked.
