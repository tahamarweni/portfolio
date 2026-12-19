# Blog cover style: the technical sheet

Every blog cover on this site, from now on, whatever the topic, is a **technical sheet**: an engineering drawing of the article's *real mechanism* (a section, an elevation, a plan, a radial diagram, an instrument, a schematic, or an isometric view, whichever suits it) on a drafting sheet with callouts and a title block. The owner chose this for its "approach, vision and technicality".

**One language, one identity per series.** All series share the sheet and the drawing primitives. Each series has **its own palette**, taken from its subject and its earlier colours, so two series are never mistaken for each other. See the registry in §3.

**Painting a new cover?** Start with [PAINTER.md](PAINTER.md): the step-by-step method, the catalogue of every sheet (so views never repeat), and the owner's lessons.

**Reference sheets** (look at them first):

| Series | Reference | Source |
|---|---|---|
| Docker Containers | `content/posts/containers/featured.png` (part 02 · namespaces) | `design/covers/docker-containers/sheet.html` |
| Infra Kes7a | `content/posts/red-team-infra-overview/featured.png` (part 00 · the layers) | `design/covers/infra-kes7a/sheet.html` |
| What The Sigma | `content/posts/what-the-sigma-detection-as-code/featured.png` (part 00 · the pipeline) | `design/covers/what-the-sigma/sheet.html` |

## 1. The method: draw the mechanism

1. Read the article.
2. Write its central mechanism in one sentence, for example:
   - "one kernel, many isolated views";
   - "a callback passes through a CDN front and a redirector that filters it before it reaches the C2";
   - "a rule is converted, deployed, attacked, and re-checked".
3. Draw **that mechanism** as an engineering drawing of its real parts, and **choose the kind of drawing that suits it best**. The owner loves *the drawing* (drafting paper, fine line work, engraving, callouts, the title block), **not boxes**: never default to isometric cubes. Each sheet has its own personality. Draw from this vocabulary, and don't repeat a view within a series:
   - **Section / cutaway**: slice the system and show its layers as hatched bands, with dimension lines (a stack, a wall, a pipe).
   - **Front elevation**: the thing seen straight on (a cabinet, a rack, a panel, a pipe run).
   - **Plan view**: seen from above, like an architect's floor plan or site map (rooms, doors, zones).
   - **Radial**: hub and spoke, concentric rings, orbits, a target, a radar sweep.
   - **Instruments**: dials, gauges, meters, strip charts, oscilloscope traces, timelines.
   - **Schematic**: electrical or piping diagram symbols: buses, wires, valves, junctions, switches, tanks.
   - **Sequence**: lifelines with messages; a railway or track diagram.
   - **Anatomy**: one object exploded and labelled like a specimen (a packet, a header, a name, a file).
   - **Isometric / axonometric**: boxes, cylinders and cages, used only when 3D depth is truly the point (the Docker Containers namespaces sheet).
   - **The one thing that matters most** (the live process, the callback, the proof) is in the series' accent colour, and nothing else is.
4. Label it with **callouts**: a dot, a thin leader with a knee, and a short uppercase name plus a lowercase detail (`REDIRECTOR  valid → c2`). Use only real component names from the article, and invent nothing.
5. Add one short **note** at the top left that states the thesis (`ONE KERNEL · MANY VIEWS`, `TRANSLATION IS SOLVED · TRUST IS NOT`).

**Never:** logos or mascots (no whale, no helm wheel, no cloud-vendor marks), screens, hoodies, padlocks, globes, people, decorative text, or anything not in the article.

## 2. The sheet, exactly

Everything below is drawn by `design/covers/technical/kit.js`. Never redraw it by hand.

- **Canvas:** 1600×900 units on a 3200×1800 canvas. The output is a 1600×900 palette PNG under 400 KB.
- **The sheet**, `sheet(part, total, title, note)`, draws:
  - the paper with a 40px grid;
  - a double border at 96/104px with registration ticks;
  - the **title block** at the bottom right: series name, part title, `SHEET NN/MM`, and an accent cell;
  - the note, if given.
