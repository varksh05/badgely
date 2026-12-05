import { head, ICON_ARROW, ICON_GITHUB, ICON_HEART, ICON_SHIELDS, SHIELDS_REPO, SHIELDS_SPONSOR, SHIELDS_URL, REPO_URL, siteFooter, themedBadge, topbar } from './ui.js'

// ---------------------------------------------------------------------------
// Helpers

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const c = (s: string) => `<code>${esc(s)}</code>`
const badge = (url: string, alt: string, h = 22) => `<img src="${esc(url)}" alt="${esc(alt)}" height="${h}" loading="lazy">`

/** A table that becomes stacked cards on phones (each cell labelled from its header). */
function table(headers: string[], rows: string[][], cls = ''): string {
  const th = headers.map((h) => `<th scope="col">${h}</th>`).join('')
  const body = rows
    // One wrapper per cell keeps mixed text + code together when cells become grids on phones.
    .map((r) => `<tr>${r.map((cell, i) => `<td data-label="${esc(headers[i].replace(/<[^>]+>/g, ''))}"><div class="cell">${cell}</div></td>`).join('')}</tr>`)
    .join('')
  return `<div class="table ${cls}"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`
}

const callout = (html: string) => `<div class="callout">${html}</div>`

const R = 'badges/shields' // example repo used throughout

// ---------------------------------------------------------------------------
// Content

