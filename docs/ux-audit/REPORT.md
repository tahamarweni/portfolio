# Portfolio redesign review

The first screen now names the role, states three years in security and explains the finding in plain language. It keeps the signed name, raven, warm paper theme and stance colours. The [audit](AUDIT.md) records the original issues and copy decisions.

## Changes against the audit

- **A and B · Recruitment.** A fixed role replaces the rotating, scrambled label. The authorized test supplies concrete evidence alongside the thesis. A second proof card would have pushed the actions down on mobile. The four shortcuts retain their order. Search now includes these sections and the topic index. Profile replaces whoami in navigation while the URL stays intact.
- **C and E · Visual hierarchy and motion.** The dither is quieter behind text. The browser pointer replaces the trailing ring. Removed the ticker, count animation and delayed section reveals. The blade still pins for one viewport of travel. Focus and reduced motion show the completed scene. Direct SVG paths avoid invalid intermediate arcs during toggles.
- **D and F · Reading.** The project deck distinguishes the authorized test from builds. A skip link bypasses the long first case. The timeline distinguishes studies from roles. More direct headings, empty states and 404 links replace simulated commands. Blog, series and article titles retain the author's voice. Code stays on a dark surface in either theme, with higher contrast comments. Long strings wrap and wide tables scroll locally.
- **G and H · Delivery.** Larger header controls and filter targets, a shorter mobile index header, initial archive results visible without animation, focus outlines, print rules, a raven touch icon and static Person metadata. No new application dependencies. Generated profile and writeup previews follow the new headings. Inspected the rendered home, profile, writeups and long ATT&CK article previews.

## Verification

Chromium at 1440×900 and 390×844. In the final hero the fourth action ended at 789px and 780px respectively. All four require one click and no initial scrolling. Desktop navigation checks measured these landings after the automatic jump.

|Action|Destination|Top of target|Highlight|
|---|---|---:|---|
|Experience|/whoami#experience|96px|is-target class|
|Major findings|/projects#op-1-p1|128px|is-target and paragraph glow|
|Skills|/whoami#toolkit|96px|is-target class|
|Projects|/projects|0px|Index|

Axe-core 4.11.4, desktop Chromium, WCAG 2 A/AA, 2.1 AA and 2.2 AA tags. Values count affected nodes, not scores. All baseline violations in these runs were colour contrast.

|Page|Dark before → after|Light before → after|
|---|---:|---:|
|Home|0 → 0|8 → 0|
|Profile|0 → 0|7 → 0|
|Projects|0 → 0|7 → 0|
|Arcadias Compromise|5 → 0|69 → 0|

The writeup at 390px went from 74px excess document width to zero. Checked the eleven route examples below in both themes, with and without focus. The expected 404 response belongs to the missing-page test. During testing a clean build temporarily removed Velite output and the hidden mobile canvas initially tried to draw at zero width. Rebuilt the data, guarded the canvas and recaptured affected views.

The T shortcut persisted light mode across reload. The existing pre-paint script remains in place. F left zero running document animations in the home check. At scroll positions 1050 and 1550 the sticky scene stayed at y=0 while the blade's computed right inset changed from 72.47% to 0%. The original skip link and body-only clipping remain.

## Decisions to confirm

- Keep the authorized finding above the fold and the three-year figure synchronized with the profile as experience changes.
- Keep Profile in the navigation and reserve whoami for the existing address.
- Retain the raven and blade as the signature interactions and leave the desktop dot fields off small screens.

## Content the owner should add

- A disclosure-approved remediation or retest outcome for the first case, if available.
- A short explanation of personal ownership and operational impact for each collaborative build.
- Review the empty Soulmate source flagged by Velite before publishing it.

## Not done, and why

- No field Core Web Vitals or representative production traffic were available. Dev compilation and software-rendered graphics make local timings unsuitable for claiming an LCP, CLS or INP improvement.
- Automated results cover selected pages, not every generated slug, intermediate width, assistive technology or animation frame. They cannot certify WCAG compliance. The print stylesheet needs paper review. No timed recruiter study was conducted.
- Kept existing cache configuration and static parameter generation. Next reports partial prerender fallbacks for parameterized patterns and generates concrete content pages at build time. No request-time data was added.
- No push or draft PR. The brief incorporates the repository's CLAUDE.md prohibition on pushing.