- **The projection:** `P(x, y, z)` is isometric (x runs right-down, y runs left-down, z up). Set `O` (the origin on the canvas) and `K` (the scale, usually 0.75–0.9) at the start of each draw function.
- **Primitives**, two families that can be mixed:
  - *flat drafting views, in screen units:* `rect`, `circle`, `ring`, `sector`, `arc` (optional arrowhead), `arrow`, `dim` (dimension line), `centerline`, `sectionMark`, `wave` (signal trace), `tag` (a boxed field name), plus `hatch` for section fills;
  - *isometric:* `cyl` and the following:

  | Primitive | Draws |
  |---|---|
  | `box(x,y,z,w,d,h,style)` | three engraved faces |
  | `slab()` | a dark foundation |
  | `live()` | an accent box |
  | `cage()` | a dashed boundary |
  | `footprint()` | an outline on a plane |
  | `route(points, colour)` | a dashed flow with an arrowhead |
  | `path()` / `seg()` | lines |
  | `callout(from, to, label, side)` | a labelled leader |
  | `text()` | a label |
  | `hatch()` | engraving |

  Series can add small helpers in their own `sheet.html` (for example `sheets()` and `matrix()` in What The Sigma). Move a helper into the kit only when a second series needs it.
- **Tones:** every face is engraved, using the palette roles below.
  - Default box style: `{ top: pale, left: fog + steel hatch, right: steel + ink hatch }`.
  - Use slabs for the foundation the system runs on.
- **Safe area:**
  - the diagram and callouts sit inside about x 130–1470 and y 120–700;
  - the title block stays bottom right;
  - covers are cropped to 21:9 (y 107–793) on series cards, 16:9 on blog cards, and 16:10 (x 80–1520) at the top of articles.
- **Composition:**
  - Leave generous empty grid around the drawing.
  - Callout labels in clear columns, with leaders that never cross the subject when avoidable.
  - **Every sheet in a series uses a different kind of view** (see §1), so each cover has its own personality while the paper, palette and labelling stay the same.

## 3. Identity registry: one palette per series

A series sets its identity at the top of its `sheet.html`, before loading the kit:

```html
<script>window.SHEET = { series: 'SERIES NAME', total: N, palette: { …roles… } }</script>
<script src="../technical/kit.js"></script>
```

**Palette roles**

| Role | Use |
|---|---|
| `paper` | the sheet |
| `grid` | the drafting grid |
| `line` | outlines, leaders, labels |
| `sub` | secondary labels |
| `ink` | the darkest fill |
| `steel` | dark faces and engraving |
| `fog` | mid faces |
| `pale` | light faces and tops |
| `hazard` | the accent, used only on the key element |
| `hazard2` | the accent's left face |
| `hazard3` | the accent's right face |

**Registry**

| Series | Identity | paper | line | faces (steel · fog · pale) | accent |
|---|---|---|---|---|---|
| Docker Containers | graphite and steel on drafting grey, hazard yellow | `#ebe9e3` | `#1b1e23` | `#4c5865` · `#a7b0b9` · `#d3d8dd` | `#f2b134` |
| Infra Kes7a | umber on cream, rust and copper faces, sun orange | `#f1e4ce` | `#282426` | `#a54829` · `#d4925e` · `#f8efe0` | `#e06d36` |
| What The Sigma | blueprint: pale lines on deep navy, IBM blue | `#0c1b33` | `#d7e3fa` | `#152846` · `#21396a` · `#2f4f86` | `#78a9ff` |
| Field notes (standalone posts, `notes/sheet.html`) | plum and rose on cool grey | `#ecebee` | `#2a2330` | `#5e4566` · `#a993ad` · `#ddd5df` | `#d9667f` |
| Project · client pentest | charcoal and vermilion on white | `#f7f5f1` | `#1c1c1e` | `#3d3b38` · `#9b968e` · `#e4e0d8` | `#e0442b` |
| Project · MFA research | oxblood on linen, turquoise | `#f2ebe3` | `#3a1418` | `#7a3b43` · `#c49a9c` · `#efdcd9` | `#17a2a6` |
| Project · attack paths | indigo on sandstone, cerulean | `#ece0c8` | `#1e2448` | `#343d72` · `#8b93bf` · `#e8e4dc` | `#2f9fd4` |
| Project · GOAD | navy-black on slate, emerald | `#dfe4ea` | `#141d2b` | `#4a5872` · `#9aa6b8` · `#eef1f5` | `#1d9a6c` |
| Project · SOC lab | deep teal on bone, brass | `#f3eee4` | `#10323a` | `#24545e` · `#86aab0` · `#dfeae9` | `#c79a2b` |
| Project · AI-SOAR | olive and ochre on parchment, lapis | `#efe5cc` | `#2e321d` | `#5f6634` · `#b2a86c` · `#f2ead4` | `#2c5db5` |
| Project · AI red team | warm white on charcoal, verdigris | `#1b1a1f` | `#ece6da` | `#2e2c35` · `#4a4754` · `#6b6776` | `#4fb3a5` |
| Project · malware lab | sage on green-black, signal orange | `#0f1a17` | `#d6e6dc` | `#1c2e27` · `#2f4a3f` · `#4d6b5d` | `#ff7a2f` |
| Git Quest | ledger: sepia ink on ledger green, indelible (copying-pencil) violet | `#e2eadb` | `#2a2018` | `#6e5340` · `#b9a487` · `#f3f0e3` | `#7446c9` |
| Operation Lighthouse | night watch: bone on garnet-black, madder faces, beam ice | `#24131a` | `#f2e6da` | `#3f2229` · `#663942` · `#8e5c62` | `#8fdcea` |