const SECTIONS: { id: string; title: string; html: string }[] = [
  {
    id: 'quick-start',
    title: 'Quick start',
    html: `
<p>Every badge is an image URL. Pick one, paste it into your README, done. No sign-up, no API key.</p>
<pre><code>![Stars](https://badgely.dev/github/button/OWNER/REPO)</code></pre>
<p>That renders the repo header button:</p>
<p class="demo">${badge(`/github/button/${R}`, 'Star button', 30)}</p>
<p>Prefer to click around? The <a href="/builder">builder</a> writes the URL for you and previews it in a README.</p>`,
  },
  {
    id: 'badges',
    title: 'Badges',
    html: `
<p>Replace ${c(':owner')}, ${c(':repo')} and ${c(':package')} with your own. Scoped npm packages work as-is (${c('@scope/name')}).</p>
<h3>GitHub</h3>
${table(
  ['Badge', 'Path', 'Example'],
  [
    ['Star button', c('/github/button/:owner/:repo'), badge(`/github/button/${R}`, 'Star button', 30)],
    ['Star on GitHub button', c('/github/star/:owner/:repo'), badge(`/github/star/${R}`, 'Star on GitHub button', 37)],
    ['Stars', c('/github/stars/:owner/:repo'), badge(`/github/stars/${R}`, 'Stars')],
    ['Repo card', c('/github/repo/:owner/:repo'), badge(`/github/repo/${R}`, 'Repo card')],
    ['Forks', c('/github/forks/:owner/:repo'), badge(`/github/forks/${R}`, 'Forks')],
    ['Watchers', c('/github/watchers/:owner/:repo'), badge(`/github/watchers/${R}`, 'Watchers')],
    ['License', c('/github/license/:owner/:repo'), badge(`/github/license/${R}`, 'License')],
    ['Latest release', c('/github/release/:owner/:repo'), badge(`/github/release/${R}`, 'Release')],
    ['Last commit', c('/github/last-commit/:owner/:repo'), badge(`/github/last-commit/${R}`, 'Last commit')],
    ['Contributors', c('/github/contributors/:owner/:repo'), badge(`/github/contributors/${R}`, 'Contributors')],
    ['Workflow status', c('/github/actions/:owner/:repo/:file'), badge('/badge/build-passing-green?icon=check', 'Workflow')],
  ],
  'badges',
)}
<h3>npm</h3>
${table(
  ['Badge', 'Path', 'Example'],
  [
    ['Version', c('/npm/v/:package'), badge('/npm/v/badge-maker', 'npm version')],
    ['Downloads / month', c('/npm/dm/:package'), badge('/npm/dm/badge-maker', 'Downloads per month')],
    ['Downloads / week', c('/npm/dw/:package'), badge('/npm/dw/badge-maker', 'Downloads per week')],
    ['TypeScript types', c('/npm/types/:package'), badge('/npm/types/badge-maker', 'Types')],
    ['Node version', c('/npm/node/:package'), badge('/npm/node/badge-maker', 'Node')],
    ['License', c('/npm/license/:package'), badge('/npm/license/badge-maker', 'License')],
  ],
  'badges',
)}
<p class="note">Workflow badges take the workflow file name, e.g. ${c('/github/actions/owner/repo/ci.yml')}, plus an optional ${c('?branch=main')}.
Releases skip pre-releases unless you add ${c('?include_prereleases')}. npm versions can show another dist-tag with ${c('?tag=next')}.</p>`,
  },
  {
    id: 'styles',
    title: 'Styles',
    html: `
<p>Add ${c('?style=')} to any badge. Each style has light and dark colors built in, and switches with the reader’s theme.</p>
${table(
  ['Style', 'Light', 'Dark', 'Feels like'],
  (
    [
      ['soft', 'The default. Tinted chip, quiet label, bold value.'],
      ['solid', 'Filled with the badge color. Loud and clear.'],
      ['mono', 'Black on light pages, white on dark ones.'],
      ['outline', 'Just a colored border. Lightest touch.'],
      ['neon', 'Dark chip with a glow. Same in both themes.'],
    ] as const
  ).map(([s, d]) => [
    c(s),
    `<span class="swatch light">${badge(`/badge/stars-12k-gold?icon=star&style=${s}&theme=light`, `${s} light`)}</span>`,
    `<span class="swatch dark">${badge(`/badge/stars-12k-gold?icon=star&style=${s}&theme=dark`, `${s} dark`)}</span>`,
    d,
  ]),
  'styles',
)}
<p class="note">Style names from other badge services (${c('flat')}, ${c('plastic')}, ${c('for-the-badge')}…) still work and map to the closest style.</p>`,
  },
  {
    id: 'options',
    title: 'Options',
    html: `
<p>Query options work on every badge. Combine them with ${c('&')}.</p>
${table(
  ['Option', 'Values', 'Default', 'What it does'],
  [
    [c('style'), 'soft · solid · mono · outline · neon', c('soft'), 'The look of the chip.'],
    [c('radius'), '0–11', 'pill (mono: 6)', 'Corner radius in pixels: ' + c('radius=0') + ' is square, ' + c('radius=6') + ' gives small rounded corners, 11 is a full pill. Badges only, not the star buttons.'],
    [c('theme'), 'auto · light · dark', c('auto'), 'auto follows the reader’s system theme. Force one if your page has a fixed background.'],
    [c('color'), 'name, hex, rgb(), hsl()', 'per badge', 'Accent color. Status: brightgreen, green, yellowgreen, yellow, orange, red. Colors: blue, sky, cyan, teal, emerald, lime, gold, amber, rose, pink, fuchsia, purple, violet, indigo, brown. Neutral: slate, grey, lightgrey, black. Or any hex, e.g. ' + c('color=ff6600') + '. On the star button it recolors the star, which is gold by default.'],
    [c('label'), 'any text, or empty', 'per badge', 'Replace the label. On the star button it replaces the repo name; ' + c('label=') + ' hides it.'],
    [c('icon'), 'a built-in name, any Hugeicons name, or ' + c('none'), 'per badge', 'Swap the icon, or remove it. On the star button it swaps the star. See Icons below.'],
    [c('logo'), 'any Simple Icons slug', '—', 'Use a brand logo instead, e.g. ' + c('logo=rust') + '. On the star button it swaps the GitHub mark.'],
    [c('iconColor'), 'color, or ' + c('brand'), 'accent', c('brand') + ' paints a logo in its official color.'],
    [c('animate'), 'flag', 'off', 'A light sweep and an icon pop every few seconds; sparkles twinkle and live dots pulse. Turns itself off for readers who prefer reduced motion.'],
    [c('sparkles'), c('false'), 'on', 'Hide the milestone sparkles.'],
    [c('trend'), 'flag (stars only)', 'off', 'Adds a “+N/wk” chip with stars gained this week. Your own repos only (see Extras).'],
    [c('delta'), 'short text', '—', 'Your own trend chip, e.g. ' + c('delta=+12%') + '. Pair with ' + c('deltaColor') + '.'],
    [c('cacheSeconds'), 'number', '300', 'Ask for longer caching (up to a day).'],
  ],
  'options',
)}
<pre><code>/github/stars/${R}?style=neon&amp;animate</code></pre>`,
  },
  {
    id: 'icons',
    title: 'Icons',
    html: `
<p>${c('?icon=')} takes any of the <b>6,800+ free icons from <a href="https://hugeicons.com">Hugeicons</a></b> by name, plus our 13 built-ins.
Find names in the builder’s icon picker (type to search) or on hugeicons.com.</p>
<p class="demo">${badge('/badge/launch-today-violet?icon=rocket-01', 'rocket-01')} ${badge('/badge/coffee-fuelled-brown?icon=coffee-01', 'coffee-01')} ${badge('/badge/hot-new-red?icon=fire&style=outline', 'fire')} ${badge('/badge/tests-passing-green?icon=test-tube&style=solid', 'test-tube')}</p>
<pre><code>/badge/launch-today-violet?icon=rocket-01
/github/stars/${R}?icon=favourite</code></pre>
${table(
  ['You write', 'It finds'],
  [
    [c('icon=star'), 'the built-in star (built-ins win a name clash)'],
    [c('icon=hi:star'), 'the Hugeicons star'],
    [c('icon=Rocket01') + ', ' + c('icon=rocket_01'), c('rocket-01') + ': case, dashes and underscores don’t matter'],
    [c('logo=rust'), 'a brand logo from Simple Icons instead'],
  ],
  'compact',
)}
<p class="note">${c('/icons')} lists every name as JSON, and ${c('/icon/NAME.svg')} returns one icon on its own.
Hugeicons free icons are MIT licensed.</p>`,
  },
  {
    id: 'extras',
    title: 'Extras',
    html: `
${table(
  ['Extra', 'Example', 'How'],
  [
    ['Milestone sparkles', badge('/badge/stars-120k-gold?icon=star', 'Sparkles'), 'Automatic on star badges: one sparkle at 1k, two at 10k, three at 100k.'],
    ['Animation', badge('/badge/stars-12k-gold?icon=star&animate', 'Animated'), c('?animate') + ' on any badge: a sweep of light and a small icon pop.'],
    ['Weekly trend', badge('/badge/stars-2.4k-gold?icon=star&delta=%2B120%2Fwk', 'Trend'), c('?trend') + ' on the stars badge.'],
    ['Repo card', badge(`/github/repo/${R}`, 'Repo card'), 'Stars, forks and language in one chip: ' + c('/github/repo/:owner/:repo') + '.'],
    ['Live dot', badge('/badge/build-running-yellow?icon=dot&animate', 'Running'), 'Workflow badges pulse while a run is in progress.'],
  ],
  'badges',
)}
${callout(`<b>About the weekly trend.</b> GitHub only shows a repo’s stargazer list to its owner, so ${c('?trend')} works for repos
owned by the server’s token holder. Everywhere else the chip is simply left off; the badge still works.`)}`,
  },
  {
    id: 'custom',
    title: 'Custom badges',
    html: `
<h3>From the URL</h3>
<p>${c('/badge/LABEL-VALUE-COLOR')}, or ${c('/badge/VALUE-COLOR')} with no label.</p>
${table(
  ['You type', 'You get'],
  [
    [c('--'), 'a dash ' + c('-')],
    [c('__'), 'an underscore ' + c('_')],
    [c('_') + ' or ' + c('%20'), 'a space'],
  ],
  'compact',
)}
<p class="demo">${badge('/badge/made_with-love-pink?icon=star', 'made with love')} ${badge('/badge/status-v2--beta-orange?icon=tag&style=outline', 'v2-beta')}</p>
<pre><code>/badge/made_with-love-pink?icon=star
/badge/status-v2--beta-orange?icon=tag&amp;style=outline</code></pre>
<h3>A star button with your own text</h3>
<p>${c('/button?repo=OWNER/NAME&count=12k')} draws the star button without calling GitHub.</p>
<p class="demo">${badge('/button?repo=you/your-repo&count=12k', 'Static star button', 30)}</p>
<h3>From your own JSON</h3>
<p>Host a small JSON file anywhere (a gist, your API, a CI artifact) and point ${c('/endpoint?url=')} at it. It must be public ${c('https')}.</p>
<pre><code>{
  "schemaVersion": 1,
  "label": "coverage",
  "message": "94%",
  "color": "green",
  "icon": "check"
}</code></pre>
${table(
  ['Field', 'Required', 'Notes'],
  [
    [c('schemaVersion'), 'yes', 'Always ' + c('1') + '.'],
    [c('message'), 'yes', 'The value text.'],
    [c('label'), 'no', 'Text before the value.'],
    [c('color'), 'no', 'Any color value from the options table.'],
    [c('icon') + ' / ' + c('namedLogo'), 'no', 'An icon name or a Simple Icons slug.'],
    [c('isError'), 'no', 'Turns the badge red if no color is set.'],
    [c('cacheSeconds'), 'no', 'How long to cache it.'],
  ],
  'compact',
)}
<p class="note">The format is the same endpoint schema shields.io uses, so endpoints you already have keep working.</p>`,
  },
  {
    id: 'json',
    title: 'JSON output',
    html: `
<p>Add ${c('.json')} to any badge path to get the data instead of the picture. Handy for scripts and dashboards.</p>
<pre><code>GET /github/stars/${R}.json

{ "schemaVersion": 1, "label": "stars", "message": "33k", "color": "gold", "icon": "star" }</code></pre>`,
  },
  {
    id: 'caching',
    title: 'Caching & limits',
    html: `
${table(
  ['What', 'How long'],
  [
    ['GitHub and npm data', '5 minutes, then served stale while it refreshes (up to a day)'],
    ['Workflow status', '2 minutes (1 while running)'],
    ['Custom URL badges', '1 day'],
    ['Errors', '1 minute, so a fix shows up quickly'],
  ],
  'compact',
)}
<p>Badges never break your README:</p>
<ul>
  <li>If GitHub or npm can’t be reached, or GitHub’s rate limit runs out, you get the <b>last value we saw</b> (up to 7 days old) instead of an error.</li>
  <li>Identical requests arriving together share one upstream call, and a repo that doesn’t exist is remembered for a minute.</li>
  <li>Only a badge we have never loaded shows ${c('not found')}, ${c('inaccessible')} or ${c('invalid')}, in grey, never a broken image.</li>
</ul>`,
  },
  {
    id: 'self-host',
    title: 'Self-host',
    html: `
<p>It’s a small TypeScript app on <a href="https://hono.dev">Hono</a>. Run it anywhere that speaks the Fetch API.</p>
<h3>Node</h3>
<pre><code>npm install
cp .env.example .env   # add GITHUB_TOKEN
npm run dev            # http://localhost:8787</code></pre>
<h3>Cloudflare Workers</h3>
<pre><code>npx wrangler secret put GITHUB_TOKEN
npm run deploy:cf</code></pre>
${table(
  ['Setting', 'Why'],
  [
    [c('GITHUB_TOKEN'), 'Raises GitHub’s limit from 60 to 5,000 requests an hour per token. A token with no scopes is enough. Several, separated by commas, form a pool.'],
    [c('GITHUB_CLIENT_ID') + ' ' + c('GITHUB_CLIENT_SECRET'), 'Optional: turns on token lending (below).'],
    [c('TOKENS'), 'Workers only: a KV namespace binding where lent tokens are kept.'],
    [c('GITHUB_TOKEN_FILE'), 'Node only: where lent tokens are kept (default ' + c('.data/github-tokens.json') + ').'],
    [c('PORT'), 'Port for the Node server (default 8787).'],
  ],
  'compact',
)}
<h3>The GitHub token pool</h3>
<p>Like shields.io, Badgely.dev rotates GitHub calls through a pool of tokens: each token serves a batch of requests,
then the next takes over, and a token that runs out waits for its reset time. When every token is used up, requests go out
without a token, and the last good values cover the gap.</p>
<p>Turn on <b>token lending</b> to let visitors add to the pool: create a GitHub OAuth app with the callback
${c('https://YOUR-HOST/github-auth/done')} and set the two settings above. A “Lend my token” card then appears on the home page.
Lent tokens have no scopes (read-only public data), at most 75% of each one’s hourly quota is used, and a token whose
owner revokes it is dropped automatically. ${c('/github-auth/status')} shows pool counts, never tokens.</p>`,
  },
  {
    id: 'credits',
    title: 'Credits',
    html: `
<p>Badgely.dev is built on top of <a href="https://shields.io">Shields.io</a>. Shields has served the badges on most
open-source READMEs for over a decade, and this project stands on its shoulders: the routes, the endpoint JSON format,
the caching approach and the GitHub token pool all follow its open-source code. The token pool is ported from Shields and
used under the Apache License 2.0 (see ${c('licenses/shields-APACHE-2.0.txt')}). The look is our own.</p>
<p>Need a badge we don’t have? Shields almost certainly does.</p>
<p>Shields is run by volunteers and funded by its community through <a href="${SHIELDS_SPONSOR}">Open Collective</a>.
If Badgely.dev helps you, consider sponsoring them.</p>
<p class="links">
  <a class="btn sponsor" href="${SHIELDS_SPONSOR}">${ICON_HEART} Sponsor Shields</a>
  <a class="btn" href="${SHIELDS_URL}">${ICON_SHIELDS} shields.io</a>
  <a class="btn badge-btn" href="${SHIELDS_REPO}">${themedBadge('/github/button/badges/shields', 'badges/shields on GitHub', 28)}</a>
</p>`,
  },
]

