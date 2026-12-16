---
name: blog-cover
description: Make or replace the cover image of a blog post or series on this portfolio. Use whenever a new post or series is added, or someone asks for blog/series cover art, a featured image or a thumbnail. Every cover uses the house "architectural impressions" method (engraved architectural metaphor, one light source, one horizon) with a palette and light unique to its series.
---

# Blog cover art

1. Read `design/covers/STYLE.md` completely. It is the specification: method, palette, frame, safe area and checklist.
2. Look at the reference prints, `content/posts/red-team-*/featured.png` and `content/posts/domain-fronting-*/featured.png`, or `design/covers/contact-sheet.png`.
3. Read each article you are making a cover for, and write its idea in one sentence before drawing.
4. Copy `design/covers/_template/` to `design/covers/<series-slug>/`, choose a new identity (palette + light, distinct from the registry in STYLE.md §2) and set it in `window.COVER`. Draw with the primitives in `design/covers/house/kit.js` only.
5. Render with `node design/covers/house/render.mjs <series-slug>`, look at the sheet, fix, and re-render.
6. Make sure each post's front matter has `cover: "./featured.png"`, then run `npm run build` and screenshot `/blog`, `/series/<slug>` and one article at 1440 and 390 in both themes.

Never use AI image generators, stock images, logos or text inside the art.