**A new series** picks a palette that is clearly different from every row (different paper, line and accent family), suited to its subject, and adds itself to this table. Avoid red-and-green pairs and neon "cyber" colours. Unused directions, for example:

- olive and ochre on parchment;
- charcoal and vermilion on white;
- indigo and sandstone.

A standalone post (no series) goes in `design/covers/notes/sheet.html` (FIELD NOTES) with `total: 1` on its PARTS entry. A new series starts from `design/covers/technical/template.html`.

## 4. Files and commands

```
design/covers/
  STYLE.md                 ← this file
  technical/kit.js         ← sheet + projection + primitives (shared)
  technical/render.mjs     ← renders any technical folder
  <series-slug>/sheet.html ← SHEET identity + one draw function per part + window.PARTS
  <series-slug>/out/       ← covers for planned posts not written yet (NN-<slug>.png)
  <series-slug>/sheet.png  ← contact sheet
  house/, _template/       ← the earlier architectural language (see §6)
```

**New series or post**

1. Create `design/covers/<series-slug>/sheet.html`, copying the head of an existing one (the font face, canvas, `window.SHEET`, and the kit script).
2. Write one `function name() { O = […]; K = …; … }` per part.
3. Set `window.PARTS = [{ slug: '<post-folder>', part: <seriesOrder>, title: 'SHORT TITLE', note: 'THESIS · LINE', draw: name }, …]`.
4. Run `node design/covers/technical/render.mjs <series-slug>`:
   - existing posts get `content/posts/<slug>/featured.png`, and their front matter must say `cover: "./featured.png"` (the script warns if not);
   - planned posts go to `design/covers/<series-slug>/out/`.
5. Check `sheet.png`, then `npm run build` and look at `/blog`, `/series/<slug>` and an article at 1440 and 390, in both themes (T toggles; light is the default).

## 5. Checklist

- [ ] The article's real mechanism, in the kind of drawing that suits it (not cubes by default), different from its siblings; labels are real component names from the article.
- [ ] The accent is used on exactly one key element (or path).
- [ ] The series' own palette from §3, with no colours outside it.
- [ ] `sheet()` with the right part, total, title and note.
- [ ] Inside the safe area; callouts in columns; leaders don't cross the subject.
- [ ] 1600×900 PNG under 400 KB; front matter `cover: "./featured.png"`.
- [ ] Looks right as a 16:9 card, a 21:9 series card and a 16:10 hero, on cream and on ink.

## 6. The earlier architectural language (secondary)

Before the technical sheet, covers were "architectural impressions": a low sun behind an engraved building on one horizon (Astra's Infra Kes7a v1, `design/covers/infra-kes7a/print.html`, and the reusable `design/covers/house/kit.js` + `_template/`). It is kept for reference and may only be used for a series where an architectural metaphor clearly serves better, with its own palette (`window.COVER`) and never copying Infra Kes7a's copper-and-sun.