## Commits

- 03fd209 Audit recruiter paths and capture baseline across eleven route types
- b3c193e Hero: lead with experience and link directly to the production finding
- b507fd7 Editorial: clarify section titles, simplify mobile archives and focus the sword scene
- 406882f Accessibility: repair navigation controls, code contrast, print and profile metadata
- 6248a1d Reading: brighten Vesper comments and show results and counts immediately
- The final documentation commit contains this report and the after captures.

TypeScript, ESLint and the production build passed. Next generated 277 of 277 static pages.

## Visual comparisons

Each pair shows the same viewport. Motion can place ravens and dots differently.

### /

|View|Before|After|
|---|---|---|
|1440 dark|![Before home-1440-dark](before/home-1440-dark.jpg)|![After home-1440-dark](after/home-1440-dark.jpg)|
|1440 light|![Before home-1440-light](before/home-1440-light.jpg)|![After home-1440-light](after/home-1440-light.jpg)|
|1440 dark-focus|![Before home-1440-dark-focus](before/home-1440-dark-focus.jpg)|![After home-1440-dark-focus](after/home-1440-dark-focus.jpg)|
|1440 light-focus|![Before home-1440-light-focus](before/home-1440-light-focus.jpg)|![After home-1440-light-focus](after/home-1440-light-focus.jpg)|
|390 dark|![Before home-390-dark](before/home-390-dark.jpg)|![After home-390-dark](after/home-390-dark.jpg)|
|390 light|![Before home-390-light](before/home-390-light.jpg)|![After home-390-light](after/home-390-light.jpg)|
|390 dark-focus|![Before home-390-dark-focus](before/home-390-dark-focus.jpg)|![After home-390-dark-focus](after/home-390-dark-focus.jpg)|
|390 light-focus|![Before home-390-light-focus](before/home-390-light-focus.jpg)|![After home-390-light-focus](after/home-390-light-focus.jpg)|

### /whoami

|View|Before|After|
|---|---|---|
|1440 dark|![Before profile-1440-dark](before/profile-1440-dark.jpg)|![After profile-1440-dark](after/profile-1440-dark.jpg)|
|1440 light|![Before profile-1440-light](before/profile-1440-light.jpg)|![After profile-1440-light](after/profile-1440-light.jpg)|
|1440 dark-focus|![Before profile-1440-dark-focus](before/profile-1440-dark-focus.jpg)|![After profile-1440-dark-focus](after/profile-1440-dark-focus.jpg)|
|1440 light-focus|![Before profile-1440-light-focus](before/profile-1440-light-focus.jpg)|![After profile-1440-light-focus](after/profile-1440-light-focus.jpg)|
|390 dark|![Before profile-390-dark](before/profile-390-dark.jpg)|![After profile-390-dark](after/profile-390-dark.jpg)|
|390 light|![Before profile-390-light](before/profile-390-light.jpg)|![After profile-390-light](after/profile-390-light.jpg)|
|390 dark-focus|![Before profile-390-dark-focus](before/profile-390-dark-focus.jpg)|![After profile-390-dark-focus](after/profile-390-dark-focus.jpg)|
|390 light-focus|![Before profile-390-light-focus](before/profile-390-light-focus.jpg)|![After profile-390-light-focus](after/profile-390-light-focus.jpg)|

### /projects

