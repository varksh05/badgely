<div align="center">

# Badgely.dev

**README badges that look like they belong in 2026.**<br>
Soft chips, real icons, light and dark mode. Paste a URL. Done.

[![Star on GitHub](https://badgely.dev/github/star/varksh05/badgely?animate)](https://github.com/varksh05/badgely)

[![Stars](https://badgely.dev/github/stars/varksh05/badgely)](https://github.com/varksh05/badgely/stargazers)
[![CI](https://badgely.dev/github/actions/varksh05/badgely/ci.yml)](https://github.com/varksh05/badgely/actions/workflows/ci.yml)
[![License](https://badgely.dev/github/license/varksh05/badgely)](LICENSE)
[![Last commit](https://badgely.dev/github/last-commit/varksh05/badgely)](https://github.com/varksh05/badgely/commits/main)

**[Build a badge →](https://badgely.dev/builder)** · [Docs](https://badgely.dev/docs) · [badgely.dev](https://badgely.dev)

</div>

## Why Badgely

- **Matches your reader's theme.** Every badge switches between light and dark on its own.
- **Real icons.** 6,800+ icons and every Simple Icons brand logo, not just text.
- **Five styles:** `soft`, `solid`, `mono`, `outline`, `neon`.
- **Badges that feel alive.** Milestone sparkles, weekly star trends, a pulsing dot while CI runs.
- **Zero setup.** No sign-up, no API key. Just an image URL.

Every badge in this README is served by Badgely.dev.

## Quick start

```md
[![Star on GitHub](https://badgely.dev/github/star/OWNER/REPO)](https://github.com/OWNER/REPO)
```

| Badge | URL | Looks like |
| --- | --- | --- |
| Star on GitHub | `/github/star/:owner/:repo` | ![Star on GitHub](https://badgely.dev/github/star/varksh05/badgely) |
| Repo header star | `/github/button/:owner/:repo` | ![Star button](https://badgely.dev/github/button/varksh05/badgely) |
| Repo card | `/github/repo/:owner/:repo` | ![Repo card](https://badgely.dev/github/repo/varksh05/badgely) |
| CI status | `/github/actions/:owner/:repo/:file.yml` | ![CI](https://badgely.dev/github/actions/varksh05/badgely/ci.yml) |
| npm version | `/npm/v/:package` | ![npm](https://badgely.dev/npm/v/badge-maker) |
| Your own | `/badge/label-value-color?icon=heart` | ![Custom](https://badgely.dev/badge/made%20with-love-red?icon=heart) |

Plus stars, forks, releases, license, contributors, downloads and more. Add `?style=`, `?color=`, `?icon=` or `?animate` to any badge. See [all badges and options](https://badgely.dev/docs).

## Self-host

```bash
npm install && npm run dev     # http://localhost:8787
npm run deploy:cf              # Cloudflare Workers
```

TypeScript + [Hono](https://hono.dev); runs on Node, Cloudflare Workers, Vercel, Deno or Bun. Set `GITHUB_TOKEN` to raise GitHub's rate limit. Details are in the [docs](https://badgely.dev/docs).

## Credits

Built by a fan of [Shields.io](https://shields.io) ♥. The routes, endpoint format and GitHub token pool follow Shields' open-source code; the token pool is ported under the Apache License 2.0 ([license](licenses/shields-APACHE-2.0.txt)). Need a badge we don't have? Shields almost certainly has it, and you can [sponsor Shields](https://opencollective.com/shields).

Icons: [Lucide](https://lucide.dev) (ISC) and [Hugeicons](https://hugeicons.com) (MIT). Badgely.dev is [MIT licensed](LICENSE).
