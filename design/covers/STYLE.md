# House style for blog covers: "architectural impressions"

This is **the** look for every blog cover on this site, from now on, whatever the topic: offense, defense, DevOps, networking, a single post or a series. It is the language of the Infra Kes7a covers, which the owner chose as the house style:

> Copper on cream. A low sun behind an architectural silhouette, standing on one horizon. The idea of the article is drawn as a building, a structure or an object, never as a computer.

(`What The Sigma` keeps its steel-blue legacy covers. Do **not** copy that style for new work.)

**Reference set:** `content/posts/{red-team-infra-overview,red-team-scenario,red-team-domain-names,domain-fronting-cloudfront,domain-fronting-cloudflare,domain-fronting-gcp}/featured.png`.
Look at them before you draw anything; `design/covers/contact-sheet.png` shows them together.

## 1. The method: abstraction, not illustration

The owner loves the *abstraction*. Each cover finds **one physical metaphor** for the article's central idea and builds it from architecture: arches, viaducts, façades, vaults, walls, gates, towers, beams, scales, tree rings, stairs, windows, bridges, canals and sluices.

How the reference covers think:

| Article idea | Metaphor drawn |
|---|---|
| a resilient, multi-path C2 infrastructure | two overlapping viaducts: alternate spans carry the eye across a missing one |
| choosing the attack scenario before building | four folded perspective lanes meeting at one point on the horizon, with four doorframes to choose between |
| a domain name's age and reputation | the growth rings of a cut trunk, with a pointer from the first ring |
| CloudFront fronting: public face versus real destination | two standing plates with *offset* windows: what you see through the front is not what is behind |
| Cloudflare fronting: outer versus inner TLS | nested vaults whose engraving changes at the inner enclosure |
| GCP fronting: an intermediary | a balance beam with a pivot between two pans |

**Recipe**

1. Read the article.
2. Write its idea in one sentence.
3. Ask what *structure* behaves like that: something that separates, carries, hides, layers, measures, routes, contains or connects.
4. Draw that structure with 2–4 main planes, nothing more.

**Never draw:** computers, screens, servers, clouds-as-weather icons, code, padlocks, shields, hoodies, globes, network meshes, logos (no Docker whale, no Kubernetes wheel, no AWS, Cloudflare or Google marks), people, or text inside the art.

## 2. The print, exactly

- **Canvas:** 1600×900 units, drawn on a 3200×1800 canvas at 2×, exported to 1600×900 PNG (palette, 128 colours, under 400 KB).
- **Palette:** five inks only, defined in `design/covers/house/kit.js`:

  | Name | Hex | Role |
  |---|---|---|
  | `paper` | `#f1e4ce` | the warm cream ground |
  | `ink` | `#282426` | silhouettes, rules, the active register leaf, dark planes |
  | `rust` | `#a54829` | engraving on lit planes, crop marks, the shadow side |
  | `copper` | `#d4925e` | lit planes, engraving on dark planes, the plate circle |
  | `sun` | `#e06d36` | the low sun and at most one small hot accent (a slit, a dot) |

  No gradients, no shadows or blur, no transparency, no other colours.
- **The frame:** always `frame(part, total)`, never redrawn by hand. It draws:
  - the paper ground;
  - a thin copper plate circle (r=310, centred at 800,448);
  - four rust crop marks;
  - **the register** on the left: one leaf per part of the series, the current one in ink. A standalone post uses `frame(0, 1)`;
  - **the series mark** on the right: three rust chevrons;
  - **the horizon** at y=688, with eight engraved shadow lines receding below it.
- **The sun:** exactly one `light(x, y, r)` per print.
  - r is usually 110–220.
  - It sits *behind* the subject, often partly hidden by it, usually just off-centre.
- **The subject:**
  - stands on the horizon (its base at y=688 or 687);
  - is centred around x=800 and spans about x=300–1300;
  - its top is no higher than about y=160.
  - **Safe area:** everything important must sit between y=107 and y=793. Covers are cropped to 21:9 on series cards, 16:9 on blog cards and 16:10 on article pages.
- **Tone comes from engraving**, not flat fills. `cut(path, base, mark, angle, interval, weight)` fills a plane and engraves it with parallel lines:
  - Dark planes: `cut(p, ink, copper, angle, 9–10, 1.6–2)`.
  - Lit planes: `cut(p, copper, rust, angle, 8–9, 2.5–3)`.
  - Give each plane its own angle, and keep adjacent planes at different angles (for example 60 and −55, or 43 and −43). Use 90 for vertical walls and 0 for horizontal bands.
  - Use solid `ink` / `rust` fills for edges, side faces, cornices, beams and rails, and `paper` for punched highlights and thin inner contour lines (3px).
- **Depth:** the back plane is lit (copper engraved with rust), the front plane is dark (ink engraved with copper), with a solid side face for thickness.
- **Composition:**
  - Calm and symmetrical-leaning, with generous empty paper around the subject.
  - One focal detail: a small `sun`-coloured slit, a paper disc, or a pivot.

## 3. Consistency inside a series

- The same horizon, frame and register count across all parts.
- The same sun size range.
- Each part a different structure, but in the same family; for example, all parts of a series could be buildings of one imaginary city.
- Order follows `seriesOrder` in the posts' front matter.

## 4. Files and commands

```
design/covers/
  STYLE.md            ← this file
  house/kit.js        ← palette + primitives + frame (do not fork; extend only if every series benefits)
  house/render.mjs    ← renders any house-style folder
  _template/print.html← copy this to start a series
  <series-slug>/print.html
  <series-slug>/out/  ← covers for planned posts not written yet (NN-<slug>.png)
  <series-slug>/sheet.png
```

**New series, or a single post**

1. `cp -r design/covers/_template design/covers/<series-slug>`
2. In its `print.html`:
   - write one `function name() { light(...); ... }` per part;
   - set `window.PARTS = [{ slug: '<post-folder>', draw: name }, ...]` in reading order. For a standalone post, use one part, which gives one register leaf.
3. Run `node design/covers/house/render.mjs <series-slug>`:
   - Existing posts get `content/posts/<slug>/featured.png`. Their front matter must say `cover: "./featured.png"`, and the script warns if it doesn't.
   - Posts not written yet go to `design/covers/<series-slug>/out/`. When a post is created, copy its file to `content/posts/<slug>/featured.png`.
4. Look at `design/covers/<series-slug>/sheet.png`, then `npm run build` and check `/blog`, `/series/<slug>` and an article in both themes (T toggles; light is the default).

Infra Kes7a's own sources stay in `design/covers/infra-kes7a/` (Astra's original, which `kit.js` was extracted from).

## 5. Checklist before you finish

- [ ] One metaphor per cover, drawn as a structure. No computers, logos or text.
- [ ] Five inks only.
- [ ] `frame(part, total)` with the right count; exactly one `light()`.
- [ ] Subject on the horizon, inside the safe area (y 107–793, x ≈ 300–1300).
- [ ] Every plane engraved, and adjacent planes at different angles.
- [ ] 1600×900 PNG under 400 KB; front matter `cover: "./featured.png"`.
- [ ] Looks right as a 16:9 card, in the 21:9 series card and in the 16:10 article hero, on cream and on ink.
- [ ] Faithful to the article: nothing invented.