|View|Before|After|
|---|---|---|
|1440 dark|![Before projects-1440-dark](before/projects-1440-dark.jpg)|![After projects-1440-dark](after/projects-1440-dark.jpg)|
|1440 light|![Before projects-1440-light](before/projects-1440-light.jpg)|![After projects-1440-light](after/projects-1440-light.jpg)|
|1440 dark-focus|![Before projects-1440-dark-focus](before/projects-1440-dark-focus.jpg)|![After projects-1440-dark-focus](after/projects-1440-dark-focus.jpg)|
|1440 light-focus|![Before projects-1440-light-focus](before/projects-1440-light-focus.jpg)|![After projects-1440-light-focus](after/projects-1440-light-focus.jpg)|
|390 dark|![Before projects-390-dark](before/projects-390-dark.jpg)|![After projects-390-dark](after/projects-390-dark.jpg)|
|390 light|![Before projects-390-light](before/projects-390-light.jpg)|![After projects-390-light](after/projects-390-light.jpg)|
|390 dark-focus|![Before projects-390-dark-focus](before/projects-390-dark-focus.jpg)|![After projects-390-dark-focus](after/projects-390-dark-focus.jpg)|
|390 light-focus|![Before projects-390-light-focus](before/projects-390-light-focus.jpg)|![After projects-390-light-focus](after/projects-390-light-focus.jpg)|

### /blog

|View|Before|After|
|---|---|---|
|1440 dark|![Before blog-1440-dark](before/blog-1440-dark.jpg)|![After blog-1440-dark](after/blog-1440-dark.jpg)|
|1440 light|![Before blog-1440-light](before/blog-1440-light.jpg)|![After blog-1440-light](after/blog-1440-light.jpg)|
|1440 dark-focus|![Before blog-1440-dark-focus](before/blog-1440-dark-focus.jpg)|![After blog-1440-dark-focus](after/blog-1440-dark-focus.jpg)|
|1440 light-focus|![Before blog-1440-light-focus](before/blog-1440-light-focus.jpg)|![After blog-1440-light-focus](after/blog-1440-light-focus.jpg)|
|390 dark|![Before blog-390-dark](before/blog-390-dark.jpg)|![After blog-390-dark](after/blog-390-dark.jpg)|
|390 light|![Before blog-390-light](before/blog-390-light.jpg)|![After blog-390-light](after/blog-390-light.jpg)|
|390 dark-focus|![Before blog-390-dark-focus](before/blog-390-dark-focus.jpg)|![After blog-390-dark-focus](after/blog-390-dark-focus.jpg)|
|390 light-focus|![Before blog-390-light-focus](before/blog-390-light-focus.jpg)|![After blog-390-light-focus](after/blog-390-light-focus.jpg)|

### /blog/attack-v18-renumbering-trap

|View|Before|After|
|---|---|---|
|1440 dark|![Before post-1440-dark](before/post-1440-dark.jpg)|![After post-1440-dark](after/post-1440-dark.jpg)|
|1440 light|![Before post-1440-light](before/post-1440-light.jpg)|![After post-1440-light](after/post-1440-light.jpg)|
|1440 dark-focus|![Before post-1440-dark-focus](before/post-1440-dark-focus.jpg)|![After post-1440-dark-focus](after/post-1440-dark-focus.jpg)|
|1440 light-focus|![Before post-1440-light-focus](before/post-1440-light-focus.jpg)|![After post-1440-light-focus](after/post-1440-light-focus.jpg)|
|390 dark|![Before post-390-dark](before/post-390-dark.jpg)|![After post-390-dark](after/post-390-dark.jpg)|
|390 light|![Before post-390-light](before/post-390-light.jpg)|![After post-390-light](after/post-390-light.jpg)|
|390 dark-focus|![Before post-390-dark-focus](before/post-390-dark-focus.jpg)|![After post-390-dark-focus](after/post-390-dark-focus.jpg)|
|390 light-focus|![Before post-390-light-focus](before/post-390-light-focus.jpg)|![After post-390-light-focus](after/post-390-light-focus.jpg)|

### /series/docker-containers

