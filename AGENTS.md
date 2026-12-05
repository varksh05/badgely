# Badgely.dev

README badge service: TypeScript + Hono, runs on Node (`src/node.ts`) and Cloudflare Workers (`src/worker.ts`).

- `npm run dev` serves the site at http://localhost:8787 (home `/`, builder `/builder`, docs `/docs`).
- Before committing: `npm run typecheck && npm test`.
- Badge rendering lives in `src/render/` (`badge.ts` chips, `button.ts` star button). Data sources live in `src/services/`; a new badge is one `'/route/:param': handler` entry returning `{ label, message, color, icon }`.
- Every color reaching an SVG goes through `normalizeColor`, and every text through `escapeXml`. Keep it that way: badge URLs are user input.
- Site pages (`src/page.ts`, `src/docs.ts`, `src/donate.ts`; shared bits in `src/ui.ts`) are template strings; their inline scripts avoid backticks and `${`.
- Text widths come from `src/render/widths.json`; regenerate with `node scripts/gen-widths.mjs` if the font changes.
- `GITHUB_TOKEN` (env or Worker secret) lifts GitHub's 60 requests/hour limit and enables `?trend`.
- GitHub calls go through `githubAuth()` (`src/services/github-auth.ts`): a token pool ported from Shields.io (`token-pool.ts`, Apache-2.0, keep its credit header). Never log or return token values.
