# githubstar.io

Modern SVG badges for READMEs: soft chips with real icons, light/dark aware, with milestone sparkles, weekly star trends and a GitHub-style star button.
TypeScript + [Hono](https://hono.dev); runs on Node or any edge runtime (Cloudflare Workers, Vercel, Deno, Bun).

## Run

```bash
npm install
npm run dev          # http://localhost:8787 — builder; /docs — documentation
npm test
```

Set `GITHUB_TOKEN` to lift GitHub's 60 requests/hour anonymous limit. The weekly star trend needs it (GitHub requires auth to list stargazers).

## Badges

| Badge | Route |
| --- | --- |
| Star button (repo header) | `/github/button/:owner/:repo` |
| Stars (+ `?trend`) | `/github/stars/:owner/:repo` |
| Repo card: stars · forks · language | `/github/repo/:owner/:repo` |
| Forks, watchers, license, release, last commit, contributors | `/github/{forks,watchers,license,release,last-commit,contributors}/:owner/:repo` |
| Workflow status (pulses while running) | `/github/actions/:owner/:repo/:workflow.yml` |
| npm version, downloads, types, node, license | `/npm/{v,dm,dw,types,node,license}/:package` (scoped OK) |
| Your text | `/badge/label-value-color?icon=star` |
| Your JSON | `/endpoint?url=https://…` (`{ "schemaVersion": 1, "label", "message", "color", "icon" }`) |

## Options (any badge)

`style` — `soft` (default), `solid`, `mono`, `outline`, `neon`
`theme` — `auto` (default, follows the reader), `light`, `dark`
`color`, `label`, `icon` (`star`, `check`, `tag`, `fork`, … or `none`), `logo` (any [Simple Icons](https://simpleicons.org) slug), `iconColor` (`brand` = logo color)
`animate` — twinkling sparkles / pulsing live dot (respects reduced-motion)
`sparkles=false`, `cacheSeconds`. Append `.json` to any path for the data.

## Layout

```
src/render/   badge.ts (chip layout + 5 styles), button.ts (star button), icons.ts, text.ts + widths.json, color.ts, logos.ts
src/services/ core.ts (cached fetch, formatters), github.ts, npm.ts, static.ts
src/app.ts    routing, query options, caching headers, errors-as-badges
src/page.ts   builder page    src/docs.ts   docs page    src/ui.ts   shared site styles, nav, footer
scripts/gen-widths.mjs   regenerates font metrics
```

Icons from [Lucide](https://lucide.dev) (ISC).