// ---------------------------------------------------------------------------
// Page

const DOCS_CSS = /* css */ `
  .docs { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 56px; padding: 40px 0 80px; }
  .toc { position: sticky; top: 88px; align-self: start; max-height: calc(100vh - 110px); overflow-y: auto; scrollbar-width: none; }
  .toc::-webkit-scrollbar { display: none; }
  .toc p { margin: 0 0 10px; font-size: 13px; font-weight: 600; color: var(--ink); }
  .toc ol { list-style: none; margin: 0; padding: 0; border-left: 1px solid var(--line); }
  .toc a { display: block; margin-left: -1px; padding: 5px 0 5px 14px; border-left: 1px solid transparent; color: var(--muted);
    font-size: 14px; text-decoration: none; transition: color .15s, border-color .15s; }
  .toc a:hover { color: var(--ink); }
  .toc a[aria-current="true"] { color: var(--accent); border-color: var(--accent); font-weight: 500; }

  .doc-head { padding-bottom: 28px; border-bottom: 1px solid var(--line); }
  .doc .doc-head .eyebrow { margin: 0; font-size: 14px; font-weight: 500; color: var(--accent); }
  .doc-head h1 { margin: 6px 0 0; font-size: clamp(30px, 4.4vw, 40px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.1; }
  .doc .doc-head p { margin: 12px 0 0; color: var(--muted); font-size: 17px; max-width: 60ch; }

  .doc section { padding-top: 36px; scroll-margin-top: 72px; }
  .doc h2 { margin: 0 0 14px; font-size: 24px; font-weight: 700; letter-spacing: -0.025em; }
  .doc h2 a { color: inherit; text-decoration: none; }
  .doc h2 a:hover::after { content: " #"; color: var(--faint); }
  .doc h3 { margin: 26px 0 10px; font-size: 16px; font-weight: 600; }
  .doc p, .doc li { color: color-mix(in oklch, var(--ink) 82%, var(--muted)); font-size: 15.5px; }
  .doc p { margin: 0 0 14px; }
  .doc ul { margin: 0 0 14px; padding-left: 20px; }
  .doc li { margin: 4px 0; }
  .doc a { color: var(--accent); text-underline-offset: 3px; }
  .doc a.btn { color: var(--ink); text-decoration: none; }
  .doc pre { margin: 0 0 16px; }
  .doc .note { color: var(--muted); font-size: 14px; }
  .demo { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px !important; }
  .btn.sponsor { border-color: color-mix(in oklch, #e5484d 35%, var(--line)); }
  .btn.sponsor svg { color: #e5484d; }
  .btn.sponsor:hover { background: color-mix(in oklch, #e5484d 8%, var(--panel)); }
  .callout { margin: 16px 0; padding: 14px 16px; border: 1px solid color-mix(in oklch, var(--accent) 35%, var(--line));
    border-radius: 12px; background: var(--accent-soft); font-size: 14.5px; color: var(--ink); }
  .callout b { font-weight: 600; }

  .table { margin: 0 0 16px; border: 1px solid var(--line); border-radius: 12px; overflow-x: auto; background: var(--panel); }
  .table table { width: 100%; border-collapse: collapse; font-size: 14px; }
  .table th { text-align: left; font-weight: 500; color: var(--muted); font-size: 13px; padding: 10px 14px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .table td { padding: 10px 14px; border-top: 1px solid var(--line); vertical-align: middle; }
  .table tr:first-child td { border-top: 0; }
  .table td img { display: block; max-width: none; }
  .table code { white-space: nowrap; }
  .table.options td:nth-child(2) { color: var(--muted); }
  .swatch { display: inline-flex; padding: 8px 10px; border-radius: 8px; }
  .swatch.light { background: #ffffff; border: 1px solid #0000000f; }
  .swatch.dark { background: #0d1117; }

  @media (max-width: 900px) {
    .docs { grid-template-columns: minmax(0, 1fr); gap: 0; padding-top: 0; }
    .toc { position: sticky; top: 56px; z-index: 10; max-height: none; margin: 0 calc(-1 * var(--gutter)); padding: 10px var(--gutter);
      background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line); overflow-x: auto; }
    .toc p { display: none; }
    .toc ol { display: flex; gap: 6px; border: 0; width: max-content; }
    .toc a { margin: 0; padding: 5px 12px; border: 1px solid var(--line); border-radius: 999px; white-space: nowrap; font-size: 13px; }
    .toc a[aria-current="true"] { border-color: var(--accent); background: var(--accent-soft); }
    .doc-head { padding-top: 28px; text-align: center; }
    .doc-head p { margin-left: auto; margin-right: auto; }
    .doc section { scroll-margin-top: 120px; }
  }
  @media (max-width: 640px) {
    .table { border: 0; background: none; overflow: visible; }
    .table table, .table tbody, .table tr, .table td { display: block; }
    .table thead { display: none; }
    .table tr { border: 1px solid var(--line); border-radius: 12px; background: var(--panel); padding: 6px 0; margin-bottom: 10px; }
    .table td { border: 0; padding: 6px 14px; }
    .table td .cell { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 10px; align-items: center; }
    .table td .cell::before { content: attr(data-label); }
    .table td::before { content: attr(data-label); display: block; font-size: 12px; color: var(--muted); margin-bottom: 2px; }
    .table td .cell { display: block; }
    .table td img { max-width: 100%; }
    .table code { white-space: normal; word-break: break-word; }
    .swatch { max-width: 100%; }
  }
`

