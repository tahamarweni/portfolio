# The cover painter

How a finished blog post gets its banner. The owner writes the post, then asks:

> "make the cover for `<post-folder>`" (or "/blog-cover `<post-folder>`")

Whoever paints (a future Claude, or a person) follows this page from top to bottom. The rules live in [STYLE.md](STYLE.md); this page holds the **working method, the catalogue of every sheet so far, and the lessons the owner taught us**. Read both completely before drawing.

## What the owner loves, in their words

- The technical sheet: "the approach, the vision and the technicality are perfect".
- **"I liked the drawing, that's all."** The drafting paper, fine line work, engraving, callouts and title block are the constant. **The shapes are not.** A set made only of isometric cubes was rejected: "be creative, put circles, views upfront… give every one a separate personality".
- Each series has **its own colours**, unlike every other series. A set that "looks sooo much like Infra Kes7a" was rejected.
- Thin, wireframe-like sheets read as UI mock-ups, not drawings. Every main element needs tone: hatching, fills, double outlines, dimension lines.

## The method, step by step

1. **Read the post completely** (`content/posts/<slug>/index.md`). Note its `series`, `seriesOrder` and `title`, and collect its real nouns: tools, files, flags, headers, components, states.
2. **Write the mechanism in one sentence.** It is what the post *explains*, not what it is about. Examples:
   - "the rule's own query is re-run over exactly the attack window";
   - "CloudFront hides a custom header inside the TLS envelope that only the redirector checks".