|View|Before|After|
|---|---|---|
|1440 dark|![Before series-1440-dark](before/series-1440-dark.jpg)|![After series-1440-dark](after/series-1440-dark.jpg)|
|1440 light|![Before series-1440-light](before/series-1440-light.jpg)|![After series-1440-light](after/series-1440-light.jpg)|
|1440 dark-focus|![Before series-1440-dark-focus](before/series-1440-dark-focus.jpg)|![After series-1440-dark-focus](after/series-1440-dark-focus.jpg)|
|1440 light-focus|![Before series-1440-light-focus](before/series-1440-light-focus.jpg)|![After series-1440-light-focus](after/series-1440-light-focus.jpg)|
|390 dark|![Before series-390-dark](before/series-390-dark.jpg)|![After series-390-dark](after/series-390-dark.jpg)|
|390 light|![Before series-390-light](before/series-390-light.jpg)|![After series-390-light](after/series-390-light.jpg)|
|390 dark-focus|![Before series-390-dark-focus](before/series-390-dark-focus.jpg)|![After series-390-dark-focus](after/series-390-dark-focus.jpg)|
|390 light-focus|![Before series-390-light-focus](before/series-390-light-focus.jpg)|![After series-390-light-focus](after/series-390-light-focus.jpg)|

### /writeups

|View|Before|After|
|---|---|---|
|1440 dark|![Before writeups-1440-dark](before/writeups-1440-dark.jpg)|![After writeups-1440-dark](after/writeups-1440-dark.jpg)|
|1440 light|![Before writeups-1440-light](before/writeups-1440-light.jpg)|![After writeups-1440-light](after/writeups-1440-light.jpg)|
|1440 dark-focus|![Before writeups-1440-dark-focus](before/writeups-1440-dark-focus.jpg)|![After writeups-1440-dark-focus](after/writeups-1440-dark-focus.jpg)|
|1440 light-focus|![Before writeups-1440-light-focus](before/writeups-1440-light-focus.jpg)|![After writeups-1440-light-focus](after/writeups-1440-light-focus.jpg)|
|390 dark|![Before writeups-390-dark](before/writeups-390-dark.jpg)|![After writeups-390-dark](after/writeups-390-dark.jpg)|
|390 light|![Before writeups-390-light](before/writeups-390-light.jpg)|![After writeups-390-light](after/writeups-390-light.jpg)|
|390 dark-focus|![Before writeups-390-dark-focus](before/writeups-390-dark-focus.jpg)|![After writeups-390-dark-focus](after/writeups-390-dark-focus.jpg)|
|390 light-focus|![Before writeups-390-light-focus](before/writeups-390-light-focus.jpg)|![After writeups-390-light-focus](after/writeups-390-light-focus.jpg)|

### /writeups/htb-arcadias-compromise

|View|Before|After|
|---|---|---|
|1440 dark|![Before writeup-1440-dark](before/writeup-1440-dark.jpg)|![After writeup-1440-dark](after/writeup-1440-dark.jpg)|
|1440 light|![Before writeup-1440-light](before/writeup-1440-light.jpg)|![After writeup-1440-light](after/writeup-1440-light.jpg)|
|1440 dark-focus|![Before writeup-1440-dark-focus](before/writeup-1440-dark-focus.jpg)|![After writeup-1440-dark-focus](after/writeup-1440-dark-focus.jpg)|
|1440 light-focus|![Before writeup-1440-light-focus](before/writeup-1440-light-focus.jpg)|![After writeup-1440-light-focus](after/writeup-1440-light-focus.jpg)|
|390 dark|![Before writeup-390-dark](before/writeup-390-dark.jpg)|![After writeup-390-dark](after/writeup-390-dark.jpg)|
|390 light|![Before writeup-390-light](before/writeup-390-light.jpg)|![After writeup-390-light](after/writeup-390-light.jpg)|
|390 dark-focus|![Before writeup-390-dark-focus](before/writeup-390-dark-focus.jpg)|![After writeup-390-dark-focus](after/writeup-390-dark-focus.jpg)|
|390 light-focus|![Before writeup-390-light-focus](before/writeup-390-light-focus.jpg)|![After writeup-390-light-focus](after/writeup-390-light-focus.jpg)|

### /tags

