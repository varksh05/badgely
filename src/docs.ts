import { head, siteFooter, topbar, TOPBAR_SCRIPT } from './ui.js'

// ---------------------------------------------------------------------------
// Helpers

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const c = (s: string) => `<code>${esc(s)}</code>`
const badge = (url: string, alt: string, h = 22) => `<img src="${esc(url)}" alt="${esc(alt)}" height="${h}" loading="lazy">`

/** A table that becomes stacked cards on phones (each cell labelled from its header). */
function table(headers: string[], rows: string[][], cls = ''): string {
  const head = headers.map((h) => `<th scope="col">${h}</th>`).join('')
  const body = rows
    // One wrapper per cell keeps mixed text + code together when cells become grids on phones.
    .map((r) => `<tr>${r.map((cell, i) => `<td data-label="${esc(headers[i].replace(/<[^>]+>/g, ''))}"><div class="cell">${cell}</div></td>`).join('')}</tr>`)
    .join('')
  return `<div class="table ${cls}"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
}

const R = 'honojs/hono' // example repo used throughout

// ---------------------------------------------------------------------------
// Content

const SECTIONS: { id: string; title: string; html: string }[] = [
  {
    id: 'quick-start',
    title: 'Quick start',
    html: `
<p>Every badge is an image URL. Pick one, paste it into your README, done. No sign-up, no API key.</p>
<pre><code>![Stars](https://githubstar.io/github/button/OWNER/REPO)</code></pre>
<p>That renders the repo header button:</p>
<p class="demo">${badge(`/github/button/${R}`, 'Star button', 30)}</p>
<p>Prefer to click around? The <a href="/#build">builder</a> writes the URL for you and previews it in a README.</p>`,
  },
  {
    id: 'badges',
    title: 'Badges',
    html: `
<p>Replace <code>:owner</code>, <code>:repo</code> and <code>:package</code> with your own. Scoped npm packages work as-is (<code>@scope/name</code>).</p>
<h3>GitHub</h3>
${table(
  ['Badge', 'Path', 'Example'],
  [
    ['Star button', c('/github/button/:owner/:repo'), badge(`/github/button/${R}`, 'Star button', 30)],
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
    ['Version', c('/npm/v/:package'), badge('/npm/v/hono', 'npm version')],
    ['Downloads / month', c('/npm/dm/:package'), badge('/npm/dm/hono', 'Downloads per month')],
    ['Downloads / week', c('/npm/dw/:package'), badge('/npm/dw/hono', 'Downloads per week')],
    ['TypeScript types', c('/npm/types/:package'), badge('/npm/types/hono', 'Types')],
    ['Node version', c('/npm/node/:package'), badge('/npm/node/hono', 'Node')],
    ['License', c('/npm/license/:package'), badge('/npm/license/hono', 'License')],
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
<p>Add ${c('?style=')} to any badge. Each style has light and dark colors built in.</p>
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
<p class="note">Old names from other badge services (${c('flat')}, ${c('plastic')}, ${c('for-the-badge')}…) still work and map to the closest style.</p>`,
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
    [c('theme'), 'auto · light · dark', c('auto'), 'auto follows the reader’s system theme. Force one if your page has a fixed background.'],
    [c('color'), 'name, hex, rgb(), hsl()', 'per badge', 'Accent color. Names: green, blue, red, orange, yellow, purple, pink, gold, teal, indigo, slate…'],
    [c('label'), 'any text, or empty', 'per badge', 'Replace the label. On the star button it replaces the repo name; ' + c('label=') + ' hides it.'],
    [c('icon'), 'star, fork, tag, check, x, dot, package, download, users, history, scale, eye, circle, none', 'per badge', 'Swap the icon, or remove it.'],
    [c('logo'), 'any Simple Icons slug', '—', 'Use a brand logo instead, e.g. ' + c('logo=rust') + '.'],
    [c('iconColor'), 'color, or ' + c('brand'), 'accent', c('brand') + ' paints a logo in its official color.'],
    [c('animate'), 'flag', 'off', 'Sparkles twinkle and live dots pulse. Respects reduced-motion settings.'],
    [c('sparkles'), c('false'), 'on', 'Hide the milestone sparkles.'],
    [c('trend'), 'flag (stars only)', 'off', 'Adds a “+N/wk” chip with stars gained this week.'],
    [c('delta'), 'short text', '—', 'Your own trend chip, e.g. ' + c('delta=+12%') + '. Pair with ' + c('deltaColor') + '.'],
    [c('cacheSeconds'), 'number', '300', 'Ask for longer caching (up to a day).'],
  ],
  'options',
)}
<pre><code>/github/stars/${R}?style=neon&amp;animate&amp;trend</code></pre>`,
  },
  {
    id: 'extras',
    title: 'Extras',
    html: `
${table(
  ['Extra', 'Example', 'How'],
  [
    ['Milestone sparkles', badge('/badge/stars-120k-gold?icon=star', 'Sparkles'), 'Automatic on star badges: one sparkle at 1k, two at 10k, three at 100k.'],
    ['Weekly trend', badge('/badge/stars-2.4k-gold?icon=star&delta=%2B120%2Fwk', 'Trend'), c('?trend') + ' on the stars badge. Needs a GitHub token on the server.'],
    ['Repo card', badge(`/github/repo/${R}`, 'Repo card'), 'Stars, forks and language in one chip: ' + c('/github/repo/:owner/:repo') + '.'],
    ['Live dot', badge('/badge/build-running-yellow?icon=dot&animate', 'Running'), 'Workflow badges pulse while a run is in progress.'],
  ],
  'badges',
)}`,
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
<p class="note">The format matches the common badge endpoint schema, so endpoints you already have keep working.</p>`,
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
<p>Errors never break your README: a badge that can’t load shows ${c('not found')}, ${c('inaccessible')} or ${c('invalid')} in grey instead of a broken image.</p>`,
  },
  {
    id: 'self-host',
    title: 'Self-host',
    html: `
<p>It’s a small TypeScript app on <a href="https://hono.dev">Hono</a>. Run it anywhere that speaks the Fetch API.</p>
<h3>Node</h3>
<pre><code>npm install
GITHUB_TOKEN=ghp_… npm run dev   # http://localhost:8787</code></pre>
<h3>Cloudflare Workers</h3>
<pre><code>npx wrangler secret put GITHUB_TOKEN
npm run deploy:cf</code></pre>
${table(
  ['Setting', 'Why'],
  [
    [c('GITHUB_TOKEN'), 'Raises GitHub’s limit from 60 to 5,000 requests an hour, and turns on the weekly star trend. A token with no scopes is enough.'],
    [c('PORT'), 'Port for the Node server (default 8787).'],
  ],
  'compact',
)}`,
  },
]

// ---------------------------------------------------------------------------
// Page

const DOCS_CSS = /* css */ `
  .docs { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 48px; padding: 32px 0 72px; }
  .toc { position: sticky; top: 84px; align-self: start; display: grid; gap: 2px; font-size: 14px; }
  .toc p { margin: 0 0 8px; font-size: 12px; font-weight: 600; color: var(--faint); text-transform: uppercase; letter-spacing: .08em; }
  .toc a { color: var(--muted); text-decoration: none; padding: 5px 10px; border-radius: 8px; border-left: 2px solid transparent; }
  .toc a:hover { color: var(--ink); background: var(--field); }
  .toc a.on { color: var(--ink); background: var(--field); font-weight: 600; }

  .doc { min-width: 0; max-width: 780px; }
  .doc h1 { font-size: clamp(30px, 6vw, 42px); letter-spacing: -0.03em; line-height: 1.1; margin: 0 0 10px; }
  .doc .lede { color: var(--muted); font-size: 17px; margin: 0 0 8px; }
  .doc section { padding-top: 28px; scroll-margin-top: 76px; }
  .doc h2 { font-size: 24px; letter-spacing: -0.02em; margin: 12px 0 12px; padding-top: 20px; border-top: 1px solid var(--line); }
  .doc h2 a { color: inherit; text-decoration: none; }
  .doc h2 a:hover::after { content: " #"; color: var(--faint); }
  .doc h3 { font-size: 16px; margin: 24px 0 10px; }
  .doc p { margin: 0 0 14px; }
  .doc pre { margin: 0 0 16px; }
  .note { color: var(--muted); font-size: 14px; }
  .demo { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

  /* Tables */
  .table { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; margin: 0 0 16px; background: var(--panel); }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; font-size: 12px; font-weight: 600; color: var(--faint); text-transform: uppercase; letter-spacing: .06em;
    background: var(--field); padding: 10px 14px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  td { padding: 11px 14px; border-bottom: 1px solid var(--line); vertical-align: middle; }
  tbody tr:last-child td { border-bottom: 0; }
  tbody tr:hover td { background: color-mix(in srgb, var(--field) 60%, transparent); }
  td code { white-space: nowrap; }
  td img { display: block; width: auto; max-width: none; }
  .badges td:first-child { font-weight: 600; white-space: nowrap; }
  .badges td:last-child { width: 1%; white-space: nowrap; }
  .options td:first-child, .options td:nth-child(3) { white-space: nowrap; }
  .options td:nth-child(2) { color: var(--muted); }
  .styles td { white-space: nowrap; }
  .styles td:last-child { white-space: normal; }
  .swatch { display: inline-flex; padding: 8px 10px; border-radius: 8px; }
  .swatch img { height: 22px; }
  .swatch.light { background: #fff; box-shadow: inset 0 0 0 1px #e7e9ee; }
  .swatch.dark { background: #0d1117; }
  .compact { max-width: 620px; }

  /* Tablet: TOC becomes a scrollable chip row */
  @media (max-width: 900px) {
    .docs { grid-template-columns: minmax(0, 1fr); gap: 0; padding-top: 12px; }
    .toc { position: sticky; top: 60px; z-index: 5; display: flex; overflow-x: auto; gap: 6px; padding: 10px var(--gutter);
      margin: 0 calc(-1 * var(--gutter)); background: color-mix(in srgb, var(--bg) 88%, transparent);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); scrollbar-width: none; }
    .toc::-webkit-scrollbar { display: none; }
    .toc p { display: none; }
    .toc a { white-space: nowrap; border: 1px solid var(--line); border-radius: 999px; padding: 5px 12px; font-size: 13px; }
    .doc { padding-top: 20px; }
    .doc section { scroll-margin-top: 124px; }
  }

  /* Phones: tables turn into labelled cards */
  @media (max-width: 640px) {
    .table { border: 0; background: none; overflow: visible; }
    table, tbody, tr, td { display: block; width: 100% !important; }
    thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    tr { border: 1px solid var(--line); border-radius: 12px; background: var(--panel); padding: 6px 14px; margin-bottom: 10px; }
    td { display: grid; grid-template-columns: 86px minmax(0, 1fr); gap: 12px; align-items: center; padding: 8px 0;
      border-bottom: 1px dashed var(--line); white-space: normal !important; }
    td:last-child { border-bottom: 0; }
    td::before { content: attr(data-label); font-size: 11px; font-weight: 600; color: var(--faint); text-transform: uppercase; letter-spacing: .05em; }
    td code { white-space: normal; word-break: break-word; }
    .cell { min-width: 0; }
    td img { max-width: 100%; }
    .swatch { max-width: 100%; }
    tbody tr:hover td { background: none; }
    .doc pre { font-size: 12px; }
  }
`

export function docsPage(): string {
  const toc = SECTIONS.map((s) => `<a href="#${s.id}">${s.title}</a>`).join('')
  const body = SECTIONS.map(
    (s) => `<section id="${s.id}"><h2><a href="#${s.id}">${s.title}</a></h2>${s.html}</section>`,
  ).join('\n')

  return (
    head('Docs · githubstar.io', 'How to use githubstar.io badges: routes, styles, options, custom badges and self-hosting.', DOCS_CSS) +
    /* html */ `
<body>
${topbar('docs')}
<div class="wrap">
  <div class="docs">
    <nav class="toc" aria-label="On this page"><p>On this page</p>${toc}</nav>
    <main class="doc">
      <h1>Documentation</h1>
      <p class="lede">Everything a badge URL can do, in one page.</p>
      ${body}
    </main>
  </div>
</div>
${siteFooter()}
<script>
${TOPBAR_SCRIPT}
(function () {
  // Highlight the section in view.
  var links = {};
  document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', k === e.target.id); });
      var a = links[e.target.id];
      if (a && a.scrollIntoView && innerWidth <= 900) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.doc section').forEach(function (s) { io.observe(s); });
})();
</script>
</body>
</html>`
  )
}
