# The first twenty seconds

Five priorities, in order

1. Show a stable DevSecOps role and three years of hands-on experience at first paint.
2. Put the authorized test and its 19 production databases beside the role.
3. Link directly to the exact finding and keep the four existing shortcuts.
4. Make Profile, experience and skills discoverable in navigation and search.
5. Fix faint light-theme controls, small targets and delayed content before adding any more motion.

## A · Recruiter path

**High** · [First impression](before/home-1440-dark.jpg) and [phone](before/home-390-light.jpg). At 3 seconds the name dominates and a scrambled job title can still be resolving. At 10 seconds the sentence repeats the role and the strongest number sits in secondary type. At 20 seconds a reader can find the work but must visit another page for seniority. These are walkthrough judgments, not a timed study. Replace the rotation with a fixed role, concise thesis and attributed result. Keep the two-typeface signature.

**High** · src/components/home/HeroJumps.tsx:8–11 and src/app/projects/page.tsx:46. All four links cost one click and zero initial scroll. Measured row bottoms in CSS pixels were 491/568/645/722 on desktop and 501/578/655/732 on mobile. Experience and skills target their sections. Projects opens the index. Findings opens the card, leaving the reader to scan past its header and summary. Use #op-1-p1. Keep experience first for screening, findings second for proof, skills third for matching and projects last for browsing.

## B · Navigation

**Medium** · src/lib/site.ts:20 and src/components/layout/CommandPalette.tsx:31. The shell command conceals the biography. Search indexes publications but misses experience, findings and skills. Rename the shared label and add section results. Retain existing URLs, footer links and the return to top. The palette’s empty state blames the reader.

## C · Visual system

**High** · [Light profile](before/profile-1440-light.jpg). Axe reports 3.61:1 on inactive navigation. Replace translucent text with solid tokens, including the small page map labels. Preserve the warm paper and ink, high contrast italic headings and stance highlights. Reserve mono for metadata. Reduce the dither behind text. The raven and sword carry more identity than a second pointer.

## D · Voice

**Medium** · src/app/page.tsx:28–70, src/app/whoami/page.tsx:102–242, src/app/not-found.tsx:10. Several labels require interpreting an operational metaphor before choosing a destination.

|Current|Proposal|Reason|
|---|---|---|
|whoami|Profile|Recognizable destination|
|I break it to defend it.|One blade, two points.|Let the sword introduce the two practices|
|Dhu al-Fiqar: one blade, two points|Keep the name and image|Personal context worth explaining once|
|Pick an edge.|Offense and defense.|Neither practice excludes the other|
|Latest compromises.|Recent investigations.|Includes forensic work|
|Long-form operations.|Engineering series.|Signals connected reading|
|Where I've operated. / full dossier|Experience. / full profile|Make the destination predictable|
|The path so far.|Education and experience.|Matches both timeline groups|
|What I use, and where.|Skills in practice.|Matches shortcut|
|Ranked, not resting.|Findings and credentials.|Include professional evidence|
|What I'm made of. / Write to me.|Outside work. / Get in touch.|Make personal and social links distinct|
|Projects.|Keep|Short and literal, explain the test in the deck|
|Field notes.|Keep|An apt byline for practitioner writing|
|Compromise log.|Lab writeups.|Distinguish practice from client work|
|Techniques.|Topics and tools.|Tags include software too|
|Host unreachable. / cd ~|Page not found. / Back home|The site is reachable|
|0 hosts up. / try harder.|No matches. Try a broader search.|Give an action|

## E · Interaction

**High** · src/components/layout/Nav.tsx:162,191. Chromium reports malformed SVG path data during toggles. Switch paths directly. src/components/home/Reveal.tsx:6 hides content until intersection, including print and deep-linked content. Render it immediately. Keep sticky geometry and TargetFlash. Make the sword readable in focus mode and remove the duplicate cursor and text scrambling.

## F · Page review

|Severity|Evidence|Reader impact and action|
|---|---|---|
|High|[Home](before/home-1440-light.jpg), [profile](before/profile-390-dark.jpg)|Make years visible earlier and align the timeline and skills labels with the shortcuts.|
|Medium|[Projects](before/projects-1440-dark.jpg), src/app/projects/page.tsx:18–46|The introduction describes builds alone. Name the authorized test, preserve anonymity and offer a short route to the other builds.|
|Medium|[Blog](before/blog-390-light.jpg), [series](before/series-1440-dark.jpg), [post](before/post-390-dark.jpg)|Keep authored titles, series order and links. Replace command syntax in search and remove decorative Markdown prefixes from reading headings.|
|Medium|[Writeups](before/writeups-390-light.jpg), [detail](before/writeup-1440-dark.jpg)|Sticky filters consume scarce reading space. Let them scroll away on phones. Keep the contents links and code scrolling.|
|Low|[Tags](before/tags-1440-dark.jpg), [tag](before/tag-390-light.jpg)|Retain tag names and counts. Index title should include tools.|
|Medium|[Missing page](before/missing-390-dark.jpg)|Replace simulated network output with recovery links.|
|Low|src/lib/og.tsx:6–19|Keep the branded 1200×630 preview and adaptive title size. Align index wording with the site.|

## G · Mobile

**High** · src/components/layout/Nav.tsx:98–105 and src/components/content/WriteupExplorer.tsx:46. The 36px controls and compact filters make adjacent actions easy to miss. Provide 44px actions and allow wrapping. Keep the four-row panel within the first screen.

## H · Technical UX

**Medium** · src/app/layout.tsx:24–64 and src/app/globals.css:213. Metadata and skip link exist. Add Person structured data, a touch icon from the raven, a 12px label floor and a print layout that removes fixed layers. Avoid adding client libraries. Assess performance separately from dev-server timing.

**High** · [Arcadias at 390](before/writeup-390-light.jpg). Measured document width 464px in both themes. Long technical strings need wrapping and code needs local scrolling. Axe found 69 contrast failures in light and five in dark on desktop. The syntax theme assumes a dark background. Supply a legible code surface and lift muted comments.
