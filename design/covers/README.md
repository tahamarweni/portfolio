# Series covers

[Review all thirteen prints](contact-sheet.png) · [Browser screenshots](review/) · [Local blog](http://localhost:3001/blog)

The worktree is `~/Documents/portfolio-covers` on `series-covers`. The final files replace the original `content/posts/<slug>/featured.svg` and `content/posts/<slug>/featured.png` assets. The left-hand register marks each part in reading order, starting at the top for part zero.

## What The Sigma

Each steel-blue drawing presents a detection as an object on a measuring bench. The repeated scales and engraved edges invite the reader to compare what was expected with what was observed.

| Part | Post | Metaphor |
|---|---|---|
| 00 | what-the-sigma-detection-as-code | A lens examines the translated letter for proof. |
| 01 | qradar-api-phase-zero | A gauge follows the profile of the live API. |
| 02 | sigma-to-aql-two-pipelines | A forked plate has one open end where a constraint can disappear. |
| 03 | attack-v18-renumbering-trap | Two shifted combs leave a false gap at the edge. |
| 04 | deploying-detections-idempotence | Several nameplates rotate around one permanent identity pin. |
| 05 | validating-detections-fire | A pulse and a silent trace share one observation window, illustrating a possible miss. |
| 06 | honest-coverage-map-console | Three registered planes align conversion, deployment and validation while preserving empty cells. |

## Infra Kes7a

These copper prints use a low sun and architectural silhouettes to explore what a façade can conceal. Each plate changes the viewpoint or structure while keeping the same horizon and engraved shadows.

| Part | Post | Metaphor |
|---|---|---|
| 00 | red-team-infra-overview | Overlapping viaducts suggest alternate spans and resilience. |
| 01 | red-team-scenario | Four studies in perspective offer a choice before construction starts. |
| 02 | red-team-domain-names | The rings of a cut trunk reveal a name’s accumulated history. |
| 03 | domain-fronting-cloudfront | Two offset windows separate the public face from the inner view. |
| 04 | domain-fronting-cloudflare | Nested vaults distinguish the outer and inner enclosures. |
| 05 | domain-fronting-gcp | A balance beam introduces an intermediary between two sides. |

## Regenerate

Run from the worktree root after `npm install`. The SVG generator uses Node alone. Rendering uses Sharp from the project, an existing local or npm-cached Playwright installation and Chrome at `/usr/bin/google-chrome` (override with `CHROME`). The sheet embeds the local Geist font. No external images or fonts are fetched.

- Sigma — `node design/covers/what-the-sigma/draw.mjs`
- Infra — `node design/covers/infra-kes7a/render.mjs`
- Contact sheet — `node design/covers/sheet.mjs`

Edit the SVG geometry in `what-the-sigma/draw.mjs` and the canvas drawings in `infra-kes7a/print.html`. The renderer downsamples the 3200×1800 canvas to 1600×900. Keep the subject between y=107 and y=793 for wide crops. Each series reads the part order from the Markdown front matter.

Run `npm run build`, then `npx next dev -p 3001`. In another terminal run `node design/covers/review.mjs` to refresh the screenshots. The script uses reduced motion on the blog and regular motion for the homepage, hides the development overlay and presses T to switch themes. The blog captures show both groups of thumbnails. The homepage captures show the actual 21:9 series cards, while the series and article pages use 16:10 frames.
