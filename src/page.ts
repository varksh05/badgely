// The badge builder served at "/". Client script avoids backticks and "${"
// so it can live inside this template literal.

import { head, siteFooter, topbar, TOPBAR_SCRIPT } from './ui.js'

const PAGE_CSS = /* css */ `
  .hero { background: var(--glow); }
  .title { font-size: clamp(34px, 7.5vw, 58px); line-height: 1.04; letter-spacing: -0.035em; margin: 36px 0 14px; max-width: 15ch; }
  .title em { font-style: normal; background: linear-gradient(90deg, #e3a008, #f97316 45%, var(--accent)); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .lede { color: var(--muted); font-size: clamp(15px, 2.4vw, 17px); max-width: 54ch; margin: 0 0 22px; }
  .cta { display: flex; flex-wrap: wrap; gap: 10px; margin: 0 0 30px; }
  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 10px; font-weight: 600; font-size: 14px;
    text-decoration: none; background: var(--ink); color: var(--bg); border: 1px solid var(--ink); }
  .btn.ghost { background: transparent; color: var(--ink); border-color: var(--line); }
  .btn.ghost:hover { border-color: var(--faint); }
  .showcase { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding-bottom: 52px; }
  .showcase img { height: 22px; }
  .showcase .wide { flex-basis: 100%; height: 30px; width: auto; max-width: 100%; object-fit: contain; object-position: left; }

  /* Builder: form on the left (sticky on desktop), preview on the right */
  .builder { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 20px; align-items: start; padding: 8px 0 72px; scroll-margin-top: 76px; }
  .builder > form { position: sticky; top: 76px; }
  @media (max-width: 900px) { .builder { grid-template-columns: minmax(0, 1fr); } .builder > form { position: static; } }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 20px; min-width: 0; }
  .step { font-size: 12px; font-weight: 600; color: var(--faint); text-transform: uppercase; letter-spacing: .08em; margin: 0 0 10px; }
  .step + .step, .section-gap { margin-top: 24px; }
  label { display: block; font-size: 13px; font-weight: 500; color: var(--muted); margin: 14px 0 6px; }
  input, select { width: 100%; min-width: 0; padding: 9px 11px; border: 1px solid var(--line); border-radius: 10px;
    background: var(--field); color: var(--ink); font: inherit; font-size: 14px; }
  input:focus, select:focus { outline: 2px solid var(--accent); outline-offset: -1px; border-color: transparent; }
  .row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
  .toggles { display: grid; gap: 8px; margin-top: 16px; }
  .toggle { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0; padding: 10px 12px;
    border: 1px solid var(--line); border-radius: 10px; cursor: pointer; color: var(--ink); font-size: 14px; }
  .toggle small { display: block; color: var(--faint); font-size: 12px; font-weight: 400; }
  .toggle input { width: 34px; height: 20px; appearance: none; border-radius: 999px; background: var(--line); position: relative;
    padding: 0; border: 0; cursor: pointer; flex: none; transition: background .15s; }
  .toggle input::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
    background: #fff; box-shadow: 0 1px 2px #0003; transition: transform .15s; }
  .toggle input:checked { background: var(--accent); }
  .toggle input:checked::after { transform: translateX(14px); }

  .stage { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-radius: 12px; overflow: hidden; border: 1px solid var(--line); }
  .stage > div { min-height: 128px; display: grid; place-items: center; padding: 30px 16px 20px; position: relative; min-width: 0; }
  .stage span { position: absolute; top: 10px; left: 12px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; }
  .light { background: #ffffff; } .light span { color: #9aa1ab; }
  .dark { background: #0d1117; } .dark span { color: #545d68; }
  .stage img { height: 32px; width: auto; max-width: 100%; }

  .styles { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
  .style { border: 1px solid var(--line); background: var(--field); color: var(--ink); border-radius: 12px; padding: 12px 8px 10px;
    cursor: pointer; font: inherit; display: grid; gap: 8px; justify-items: center; min-width: 0; }
  .style:hover { border-color: var(--faint); }
  .style[aria-pressed="true"] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .style img { max-width: 100%; height: 22px; width: auto; }
  .style b { font-size: 13px; font-weight: 600; }

  .bar { display: flex; align-items: center; justify-content: space-between; gap: 10px 12px; flex-wrap: wrap; margin-top: 24px; }
  .bar .step { margin: 0; }
  .bar small { text-transform: none; letter-spacing: 0; font-weight: 400; }
  .code { margin-top: 10px; }
  .code-actions { display: flex; gap: 8px; align-items: center; justify-content: space-between; flex-wrap: wrap; margin-top: 10px; }

  /* README mockup: fixed GitHub-like colors, independent of the page theme */
  .md { margin-top: 10px; border: 1px solid; border-radius: 10px; overflow: hidden;
    font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; transition: background .2s, color .2s; }
  .md header { display: flex; align-items: center; gap: 8px; padding: 9px 14px; font-size: 13px; font-weight: 600; border-bottom: 1px solid; }
  .md-body { padding: 8px 24px 22px; }
  .md h1 { font-size: 28px; font-weight: 600; margin: 14px 0 12px; padding-bottom: 6px; border-bottom: 1px solid; letter-spacing: 0; line-height: 1.25; }
  .md h2 { font-size: 20px; font-weight: 600; margin: 22px 0 10px; padding-bottom: 5px; border-bottom: 1px solid; line-height: 1.25; }
  .md p { margin: 0 0 14px; }
  .md-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 30px; }
  .md-badges img { display: block; max-width: 100%; }
  .md pre { margin: 0; padding: 14px 16px; border: 0; border-radius: 6px; font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .md [contenteditable]:focus { outline: 2px dashed var(--accent); outline-offset: 3px; border-radius: 4px; }
  .md.light { background: #ffffff; color: #1f2328; border-color: #d1d9e0; }
  .md.light header { background: #f6f8fa; border-color: #d1d9e0; color: #59636e; }
  .md.light h1, .md.light h2 { border-color: #d1d9e0b3; }
  .md.light pre { background: #f6f8fa; color: #1f2328; }
  .md.dark { background: #0d1117; color: #f0f6fc; border-color: #3d444d; }
  .md.dark header { background: #151b23; border-color: #3d444d; color: #9198a1; }
  .md.dark h1, .md.dark h2 { border-color: #3d444db3; }
  .md.dark pre { background: #151b23; color: #f0f6fc; }

  .touches h2 { font-size: 22px; letter-spacing: -0.02em; margin: 0 0 16px; }
  .ideas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 14px; padding-bottom: 72px; }
  .idea { border: 1px solid var(--line); border-radius: 16px; padding: 18px; background: var(--panel); }
  .idea img { height: 22px; margin-bottom: 12px; }
  .idea h3 { margin: 0 0 4px; font-size: 15px; }
  .idea p { margin: 0; color: var(--muted); font-size: 14px; }

  /* Phones */
  @media (max-width: 640px) {
    .panel { padding: 16px; border-radius: 14px; }
    input, select { font-size: 16px; } /* stops iOS zooming into fields */
    .stage { grid-template-columns: minmax(0, 1fr); }
    .stage > div { min-height: 96px; }
    .stage img { height: 28px; }
    .styles { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; margin: 12px -16px 0; padding: 2px 16px 6px; scrollbar-width: none; }
    .styles::-webkit-scrollbar { display: none; }
    .style { flex: 0 0 116px; scroll-snap-align: start; }
    .md-body { padding: 4px 14px 16px; }
    .md h1 { font-size: 23px; }
    .md h2 { font-size: 18px; }
    .md { font-size: 14px; }
    .showcase { padding-bottom: 40px; }
  }
`

