# House style for blog covers: "architectural impressions"

This is **the method** for every blog cover on this site, from now on, whatever the topic: offense, defense, DevOps, networking, a single post or a series. It comes from the Infra Kes7a covers, which the owner chose for their *abstraction*:

> A light source behind an architectural silhouette, standing on one horizon, engraved in a few inks. The idea of the article is drawn as a building, a structure or an object, never as a computer.

**Same method, different identity.** The owner does **not** want every series to look like Infra Kes7a. Every series keeps the method (§1) and the print structure (§2), but gets **its own identity**:

- its own five-ink palette;
- its own light source;
- its own family of structures.

Two series must never be mistaken for each other at a glance. See the registry in §2.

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
- **Palette:** five inks per series, no more. The kit names them by **role**:

  | Role | Use |
  |---|---|
  | `paper` | the ground (always light: the darkest ink must read on it) |
  | `ink` | the darkest ink: silhouettes, rules, the active register leaf, dark planes |
  | `rust` | the deep middle: engraving on lit planes, crop marks, the shadow side |
  | `copper` | the light middle: lit planes, engraving on dark planes, the plate circle |
  | `sun` | the light source, plus at most one small accent (a slit, a dot, a lamp) |

  A series sets its identity at the top of its `print.html`, before loading the kit:
  ```html
  <script>window.COVER = { palette: { paper, ink, rust, copper, sun }, light: 'sun' | 'moon' }</script>
  ```
  No gradients, no shadows or blur, no transparency, no colours outside the five.

- **Identity registry.** These are taken. A new series picks a palette whose hue family, ground and light all differ from every row, then adds itself here.

  | Series | Identity | paper | ink | rust | copper | sun | light |
  |---|---|---|---|---|---|---|---|
  | Infra Kes7a | copper desert noon | `#f1e4ce` | `#282426` | `#a54829` | `#d4925e` | `#e06d36` | `sun` |
  | Docker Containers | **technical axonometric sheet**: a different language, see §2b (source `design/covers/docker-containers/technical.html`) | `#ebe9e3` | `#1b1e23` | `#4c5865` | `#a7b0b9` | `#f2b134` | none: title block |
  | What The Sigma | *(legacy steel-blue SVGs on navy, not house style; do not copy)* | | | | | | |

  Unused directions to choose from next, for example:
  - **olive and ochre** grove at harvest;
  - **plum and rose** stone at twilight;
  - **charcoal and vermilion** ink print;
  - **sandstone and indigo** dye.

  Avoid red-and-green pairings and the usual "cyber" neon. When the kit grows a new light form (for example an eclipse, a lantern or a star), add it to `light()` in `kit.js` and to this table.
- **The frame:** always `frame(part, total)`, never redrawn by hand. It draws:
  - the paper ground;
  - a thin copper plate circle (r=310, centred at 800,448);
  - four rust crop marks;
  - **the register** on the left: one leaf per part of the series, the current one in ink. A standalone post uses `frame(0, 1)`;
  - **the series mark** on the right: three rust chevrons;
  - **the horizon** at y=688, with eight engraved shadow lines receding below it.
- **The light:** exactly one `light(x, y, r)` per print, in the series' form (`sun`: a banded hot disc; `moon`: a hatched pale disc with a halo).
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

## 2b. A second visual language: the technical sheet

The owner wanted the container series **more technical**, not architectural, so it uses a second language with the same principles: abstraction, few inks, engraving, a clean safe area.

- **Paper:** drafting paper with a 40px grid, a double border, registration ticks, and a **title block** at the bottom right (series name, part title, `SHEET NN/MM`, a hazard-yellow cell).
- **The subject:** an **isometric diagram of the real mechanism**, for example the kernel as a slab, containers as cells on it, namespaces as dashed wireframe cages, the process as a yellow core, and syscall sockets as yellow outlines. Faces are engraved with fine lines in three tones.
- **Callouts:** thin leader lines with a dot and a knee, ending in short uppercase labels (`NAMESPACE pid · net · mnt`). Text is allowed here, but it is technical labelling, not titles.
- **Primitives** (in `technical.html`):
  - `P(x,y,z)` isometric projection, with origin `O` and scale `K`;
  - `box()` for three engraved faces;
  - `cage()` for a dashed boundary;
  - `callout()`;
  - `sheet(part, total, title)`.

Any future technical series (for example Kubernetes or networking internals) may use this language **with its own palette and accent**, and should add itself to the registry. Architectural or technical: pick per series, never mix inside one.

## 3. Consistency inside a series, contrast between series

- **Inside a series:** one identity, plus the same horizon, frame and register count across all parts.
- **Between series:** a different palette, light and structure family. If a new series' contact sheet could be mistaken for an existing one's, change it.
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
   - set `window.COVER` to the new identity, and add that identity to the §2 registry;
   - write one `function name() { light(...); ... }` per part;
   - set `window.PARTS = [{ slug: '<post-folder>', draw: name }, ...]` in reading order. For a standalone post, use one part, which gives one register leaf.
3. Run `node design/covers/house/render.mjs <series-slug>`:
   - Existing posts get `content/posts/<slug>/featured.png`. Their front matter must say `cover: "./featured.png"`, and the script warns if it doesn't.
   - Posts not written yet go to `design/covers/<series-slug>/out/`. When a post is created, copy its file to `content/posts/<slug>/featured.png`.
4. Look at `design/covers/<series-slug>/sheet.png`, then `npm run build` and check `/blog`, `/series/<slug>` and an article in both themes (T toggles; light is the default).

Infra Kes7a's own sources stay in `design/covers/infra-kes7a/` (Astra's original, which `kit.js` was extracted from).

## 5. Checklist before you finish

- [ ] One metaphor per cover, drawn as a structure. No computers, logos or text.
- [ ] Five inks only, from this series' own palette (registered in §2 and different from every other series).
- [ ] `frame(part, total)` with the right count; exactly one `light()`.
- [ ] Subject on the horizon, inside the safe area (y 107–793, x ≈ 300–1300).
- [ ] Every plane engraved, and adjacent planes at different angles.
- [ ] 1600×900 PNG under 400 KB; front matter `cover: "./featured.png"`.
- [ ] Looks right as a 16:9 card, in the 21:9 series card and in the 16:10 article hero, on cream and on ink.
- [ ] Faithful to the article: nothing invented.