3. **Find the one thing that matters most.** It becomes the only accent element.
4. **Choose the drawing that tells that mechanism best**, then check the catalogue below so it differs from every other sheet in the series (and, ideally, from the series' recent sheets in any series). Ask: is the mechanism
   - a *flow* (schematic, railway, piping),
   - a *hierarchy or layering* (section, cutaway, exploded view),
   - a *centre with satellites* (radial, rings, radar),
   - a *quantity, limit or change over time* (gauges, strip chart, oscilloscope, timeline),
   - an *object with parts* (anatomy, elevation, plan),
   - an *exchange between actors* (sequence),
   - or *truly about 3D depth* (isometric)?
5. **Pick the thesis note** (a short uppercase line at the top left) and a **short title** for the title block.
6. **Draw** in the series' `sheet.html`:
   - **Series post:** add a function to `design/covers/<series>/sheet.html` and an entry in its `window.PARTS`. If the series' total grows, update `window.SHEET.total`.
   - **New series:** copy `design/covers/technical/template.html` to `design/covers/<series-slug>/sheet.html`. Choose a palette unlike every row of STYLE.md §3 and add it there.
   - **Standalone post** (no series): add it to `design/covers/notes/sheet.html` (FIELD NOTES, plum and rose) with `total: 1`.
   - Helpers are welcome inside a `sheet.html` (see the brackets, plates and tracks in `infra-kes7a/sheet.html`). Move one to `technical/kit.js` only when a second series needs it.
7. **Render**: `node design/covers/technical/render.mjs <folder>` → `content/posts/<slug>/featured.png`. Make sure the front matter says `cover: "./featured.png"`.
8. **Look at it, then fix it**, two or three passes. Open the PNG at about 800px wide and check:
   - Does it read as a rich engraved drawing?
   - Does it fill the sheet (roughly x 150–1450, y 130–700)?
   - Is the accent on one thing only?
   - Is there text on the accent in the accent colour? There must not be.
   - Is any label touching the frame or the title block?
   - Does any leader cross the subject?
   - Is any text under 10px?
9. **Check it on the site**: `node design/covers/sheet.mjs` (the contact sheet of everything), `npm run build`, then `/blog`, `/series/<slug>` and the article at 1440 and 390, in light (the default) and dark.
10. **Add the sheet to the catalogue below** (series, part, view, accent), so the next one stays different.

**Never:**
- logos or mascots;
- padlocks, ✓/✗ glyphs, screens or people;
- invented numbers, domains, ports or results: use the post's words, or a neutral phrase ("published with -p", "desired count");
- AI image generators or stock images.

## Catalogue: every sheet so far

All 25 are on one page at `contact-sheet.png`. Use this table to avoid repeats, and study the sources for technique.

| Series · part | Title | View | Accent |
|---|---|---|---|
| **Docker Containers** · graphite on drafting grey, hazard yellow · `docker-containers/sheet.html` | | | |
| 00 | The map | section / cutaway of the stack, hatched bands, A–A line | one container |
| 01 | Virtual machines | front elevation of a server rack | the hypervisor rail |
| 02 | Namespaces | **isometric**: one kernel slab, three caged containers (the one true 3D sheet) | the live processes |
| 03 | Cgroups | instrument panel, three dial gauges | the memory needle at memory.max |
| 04 | Image layers | exploded plates through an overlayfs lens | the writable layer |
| 05 | Dockerfile | architect's floor plan: build room → door → runtime room | the artifact crossing the door |
| 06 | Networking | electrical schematic: veth wires, docker0 bus, NAT gate | the inbound packet path |
| 07 | Runtimes | sequence diagram: dockerd → containerd → shim → runc | the process lifeline |
| 08 | Control plane | radial hub and spoke around the API server | the API server |
| 09 | Workloads | strip chart of replica count, plus a pod row | the replacement pod |
| 10 | Hardening | concentric rings with door gaps, like a maze | the rootless process |
| 11 | GitOps | reconcile loop around a hexagonal cluster | the apply arc |
| **Infra Kes7a** · umber on cream, sun orange · `infra-kes7a/sheet.html` | | | |
| 00 | The layers | cross-section through hatched ground, C2 in a walled vault | the callback path |
| 01 | The cover story | oscilloscope with waveform traces | the profile the implant blends into |
| 02 | The domain name | specimen plate: the name dissected, age ruler, reputation dial | the name |
| 03 | CloudFront | exploded packet: TLS envelope, Host, custom header, payload | the custom header |
| 04 | Cloudflare | pipe elevations and round sections: Flexible vs Full (strict) | the sheathed strict leg |
| 05 | GCP | railway track plan with a junction | the load balancer |
| **What The Sigma** · blueprint navy, IBM blue · `what-the-sigma/sheet.html` | | | |
| 00 | The pipeline | piping and process schematic: hopper, valve, tank, pump, gauge | the proof loop |
| 01 | API probe | radar sweep with endpoint blips | the one write |
| 02 | Two pipelines | railway switch: fields / payload | the raised barrier ("fails open") |
| 03 | ATT&CK v18 | two matrices with curved re-mapping lines | T1562.001 → T1685.001 |
| 04 | Idempotent deploy | front elevation of a drawer cabinet keyed by UUID | the updated drawer |
| 05 | Does it fire | strip chart: attack window, event spikes, re-run window | the re-run window |
| 06 | Coverage map | polar chart: phases as rings into the Navigator layer | the validated ring (kept honest: empty while nothing is validated) |
| **Git Quest** · sepia on ledger green, indelible violet · `git-quest/sheet.html` (posts are `.mdx`: render writes `out/`, copy each PNG to the post's `featured.png`) | | | |
| 00 | The quest | radial: HQ repo at the hub, forks and clones on the orbit, the loop arc | the push → /check → flag loop |
| 01 | A commit | anatomy: header plates (tree, parent, author, committer, message) into a SHA-1 funnel | the 7-character id |
| 02 | A branch is a label | slide rule: commits as graduations, branch names as cursors | the main cursor |
| 03 | Four places | architect's plan: working dir, staging, local repo, origin, upstream as rooms, commands as doors | the push door |
| 04 | Ghost in the history | geological section: commits as strata, the deleted file as a fossil, borehole | the fossil secret |
| 05 | Rewriting history | projection drawing: five originals projected through a rebase plane into one commit | the squashed commit |
| 06 | Shipping as a team | canal lock elevation: branch → PR boat → protected gate → main, tag as a benchmark | the protect-main gate |
| 07 | The Quest Master | circuit board: issue_comment edge connector, if: gate, bot.py chip, bare clone | the git clone --bare chip |
| **Operation Lighthouse** · bone on garnet-black, beam ice · `operation-lighthouse/sheet.html` (series name repainted in the title cell with tighter tracking) | | | |
| 00 | The workshop | section through the lighthouse: kernel bedrock, shell door, R1–R6 floors | the lamp and beam (the finale) |
| 01 | The kernel | radial protection rings: hardware core, kernel sectors, syscall wall with one door | cat's openat/read/write through the door |
| 02 | The shell | conveyor production line READ → SPLIT → EXPAND → FIND → FORK → EXEC → WAIT | the EXPAND station |
| 03 | Everything is a file | exploded anatomy: directory names → inode → data blocks, symlink inode | the inode |
| 04 | Pipes | process piping: log tank, six tool vessels with fd 0/1/2, stderr manifold to /dev/null, gauge | the stdout → stdin line |
| 05 | Permissions | DIP-switch banks: /usr/bin/passwd 4755, ops_key 0644/0600, /tmp 1777 | the SUID switch |
| 06 | Processes | strip chart: PID 1, the respawning parent, the miner, the beacon's signals | the parent's loop trace |
| 07 | The network | sequence diagram: handshake, 403 → X-Agent → 200, PIN comb into the vault | the 10,000-PIN comb |
| 08 | Five backdoors | floor plan of the breached box: legit vs intruder objects per room | the surgeon's path through the five |
| 09 | Behind the scenes | isometric: lab server slab, caged lab/box containers, separate scoreboard | the ForceCommand route |

| **Projects** · one sheet each, own folder `project-<slug>/sheet.html`, rendered to `out/01-<slug>.png` and copied to `public/img/projects/<slug>.png` (set `cover:` on the project in `src/lib/site.ts`) | | | |
| Client pentest | The boundary | section A–A through a containment wall, reservoir behind it (confidential: no client, sector, stack or method) | the seep path under the wall |
| MFA research | Origin-bound | pin-tumbler section, end sections, key-duplicating machine as the reverse proxy | the copied session key |
| Attack paths | Attack path map | transit / route map with legend, compass rose and scale bar | the one chained route |
| GOAD | AD forest · the climb | botanical tree of the forest, trust bridges between domains | the climb from a workstation to DCSync |
| Infra Kes7a | Site plan | fortification plan: outposts on a perimeter, protected keep | the callback into the keep |
| What The Sigma | Rule lifecycle | state machine with Git rail and rollback to last known-good | the deploy → validated transition |
| SOC lab | SOC on Azure | sankey: log sources narrowing into one case | the band that becomes a TheHive case |
| AI-SOAR | Agents propose | flowchart with a human-authorisation decision diamond | the decision diamond |
| AI red team | Tool-call sequence | film strip of tool-call frames | the frame carrying the injected instruction |
| Malware lab | Sample to detection | gantt: sample and analysis lanes, IoC row | the persistence band |

**Not used yet:** a Venn diagram, a cross-section of a cable or fibre, a circuit board, a periodic-table-like grid, a weighing scale or balance, a funnel, a clock face, a compass rose, a film strip, a ledger page.

## Lessons from the reviews

- A one-sheet folder (a project) uses `part: 1` and `total: 2` on its PARTS entry: the title block prints `total − 1`, so this reads "SHEET 01/01" and the file is `out/01-<slug>.png`.
- A long series name overflows the title block's first cell; repaint that cell with tighter tracking inside the sheet's own `sheet.html` (see `project-what-the-sigma`), never in `kit.js`.

- Scale up: drawings that fill less than about half the sheet look empty in the 21:9 series card.
- Keep labels off the frame and away from the right registration tick (x > 1460 collides).
- Honesty over drama: when the post says nothing is validated yet, the drawing shows that (Sigma 06).
- Use neutral wording instead of guessed specifics ("published with -p", not `-p 8080:80`).
- Titles and notes written from a plan (not the article) should be re-checked when the article is written.
