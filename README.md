# taha-marouani.site

Next.js 16 · Tailwind v4 · Velite (typed MDX) · Motion · reactbits.dev components.

```bash
npm install
npm run dev                    # http://localhost:3000, content hot-reloads on save
SHOW_DRAFTS=1 npm run dev      # also shows draft: true entries (incl. /blog/component-showcase)
npm run build && npm start     # production build
```

## Writing

Every entry is a folder with its images next to it:

```
content/
  writeups/<slug>/index.md|mdx   → /writeups/<slug>
  posts/<slug>/index.md|mdx      → /blog/<slug>
  series/<slug>.yml              → /series/<slug>   (title, summary, stance, topic)
  topics/<slug>.yml              optional: title, summary, colour, sidebar order for a blog topic
  data/htb-stats.json            ← refreshed every 6h by .github/workflows/htb-stats.yml
```

Scaffold a new one (creates a draft with the right front matter):

```bash
npm run new -- writeup "Sorcery" --kind machine --os linux --difficulty insane
npm run new -- writeup "Arcadias Compromise" --kind sherlock
npm run new -- writeup "CVE-2025-1234" --platform research --kind cve
npm run new -- post "Domain fronting on Azure" --series infra-kes7a --order 6
npm run new -- post "Hardening GitHub Actions" --topic devsecops
npm run new -- series "Kerberos From Scratch" --stance offense
```

**`.md` vs `.mdx`:** `.md` is plain markdown (no escaping worries with `<` or `{` in prose).
`.mdx` adds components. Both support:

- Obsidian callouts: `> [!tip]`, `> [!todo]+ TL;DR` (`+` open / `-` closed collapsible)
- Terminal replays: a fenced block with language `terminal` (lines starting `$ ` / `# ` are typed)
- Code titles and line highlights: ```` ```ps1 title="enum.ps1" {2,4-6} ````
- Images: `![caption](shot.png)`, click to zoom, alt text becomes the caption

Components available in `.mdx` without imports: `<KillChain>`, `<Mitre id>`, `<CVE>`, `<Tabs>/<Tab>`,
`<Steps>`, `<Video>`, `<Embed>`, `<Decrypt>`, `<Glitch>`, `<Callout>`, `<Terminal>`.
See `content/posts/component-showcase/index.mdx` for every one of them in use.

### Front matter

| field | posts | writeups | notes |
|---|---|---|---|
| `title`, `date`, `summary`, `tags`, `cover`, `draft` | ✓ | ✓ | `cover: ./featured.png` |
| `topic` | ✓ | | any slug (`offensive-security`, `devsecops`, …); groups posts in the /blog sidebar. Inherits from the series if omitted. Add `content/topics/<slug>.yml` to give it a title, description and colour, otherwise the slug is title-cased |
| `series`, `seriesOrder` | ✓ | | series slug from `content/series/` |
| `stance` | ✓ | | `offense` / `defense` / `neutral` (red or mint accent; inherits from the series) |
| `platform` | | ✓ | `hackthebox` `tryhackme` `vulnlab` `ctf` `research` |
| `kind` | | ✓ | `machine` `sherlock` `room` `cve` `challenge` `prolab` |
| `difficulty`, `os` | | ✓ | |
| `cve`, `cvss`, `mitre` | | ✓ | shown in the target dossier panel |

## Extending

- **New MDX component:** add it to `mdxComponents` in `src/components/mdx/index.tsx`.
- **New reactbits component:** `curl -s https://reactbits.dev/r/<Name>-TS-TW.json` and drop
  `files[].content` into `src/components/reactbits/`. Load WebGL ones with `next/dynamic` and `ssr: false`.
- **Profile, CV, projects, nav:** `src/lib/site.ts`.
- **Content schema:** `velite.config.ts`.
- **Colours and type:** the `@theme` block in `src/app/globals.css`.

## Migrating from the Hugo site

`npm run migrate` re-imports `../mywebsite/content` (blog → posts, writeups, series, HTB stats).
It overwrites `content/posts` and `content/writeups` bundles that exist in Hugo, so stop running it
once you start editing here.