export function docsPage(): string {
  const toc = SECTIONS.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')
  const body = SECTIONS.map((s) => `<section id="${s.id}"><h2><a href="#${s.id}">${s.title}</a></h2>${s.html}</section>`).join('\n')
  return (
    head('Docs · Badgely.dev', 'Every Badgely.dev badge, style and option, plus custom badges, caching and self-hosting.', DOCS_CSS) +
    /* html */ `
<body>
${topbar('docs')}
<div class="wrap">
  <div class="docs">
    <nav class="toc" aria-label="On this page"><p>On this page</p><ol>${toc}</ol></nav>
    <main class="doc">
      <header class="doc-head">
        <p class="eyebrow">Docs</p>
        <h1>Everything a badge URL can do</h1>
        <p>Routes, styles, options, custom badges and self-hosting, on one page. Source on <a href="${REPO_URL}">GitHub</a>.</p>
      </header>
      ${body}
    </main>
  </div>
</div>
${siteFooter()}
<script>
(function () {
  // Highlight the section in view, and keep its chip visible on phones.
  var links = {};
  document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var current = null;
  function mark(id) {
    if (id === current || !links[id]) return;
    if (current && links[current]) links[current].removeAttribute('aria-current');
    current = id;
    links[id].setAttribute('aria-current', 'true');
    var toc = document.querySelector('.toc');
    if (toc.scrollWidth > toc.clientWidth) {
      var a = links[id];
      toc.scrollTo({ left: a.offsetLeft - toc.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
    }
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.doc section').forEach(function (s) { io.observe(s); });
  mark(location.hash.slice(1) || 'quick-start');
})();
</script>
</body>
</html>`
  )
}
