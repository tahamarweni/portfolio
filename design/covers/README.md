# Blog covers

Every cover is a **technical sheet**: an engraved engineering drawing of the article's real mechanism (a different kind of view per sheet), in a palette unique to its series. The method and the catalogue of every sheet are in [PAINTER.md](PAINTER.md); the specification is [STYLE.md](STYLE.md). See all of them on [the contact sheet](contact-sheet.png).

| Series | Source | Covers |
|---|---|---|
| What The Sigma (7) | `what-the-sigma/sheet.html` | `content/posts/<slug>/featured.png` |
| Infra Kes7a (6) | `infra-kes7a/sheet.html` | `content/posts/<slug>/featured.png` |
| Field notes (standalone posts) | `notes/sheet.html` | `content/posts/<slug>/featured.png` |
| Docker Containers (12) | `docker-containers/sheet.html` | published: `content/posts/<slug>/featured.png`; planned: `docker-containers/out/NN-<slug>.png` |

## Regenerate

From the repository root, after `npm install`. Chrome is at `/usr/bin/google-chrome` (override with `CHROME`).

- One series: `node design/covers/technical/render.mjs <what-the-sigma|infra-kes7a|docker-containers>` (also writes `<series>/sheet.png`)
- All covers on one page: `node design/covers/sheet.mjs` → `contact-sheet.png`

When a planned container post is written, copy its `out/NN-<slug>.png` to `content/posts/<slug>/featured.png`, or simply re-render the series.

`house/`, `_template/` and `infra-kes7a/print.html` hold the earlier architectural language (STYLE.md §6).
