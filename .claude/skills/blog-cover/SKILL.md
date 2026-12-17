---
name: blog-cover
description: Paint the cover/banner of a blog post or series on this portfolio. Use whenever a post or series is added or changed, or someone asks for a blog cover, banner, featured image or thumbnail (e.g. "make the cover for <post>", "/blog-cover <post-folder>"). Every cover is a unique "technical sheet": an engraved engineering drawing of the article's real mechanism, each sheet a different kind of view (section, elevation, plan, radial, instrument, schematic, sequence, anatomy, isometric), in a palette unique to its series.
argument-hint: "<post-folder> [more post folders…]"
---

# Blog cover painter

Arguments: one or more post folders under `content/posts/`. If none are given, find posts whose `featured.png` is missing or whose `cover:` is not `./featured.png`, and confirm the list with the owner.

1. Read `design/covers/PAINTER.md` (the method, the catalogue of every sheet, and the owner's lessons) and `design/covers/STYLE.md` (the specification), completely.
2. Open `design/covers/contact-sheet.png` and the source `sheet.html` of the post's series, to match the craft and to avoid repeating a view.
3. For each post, follow PAINTER.md steps 1–10: read the post, write its mechanism in one sentence, pick the accent element, choose a view the series hasn't used, draw, render with `node design/covers/technical/render.mjs <folder>`, look and fix, and check on the site.
4. Add every new sheet to the PAINTER.md catalogue (and a new series to the STYLE.md §3 registry).
5. Report to the owner: the view chosen for each sheet and why, the accent, any wording that isn't from the article, and the path to the PNG.

Never use AI image generators, stock images or logos. Labels are real names from the article; invent nothing.
