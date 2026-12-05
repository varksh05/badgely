# Badgely.dev

Modern SVG badges for READMEs: soft chips with real icons, light/dark aware, with milestone sparkles, weekly star trends and a GitHub-style star button.
TypeScript + [Hono](https://hono.dev); runs on Node or any edge runtime (Cloudflare Workers, Vercel, Deno, Bun).

## Run

```bash
npm install
npm run dev          # http://localhost:8787 — home; /builder — badge builder; /docs — documentation
npm test
```

Set `GITHUB_TOKEN` to lift GitHub's 60 requests/hour anonymous limit. The weekly star trend needs it too, and only works for repos the token's owner owns: GitHub hides the stargazer list from everyone else. On other repos `?trend` is simply left off.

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
src/page.ts   home + builder pages    src/docs.ts   docs page    src/ui.ts   shared site styles, nav, footer
scripts/gen-widths.mjs   regenerates font metrics
```

Icons from [Lucide](https://lucide.dev) (ISC).

## GitHub rate limits

GitHub allows 60 API requests an hour without a token, so give the server one:
`GITHUB_TOKEN` in `.env` (Node) or `wrangler secret put GITHUB_TOKEN` (Workers). A token
with no scopes is enough. Several tokens, separated by commas, form a pool.

Like shields.io, Badgely.dev can also pool tokens **lent by visitors**: create a GitHub OAuth
app with the callback `https://<your-host>/github-auth/done`, then set `GITHUB_CLIENT_ID` and
`GITHUB_CLIENT_SECRET`. A "Lend my token" button appears on the home page. Lent tokens have no
scopes, at most 75% of each one's hourly quota is used, and a token that keeps failing (revoked)
is dropped. They are stored in `.data/github-tokens.json` on Node (`GITHUB_TOKEN_FILE` to move it)
or in a `TOKENS` KV namespace on Workers. `/github-auth/status` shows pool counts, never tokens.

When GitHub still says no, badges fall back to the last value we saw (up to 7 days) instead of
showing an error.

## Icons

`?icon=` accepts our built-ins or any of the 6,800+ free [Hugeicons](https://hugeicons.com) (MIT) by
name, e.g. `?icon=rocket-01`; prefix `hi:` to prefer Hugeicons on a name clash. The icon data is
generated into `src/render/hugeicons.json` by `node scripts/gen-hugeicons.mjs`.

## Credits

Badgely.dev is made by a fan of [Shields.io](https://shields.io) ♥. Shields has served the badges on
most open-source READMEs for over a decade, and this project stands on its shoulders: the routes,
endpoint JSON format, caching approach and the GitHub token pool follow its open-source code. The
token pool (`src/services/token-pool.ts`) is ported from Shields and used under the Apache License
2.0; see [licenses/shields-APACHE-2.0.txt](licenses/shields-APACHE-2.0.txt). The visual design is
our own. If you need a badge we don't have, use shields.io: it almost certainly has it.

Shields is run by volunteers. If Badgely.dev helps you, please [sponsor Shields on Open Collective](https://opencollective.com/shields).
