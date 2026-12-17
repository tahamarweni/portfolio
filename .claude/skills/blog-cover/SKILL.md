---
name: blog-cover
description: Make or replace the cover image of a blog post or series on this portfolio. Use whenever a new post or series is added, or someone asks for blog/series cover art, a featured image or a thumbnail. Every cover is a "technical sheet" (an engineering drawing of the article's real mechanism (section, elevation, plan, radial, instrument, schematic or isometric: a different view per sheet), with callouts and a title block) in a palette unique to its series.
---

# Blog cover art

1. Read `design/covers/STYLE.md` completely. It is the specification: method, sheet, primitives, the palette registry and the checklist.
2. Study the three reference sheets it lists, and their sources (`design/covers/<series>/sheet.html`).
3. Read each article and write its central mechanism in one sentence before drawing.
4. For a new series, pick a palette that differs from every registry row and add it to STYLE.md §3. Create `design/covers/<series-slug>/sheet.html` and draw with `design/covers/technical/kit.js`.
5. Render with `node design/covers/technical/render.mjs <series-slug>`, check the contact sheet, fix, and re-render.
6. Make sure the front matter has `cover: "./featured.png"`, then run `npm run build` and screenshot `/blog`, `/series/<slug>` and one article at 1440 and 390 in both themes.

Never use AI image generators, stock images or logos. Labels are real component names from the article; invent nothing.