export function builderPage(): string {
  return (
    head(
      'githubstar.io — README badges',
      'Modern SVG badges for your README. Light and dark aware, with icons, milestones and trends.',
      PAGE_CSS,
    ) +
    /* html */ `
<body>
${topbar('home')}
<div class="hero">
  <div class="wrap">
    <h1 class="title">README badges, <em>finally modern.</em></h1>
    <p class="lede">Soft chips with real icons that match your reader's light or dark theme. Stars sparkle at milestones, trends show momentum, builds pulse while they run.</p>
    <div class="cta"><a class="btn" href="#build">Build a badge</a><a class="btn ghost" href="/docs">Read the docs</a></div>
    <div class="showcase" id="showcase"></div>
  </div>
</div>

<div class="wrap">
  <div class="builder" id="build">
    <form class="panel" id="form" autocomplete="off">
      <p class="step">1 · Pick a badge</p>
      <select id="source" aria-label="Badge">
        <optgroup label="GitHub">
          <option value="github/button">Star button (repo header)</option>
          <option value="github/stars">Stars</option>
          <option value="github/repo">Repo card (stars · forks · language)</option>
          <option value="github/forks">Forks</option>
          <option value="github/release">Latest release</option>
          <option value="github/license">License</option>
          <option value="github/last-commit">Last commit</option>
          <option value="github/contributors">Contributors</option>
          <option value="github/actions">Workflow status</option>
        </optgroup>
        <optgroup label="npm">
          <option value="npm/v">Version</option>
          <option value="npm/dm">Downloads / month</option>
          <option value="npm/dw">Downloads / week</option>
          <option value="npm/types">TypeScript types</option>
          <option value="npm/node">Node version</option>
        </optgroup>
        <optgroup label="Custom">
          <option value="static">Your own text</option>
          <option value="endpoint">From a JSON URL</option>
        </optgroup>
      </select>

      <div data-for="github">
        <div class="row">
          <div><label for="g-owner">Owner</label><input id="g-owner" value="vercel"></div>
          <div><label for="g-repo">Repo</label><input id="g-repo" value="next.js"></div>
        </div>
        <div data-for="github/actions" class="hidden">
          <label for="g-workflow">Workflow file</label><input id="g-workflow" value="ci.yml">
        </div>
      </div>
      <div data-for="npm" class="hidden">
        <label for="n-pkg">Package</label><input id="n-pkg" value="hono">
      </div>
      <div data-for="static" class="hidden">
        <div class="row">
          <div><label for="s-label">Label</label><input id="s-label" value="made with"></div>
          <div><label for="s-message">Value</label><input id="s-message" value="love"></div>
        </div>
        <div class="row">
          <div><label for="s-icon">Icon</label>
            <select id="s-icon">
              <option value="">none</option><option>star</option><option>check</option><option>tag</option><option>package</option>
              <option>download</option><option>users</option><option>history</option><option>scale</option><option>fork</option><option>eye</option>
            </select></div>
          <div><label for="s-color">Color</label><input id="s-color" value="pink"></div>
        </div>
      </div>
      <div data-for="endpoint" class="hidden">
        <label for="e-url">JSON URL (https)</label><input id="e-url" placeholder="https://example.com/badge.json">
      </div>

      <div class="toggles">
        <label class="toggle" data-for="github/stars">
          <span>Weekly trend<small>Adds a “+N/wk” chip (needs a token)</small></span><input type="checkbox" id="t-trend" checked>
        </label>
        <label class="toggle">
          <span>Animate<small>Twinkling stars, pulsing builds</small></span><input type="checkbox" id="t-animate">
        </label>
      </div>

      <div class="row">
        <div><label for="o-color">Color</label><input id="o-color" placeholder="auto"></div>
        <div><label for="o-label">Label</label><input id="o-label" placeholder="auto"></div>
      </div>
    </form>

    <section class="panel">
      <p class="step">2 · Choose a look</p>
      <div class="stage">
        <div class="light"><span>Light</span><img id="pv-light" alt=""></div>
        <div class="dark"><span>Dark</span><img id="pv-dark" alt=""></div>
      </div>
      <div class="styles" id="styles"></div>

      <div class="bar md-head">
        <p class="step">3 · Preview in a README <small>· tap text to edit</small></p>
        <div class="tabs" role="tablist" aria-label="README theme">
          <button type="button" role="tab" data-md="light" aria-selected="true">Light</button>
          <button type="button" role="tab" data-md="dark" aria-selected="false">Dark</button>
        </div>
      </div>
      <article class="md light" id="md">
        <header>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h12"/></svg>
          README
        </header>
        <div class="md-body">
          <h1 id="md-title" contenteditable="true" spellcheck="false">next.js</h1>
          <p class="md-badges" id="md-badges"></p>
          <p id="md-text" contenteditable="true" spellcheck="false">The React framework for the web. Fast by default, with routing, rendering and data fetching built in. Write your own description here to see how the badges sit next to it.</p>
          <h2 contenteditable="true" spellcheck="false">Getting started</h2>
          <pre id="md-code" contenteditable="true" spellcheck="false">npm install next</pre>
        </div>
      </article>

      <div class="out">
        <div class="bar">
          <p class="step">4 · Paste it</p>
          <a href="/docs#options" style="font-size:13px">All options →</a>
        </div>
        <div class="code-actions">
          <div class="tabs" role="tablist" aria-label="Snippet format">
            <button type="button" role="tab" data-fmt="md" aria-selected="true">Markdown</button>
            <button type="button" role="tab" data-fmt="html" aria-selected="false">HTML</button>
            <button type="button" role="tab" data-fmt="url" aria-selected="false">URL</button>
          </div>
          <button type="button" class="copy" id="copy">Copy</button>
        </div>
        <div class="code"><pre id="out"></pre></div>
      </div>
    </section>
  </div>

  <section class="touches">
    <h2>Small touches</h2>
    <div class="ideas" id="ideas"></div>
  </section>
</div>
${siteFooter()}

<script>
(function () {
  var STYLES = ['soft', 'solid', 'mono', 'outline', 'neon'];
  var $ = function (id) { return document.getElementById(id); };
  var state = { style: 'soft', fmt: 'md', md: 'light' };
  var edited = {};
  var origin = location.origin;

  function img(src, alt) { var i = document.createElement('img'); i.src = src; i.alt = alt; return i; }

  // Hero showcase
  var hb = img('/github/button/honojs/hono?animate', 'Star button');
  hb.className = 'wide';
  $('showcase').appendChild(hb);
  [
    ['/github/stars/honojs/hono?trend&animate', 'Stars'],
    ['/github/repo/honojs/hono', 'Repo card'],
    ['/npm/v/hono', 'npm version'],
    ['/npm/dm/hono?style=mono', 'Downloads'],
    ['/github/release/honojs/hono?style=outline', 'Release'],
    ['/github/license/honojs/hono?style=neon', 'License'],
    ['/badge/build-passing-green?icon=check&style=solid', 'Build']
  ].forEach(function (b) { $('showcase').appendChild(img(b[0], b[1])); });

  // Ideas
  [
    ['/badge/stars-12k-gold?icon=star&style=soft', 'Milestone sparkles', 'Stars earn a sparkle at 1k, 10k and 100k. Add ?animate to make them twinkle.'],
    ['/badge/stars-2.4k-gold?icon=star&delta=%2B120%2Fwk', 'Momentum', '?trend adds the stars gained this week, so people see the project is alive (needs a GITHUB_TOKEN on the server).'],
    ['/github/repo/honojs/hono?style=mono', 'Repo card', 'Stars, forks and language in one chip instead of three badges.'],
    ['/badge/deploy-live-green?icon=dot&style=outline', 'Follows dark mode', 'Every style ships light and dark colors and switches with the reader’s theme.']
  ].forEach(function (b) {
    var d = document.createElement('div'); d.className = 'idea';
    d.appendChild(img(b[0], b[1]));
    var h = document.createElement('h3'); h.textContent = b[1]; d.appendChild(h);
    var p = document.createElement('p'); p.textContent = b[2]; d.appendChild(p);
    $('ideas').appendChild(d);
  });

  function val(id) { return $(id).value.trim(); }
  function esc(s) { return encodeURIComponent(s.replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_')); }

  function path() {
    var src = val('source');
    if (src === 'static') {
      var l = val('s-label'), m = val('s-message') || 'value', c = val('s-color') || 'blue';
      return '/badge/' + (l ? esc(l) + '-' : '') + esc(m) + '-' + encodeURIComponent(c) + (val('s-icon') ? '?icon=' + val('s-icon') : '');
    }
    if (src === 'endpoint') return '/endpoint?url=' + encodeURIComponent(val('e-url'));
    if (src.indexOf('github/') === 0) {
      var p = '/' + src + '/' + encodeURIComponent(val('g-owner')) + '/' + encodeURIComponent(val('g-repo'));
      if (src === 'github/actions') p += '/' + encodeURIComponent(val('g-workflow'));
      return p;
    }
    return '/' + src + '/' + val('n-pkg');
  }

  function url(style, theme) {
    var p = path(), params = [];
    if (style && style !== 'soft' && val('source') !== 'github/button') params.push('style=' + style);
    if (theme) params.push('theme=' + theme);
    if (val('source') === 'github/stars' && $('t-trend').checked) params.push('trend');
    if ($('t-animate').checked) params.push('animate');
    if (val('o-color')) params.push('color=' + encodeURIComponent(val('o-color')));
    if (val('o-label')) params.push('label=' + encodeURIComponent(val('o-label')));
    if (!params.length) return origin + p;
    return origin + p + (p.indexOf('?') === -1 ? '?' : '&') + params.join('&');
  }

  function altText() { var s = $('source'); return s.options[s.selectedIndex].text; }

  // README mockup: the chosen badge plus two static companions, in the mockup's theme.
  function renderReadme(src) {
    var theme = state.md;
    var look = src === 'github/button' ? 'soft' : state.style;
    var extra = '?theme=' + theme + (look !== 'soft' ? '&style=' + look : '');
    var row = $('md-badges');
    row.textContent = '';
    row.appendChild(img(url(state.style, theme), altText()));
    row.appendChild(img(origin + '/badge/license-MIT-green' + extra + '&icon=scale', 'License'));
    row.appendChild(img(origin + '/badge/PRs-welcome-purple' + extra + '&icon=check', 'PRs welcome'));

    var name = src.indexOf('github/') === 0 ? val('g-repo')
      : src.indexOf('npm/') === 0 ? val('n-pkg')
      : src === 'static' ? (val('s-label') || 'my-project') : 'my-project';
    if (!edited['md-title']) $('md-title').textContent = name || 'my-project';
    if (!edited['md-code']) $('md-code').textContent = 'npm install ' + (src.indexOf('npm/') === 0 ? val('n-pkg') : (name || 'my-project').toLowerCase().replace(/[^a-z0-9._@\/-]+/g, '-'));
  }

  function render() {
    var src = val('source');
    document.querySelectorAll('[data-for]').forEach(function (el) {
      var k = el.getAttribute('data-for');
      var show = k === src || (k === 'github' && src.indexOf('github/') === 0) || (k === 'npm' && src.indexOf('npm/') === 0);
      el.classList.toggle('hidden', !show);
    });
    $('pv-light').src = url(state.style, 'light');
    $('pv-dark').src = url(state.style, 'dark');
    $('pv-light').alt = $('pv-dark').alt = altText();
    document.querySelectorAll('.style img').forEach(function (i) { i.src = url(i.getAttribute('data-style')); });
    // The button layout has one look, so the style picker doesn't apply to it.
    $('styles').classList.toggle('hidden', src === 'github/button');
    var main = url(state.style);
    renderReadme(src);
    $('out').textContent = state.fmt === 'md' ? '![' + altText() + '](' + main + ')'
      : state.fmt === 'html' ? '<img alt="' + altText() + '" src="' + main.replace(/&/g, '&amp;') + '">'
      : main;
  }

  STYLES.forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'style'; b.setAttribute('aria-pressed', s === state.style);
    var i = img('', s + ' style'); i.setAttribute('data-style', s); b.appendChild(i);
    var cap = document.createElement('b'); cap.textContent = s; b.appendChild(cap);
    b.onclick = function () {
      state.style = s;
      document.querySelectorAll('.style').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      render();
    };
    $('styles').appendChild(b);
  });

  document.querySelectorAll('.out .tabs button').forEach(function (t) {
    t.onclick = function () {
      state.fmt = t.getAttribute('data-fmt');
      document.querySelectorAll('.out .tabs button').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      render();
    };
  });

  document.querySelectorAll('.md-head .tabs button').forEach(function (t) {
    t.onclick = function () {
      state.md = t.getAttribute('data-md');
      document.querySelectorAll('.md-head .tabs button').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      $('md').className = 'md ' + state.md;
      render();
    };
  });

  // Once someone edits the mockup text, stop overwriting it from the form.
  ['md-title', 'md-code'].forEach(function (id) {
    $(id).addEventListener('input', function () { edited[id] = true; });
  });

  $('copy').onclick = function () {
    navigator.clipboard.writeText($('out').textContent).then(function () {
      $('copy').textContent = 'Copied ✓';
      setTimeout(function () { $('copy').textContent = 'Copy'; }, 1200);
    });
  };

  var timer;
  $('form').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 250); });
  $('form').addEventListener('change', render);
  render();
})();
${TOPBAR_SCRIPT}
</script>
</body>
</html>`
  )
}