|View|Before|After|
|---|---|---|
|1440 dark|![Before tags-1440-dark](before/tags-1440-dark.jpg)|![After tags-1440-dark](after/tags-1440-dark.jpg)|
|1440 light|![Before tags-1440-light](before/tags-1440-light.jpg)|![After tags-1440-light](after/tags-1440-light.jpg)|
|1440 dark-focus|![Before tags-1440-dark-focus](before/tags-1440-dark-focus.jpg)|![After tags-1440-dark-focus](after/tags-1440-dark-focus.jpg)|
|1440 light-focus|![Before tags-1440-light-focus](before/tags-1440-light-focus.jpg)|![After tags-1440-light-focus](after/tags-1440-light-focus.jpg)|
|390 dark|![Before tags-390-dark](before/tags-390-dark.jpg)|![After tags-390-dark](after/tags-390-dark.jpg)|
|390 light|![Before tags-390-light](before/tags-390-light.jpg)|![After tags-390-light](after/tags-390-light.jpg)|
|390 dark-focus|![Before tags-390-dark-focus](before/tags-390-dark-focus.jpg)|![After tags-390-dark-focus](after/tags-390-dark-focus.jpg)|
|390 light-focus|![Before tags-390-light-focus](before/tags-390-light-focus.jpg)|![After tags-390-light-focus](after/tags-390-light-focus.jpg)|

### /tags/sigma

|View|Before|After|
|---|---|---|
|1440 dark|![Before tag-1440-dark](before/tag-1440-dark.jpg)|![After tag-1440-dark](after/tag-1440-dark.jpg)|
|1440 light|![Before tag-1440-light](before/tag-1440-light.jpg)|![After tag-1440-light](after/tag-1440-light.jpg)|
|1440 dark-focus|![Before tag-1440-dark-focus](before/tag-1440-dark-focus.jpg)|![After tag-1440-dark-focus](after/tag-1440-dark-focus.jpg)|
|1440 light-focus|![Before tag-1440-light-focus](before/tag-1440-light-focus.jpg)|![After tag-1440-light-focus](after/tag-1440-light-focus.jpg)|
|390 dark|![Before tag-390-dark](before/tag-390-dark.jpg)|![After tag-390-dark](after/tag-390-dark.jpg)|
|390 light|![Before tag-390-light](before/tag-390-light.jpg)|![After tag-390-light](after/tag-390-light.jpg)|
|390 dark-focus|![Before tag-390-dark-focus](before/tag-390-dark-focus.jpg)|![After tag-390-dark-focus](after/tag-390-dark-focus.jpg)|
|390 light-focus|![Before tag-390-light-focus](before/tag-390-light-focus.jpg)|![After tag-390-light-focus](after/tag-390-light-focus.jpg)|

### /missing-test

|View|Before|After|
|---|---|---|
|1440 dark|![Before missing-1440-dark](before/missing-1440-dark.jpg)|![After missing-1440-dark](after/missing-1440-dark.jpg)|
|1440 light|![Before missing-1440-light](before/missing-1440-light.jpg)|![After missing-1440-light](after/missing-1440-light.jpg)|
|1440 dark-focus|![Before missing-1440-dark-focus](before/missing-1440-dark-focus.jpg)|![After missing-1440-dark-focus](after/missing-1440-dark-focus.jpg)|
|1440 light-focus|![Before missing-1440-light-focus](before/missing-1440-light-focus.jpg)|![After missing-1440-light-focus](after/missing-1440-light-focus.jpg)|
|390 dark|![Before missing-390-dark](before/missing-390-dark.jpg)|![After missing-390-dark](after/missing-390-dark.jpg)|
|390 light|![Before missing-390-light](before/missing-390-light.jpg)|![After missing-390-light](after/missing-390-light.jpg)|
|390 dark-focus|![Before missing-390-dark-focus](before/missing-390-dark-focus.jpg)|![After missing-390-dark-focus](after/missing-390-dark-focus.jpg)|
|390 light-focus|![Before missing-390-light-focus](before/missing-390-light-focus.jpg)|![After missing-390-light-focus](after/missing-390-light-focus.jpg)|
