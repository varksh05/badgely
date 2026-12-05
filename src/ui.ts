// Shared look for the site.
// Same design language as the neramjs website (Fumadocs "neutral": Inter, neutral greys,
// one accent used sparingly), with a green accent instead of neram's orange.

const STAR_PATH =
  'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z'

const GITHUB_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'

const BRAND_STAR = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`
export const ICON_STAR = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`
export const ICON_GITHUB = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${GITHUB_PATH}"/></svg>`
export const ICON_ARROW = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
export const ICON_BOOK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5Z"/><path d="M8 7h7"/></svg>`
export const ICON_COPY = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>`

// Shields.io's own logo, served by Shields itself, and their links, for the credits.
export const SHIELDS_LOGO = 'https://shields.io/img/logo.png'
export const ICON_SHIELDS = `<img class="shields-logo" src="${SHIELDS_LOGO}" alt="" width="16" height="16" loading="lazy" decoding="async">`
export const ICON_HEART = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.59-3.68.56.56 0 0 0 .82 0A5.5 5.5 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.49 5.32a2 2 0 0 1-3 .02L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg>`
export const SHIELDS_URL = 'https://shields.io'
export const SHIELDS_REPO = 'https://github.com/badges/shields'
export const SHIELDS_SPONSOR = 'https://opencollective.com/shields'

export const REPO_URL = 'https://github.com/varksh05/badgely'

/** GitHub Primer dark colors, used for the system dark mode and for the manual "dark" choice. */
const DARK_TOKENS = `
      --bg: #0d1117; --panel: #151b23; --ink: #f0f6fc; --muted: #9198a1; --faint: #656c76;
      --line: #3d444d; --hover: #262c36; --field: #0d1117; --raised: #212830;
      --accent: #4493f8; --accent-fill: #238636; --accent-ink: #ffffff;
      --star: #f2c94c; --knob: var(--ink);
      --input: #3d444d; --popover: #151b23; --item: #262c36; --field-bg: #0d1117;
      color-scheme: dark;`

export const BASE_CSS = /* css */ `
  :root {
    /* GitHub Primer, light: links and focus in blue, primary actions in GitHub green */
    --bg: #ffffff; --panel: #f6f8fa; --ink: #1f2328; --muted: #59636e; --faint: #818b98;
    --line: #d1d9e0; --hover: #eff2f5; --field: #ffffff; --raised: #ffffff;
    --accent: #0969da; --accent-fill: #1f883d; --accent-ink: #ffffff;
    --accent-soft: color-mix(in srgb, var(--accent) 7%, transparent);
    --star: #e3a008; --knob: var(--bg);
    /* Form controls, as on GitHub: solid fields with a light border */
    --input: #d1d9e0; --popover: #ffffff; --item: #eff2f5; --field-bg: #ffffff;
    --heading: "Google Sans", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --gutter: 16px; --max: 1152px;
    color-scheme: light;
  }
  /* Dark: follows the system unless the visitor picked a theme in the top bar (data-theme on <html>). */
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${DARK_TOKENS} } }
  :root[data-theme="dark"] { ${DARK_TOKENS} }
  @media (min-width: 640px) { :root { --gutter: 24px; } }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; scrollbar-gutter: stable; }
  body { margin: 0; background: var(--bg); color: var(--ink); overflow-x: hidden;
    font: 16px/1.6 Inter, "Inter Fallback", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    font-feature-settings: "cv11", "ss01"; -webkit-font-smoothing: antialiased; }
  img { max-width: 100%; }
  a { color: inherit; }
  .wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gutter); }
  .hidden { display: none !important; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .accent { color: var(--accent); }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }

  /* Top bar */
  .topbar { position: sticky; top: 0; z-index: 20; border-bottom: 1px solid var(--line);
    background: color-mix(in srgb, var(--bg) 80%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
  .topbar nav { display: flex; align-items: center; gap: 8px; height: 56px; }
  .brand { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 17px; letter-spacing: -0.02em;
    text-decoration: none; margin-right: 12px; }
  .brand svg { width: 18px; height: 18px; color: var(--star); flex: none; transition: transform .25s; }
  .brand .tld { color: var(--muted); font-weight: 500; }
  .brand:hover svg { transform: rotate(-12deg) scale(1.1); }
  h1, h2, h3, h4, .brand { font-family: var(--heading); }
  .theme-toggle { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); }
  .theme-toggle button { display: inline-grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 999px;
    background: transparent; color: var(--muted); cursor: pointer; transition: background .15s, color .15s; }
  .theme-toggle button:hover { color: var(--ink); }
  .theme-toggle button[aria-pressed="true"] { background: var(--raised); color: var(--ink); box-shadow: 0 1px 2px #0000001f; }
  .theme-toggle svg { width: 15px; height: 15px; }
  .navlink { color: var(--muted); text-decoration: none; font-size: 14px; padding: 6px 10px; border-radius: 8px; transition: color .15s; }
  .navlink:hover, .navlink[aria-current="page"] { color: var(--ink); }
  .spacer { flex: 1; }
  .gh { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: 14px; text-decoration: none;
    padding: 6px 8px; border-radius: 8px; transition: background .15s, color .15s; }
  .gh:hover { background: var(--hover); color: var(--ink); }
  .gh .count { display: inline-flex; align-items: center; gap: 4px; font-variant-numeric: tabular-nums; }
  .gh .count svg { color: #f59e0b; width: 13px; height: 13px; }
  /* Phones: logo + menu button; links, GitHub and the theme switch move into a drop-down (like neramjs) */
  .menu-btn, .m-menu { display: none; }
  @media (max-width: 639px) {
    .topbar nav > .navlink, .topbar nav > .theme-toggle, .topbar nav > .gh { display: none; }
    .menu-btn { display: inline-grid; place-items: center; width: 36px; height: 36px; margin-right: -8px; padding: 0; border: 0;
      border-radius: 8px; background: none; color: var(--ink); cursor: pointer; }
    .menu-btn:hover { background: var(--hover); }
    .menu-btn svg { transition: transform .2s; }
    .topbar.open .menu-btn svg { transform: rotate(180deg); }
    .topbar.open .m-menu { display: block; }
    .m-menu { position: absolute; top: 100%; left: 0; right: 0; border-bottom: 1px solid var(--line);
      background: var(--bg); box-shadow: 0 12px 24px -16px #0000004d; }
    .m-menu .wrap { display: grid; gap: 2px; padding-top: 6px; padding-bottom: 14px; }
    .m-link { display: flex; align-items: center; gap: 10px; padding: 9px 0; color: var(--ink); text-decoration: none; font-size: 16px; }
    .m-link svg { color: var(--muted); }
    .m-link[aria-current="page"] { color: var(--accent); }
    .m-link[aria-current="page"] svg { color: var(--accent); }
    .m-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 4px; }
    .m-row .gh { margin-left: -8px; }
  }

  /* Buttons */
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 20px; border-radius: 8px;
    font: 500 15px/1.4 inherit; text-decoration: none; border: 1px solid var(--line); background: var(--panel); color: var(--ink);
    cursor: pointer; transition: background .15s, opacity .15s, border-color .15s; }
  .btn:hover { background: var(--hover); }
  .btn.primary { background: var(--accent-fill); color: var(--accent-ink); border-color: transparent; }
  .btn.primary:hover { opacity: .9; }
  .btn.sm { padding: 6px 12px; font-size: 13px; }

  /* Section heading: small accent eyebrow over a bold title */
  .sh { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 8px 24px; margin-bottom: 24px; }
  .sh p { margin: 0; font-size: 14px; font-weight: 500; color: var(--accent); }
  .sh h2 { margin: 4px 0 0; font-size: clamp(24px, 3.4vw, 30px); font-weight: 700; letter-spacing: -0.025em; line-height: 1.2; }
  .sh a { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 500; color: var(--accent); text-decoration: none; }
  .sh a:hover { text-decoration: underline; }
  @media (max-width: 639px) { .sh { flex-direction: column; align-items: center; text-align: center; } }

  /* Code */
  code { font-family: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .875em; background: var(--raised);
    border: 1px solid var(--line); border-radius: 6px; padding: .1em .35em; }
  pre { margin: 0; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px;
    font: 13px/1.7 "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; word-break: break-word; overflow-x: auto; }
  pre code { background: none; border: 0; padding: 0; font-size: inherit; }
  .codebox { position: relative; }
  .codebox pre { padding-right: 48px; }
  .copy-icon { position: absolute; top: 8px; right: 8px; display: inline-grid; place-items: center; width: 30px; height: 30px;
    border: 0; border-radius: 6px; background: transparent; color: var(--muted); cursor: pointer; }
  .copy-icon:hover { background: var(--hover); color: var(--ink); }

  .tabs { display: inline-flex; gap: 2px; padding: 3px; border-radius: 9px; background: var(--panel); border: 1px solid var(--line); }
  .tabs button { border: 0; background: none; color: var(--muted); border-radius: 6px; padding: 4px 12px; font: inherit; font-size: 13px; cursor: pointer; }
  .tabs button[aria-selected="true"] { background: var(--raised); color: var(--ink); box-shadow: 0 1px 2px #0000001f; }

  .site-footer { margin-top: 24px; border-top: 1px solid var(--line); background: var(--panel); color: var(--muted); font-size: 14px; }
  .site-footer a { color: var(--muted); text-decoration: none; transition: color .15s, background-color .15s; }
  .site-footer a:hover { color: var(--ink); }
  .foot-top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 2fr); gap: 40px; padding: 48px 0 36px; }
  .foot-brand .brand { color: var(--ink); }
  .foot-brand p { margin: 12px 0 18px; max-width: 32ch; line-height: 1.55; }
  /* The footer star button is our own /github/star badge. An <img> can't see the site's
     theme switch, so both themes are loaded and CSS shows the one that matches.
     Bump the v= in their URLs after changing the badge's look, so browsers drop cached copies. */
  .foot-badge { display: inline-flex; border-radius: 8px; transition: opacity .15s; }
  .foot-badge:hover { opacity: .8; }
  .foot-badge img { display: block; height: 37px; width: auto; }
  .foot-badge .dk { display: none; }
  :root[data-theme="dark"] .foot-badge .lt { display: none; }
  :root[data-theme="dark"] .foot-badge .dk { display: block; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) .foot-badge .lt { display: none; }
    :root:not([data-theme="light"]) .foot-badge .dk { display: block; }
  }
  .foot-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
  .foot-cols div { display: grid; gap: 10px; align-content: start; }
  .foot-cols h4 { margin: 0 0 2px; font-size: 13px; font-weight: 600; color: var(--ink); }
  .foot-bottom { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding: 16px 0 24px;
    border-top: 1px solid var(--line); font-size: 13px; }
  .foot-bottom p { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
  .foot-author, .foot-shields { display: inline-flex; align-items: center; gap: 6px; color: var(--ink) !important; font-weight: 500; }
  .foot-author { padding: 2px 8px 2px 2px; border-radius: 999px; }
  .foot-author:hover { background: var(--hover); }
  .foot-author img { width: 24px; height: 24px; border-radius: 50%; border: 1px solid var(--line); }
  .foot-shields:hover { color: var(--accent) !important; }
  .foot-shields .shields-logo { width: 16px; height: 16px; border-radius: 4px; }
  .heart { color: #e5484d; }
  @media (max-width: 760px) {
    .foot-top { grid-template-columns: minmax(0, 1fr); gap: 32px; padding-top: 36px; }
  }
  @media (max-width: 639px) {
    .foot-brand { text-align: center; }
    .foot-brand p { margin-left: auto; margin-right: auto; }
    .foot-cols { text-align: center; }
    .foot-bottom, .foot-bottom p { justify-content: center; text-align: center; }
  }
`

const THEME_TOGGLE = `<div class="theme-toggle" role="group" aria-label="Color theme">
    <button type="button" data-set-theme="light" aria-label="Light theme" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2.5v1.6M12 19.9v1.6M2.5 12h1.6M19.9 12h1.6M5.3 5.3l1.1 1.1M17.6 17.6l1.1 1.1M5.3 18.7l1.1-1.1M17.6 6.4l1.1-1.1"/></svg></button>
    <button type="button" data-set-theme="dark" aria-label="Dark theme" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.9 14.6A8.6 8.6 0 0 1 9.4 3.1a.6.6 0 0 0-.8-.7A9.8 9.8 0 1 0 21.6 15.4a.6.6 0 0 0-.7-.8Z"/></svg></button>
  </div>`
const ICON_SLIDERS = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>`
const ICON_CHEVRON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`

export function topbar(active: 'home' | 'builder' | 'docs' = 'home'): string {
  const cur = (k: string) => (k === active ? ' aria-current="page"' : '')
  const gh = (count: string) =>
    `<a class="gh" href="${REPO_URL}" target="_blank" rel="noreferrer noopener">${ICON_GITHUB}<span class="repo">varksh05/badgely</span><span class="count" ${count} hidden>${ICON_STAR}<span></span></span></a>`
  return `<header class="topbar"><div class="wrap"><nav aria-label="Main">
  <a class="brand" href="/">${BRAND_STAR}<span>Badgely<span class="tld">.dev</span></span></a>
  <a class="navlink" href="/builder"${cur('builder')}>Builder</a>
  <a class="navlink" href="/docs"${cur('docs')}>Docs</a>
  <span class="spacer"></span>
  ${THEME_TOGGLE}
  ${gh('id="gh-stars"')}
  <button type="button" class="menu-btn" data-menu-toggle aria-expanded="false" aria-controls="m-menu" aria-label="Menu">${ICON_CHEVRON}</button>
</nav></div>
<div class="m-menu" id="m-menu"><div class="wrap">
  <a class="m-link" href="/builder"${cur('builder')}>${ICON_SLIDERS}Builder</a>
  <a class="m-link" href="/docs"${cur('docs')}>${ICON_BOOK}Docs</a>
  <div class="m-row">${gh('data-stars')}${THEME_TOGGLE}</div>
</div></div></header>`
}

export const AUTHOR = {
  name: 'Valliyappan',
  url: 'https://github.com/varksh05',
  avatar: 'https://avatars.githubusercontent.com/u/38680847?v=4',
}

export function siteFooter(): string {
  const ext = 'target="_blank" rel="noreferrer noopener"'
  return `<footer class="site-footer"><div class="wrap">
  <div class="foot-top">
    <div class="foot-brand">
      <a class="brand" href="/">${BRAND_STAR}<span>Badgely<span class="tld">.dev</span></span></a>
      <p>Modern README badges that follow your reader’s theme. One URL, no sign-up.</p>
      <a class="foot-badge" href="${REPO_URL}" ${ext}><img class="lt" src="/github/star/varksh05/badgely?theme=light&amp;v=4" alt="Star on GitHub" height="37"><img class="dk" src="/github/star/varksh05/badgely?theme=dark&amp;v=4" alt="Star on GitHub" height="37"></a>
    </div>
    <nav class="foot-cols" aria-label="Footer">
      <div><h4>Product</h4><a href="/builder">Builder</a><a href="/#features">Features</a><a href="/docs#styles">Styles</a></div>
      <div><h4>Docs</h4><a href="/docs#quick-start">Quick start</a><a href="/docs#options">Options</a><a href="/docs#self-host">Self-host</a></div>
      <div><h4>Project</h4><a href="${REPO_URL}" ${ext}>Source</a><a href="${REPO_URL}/issues" ${ext}>Issues</a><a href="/docs#credits">Credits</a></div>
    </nav>
  </div>
  <div class="foot-bottom">
    <p>MIT licensed · Made by
      <a class="foot-author" href="${AUTHOR.url}" ${ext}><img src="${AUTHOR.avatar}" alt="" width="24" height="24" loading="lazy" decoding="async">${AUTHOR.name}</a>
    </p>
    <p>A fan of <a class="foot-shields" href="${SHIELDS_URL}" ${ext}>${ICON_SHIELDS}Shields.io</a> <span class="heart" aria-hidden="true">♥</span></p>
  </div>
</div></footer>`
}

/**
 * Light/dark switch. Runs in <head> so a saved choice applies before the first paint.
 * No saved choice: follow the system. The buttons show whichever theme is in effect.
 */
const THEME_SCRIPT = `(function(){var d=document.documentElement,mq=window.matchMedia('(prefers-color-scheme: dark)');
try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.setAttribute('data-theme',t)}catch(e){}
function eff(){return d.getAttribute('data-theme')||(mq.matches?'dark':'light')}
function sync(){var e=eff();document.querySelectorAll('[data-set-theme]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-set-theme')===e))})}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-set-theme]');if(!b)return;var t=b.getAttribute('data-set-theme');
d.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}sync()});
document.addEventListener('click',function(ev){var m=ev.target.closest&&ev.target.closest('[data-menu-toggle]');if(!m)return;var h=m.closest('.topbar'),o=!h.classList.contains('open');h.classList.toggle('open',o);m.setAttribute('aria-expanded',String(o))});
document.addEventListener('keydown',function(ev){if(ev.key!=='Escape')return;var h=document.querySelector('.topbar.open');if(h){h.classList.remove('open');h.querySelector('[data-menu-toggle]').setAttribute('aria-expanded','false')}});
mq.addEventListener&&mq.addEventListener('change',sync);document.addEventListener('DOMContentLoaded',sync)})();`

/** Fills in the repo's star count in the top bar, from our own JSON endpoint (cached server-side). */
export const TOPBAR_SCRIPT = `(function(){var els=document.querySelectorAll('#gh-stars,[data-stars]');if(!els.length)return;fetch('/github/stars/varksh05/badgely.json').then(function(r){return r.json()}).then(function(d){if(d&&d.label==='stars'&&d.message){els.forEach(function(el){el.lastChild.textContent=d.message;el.hidden=false})}}).catch(function(){})})();`

export function head(title: string, description: string, css: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Inter:wght@400..700&family=Geist+Mono:wght@400;500&display=swap">
<script>${THEME_SCRIPT}</script>
<style>${BASE_CSS}${css}</style>
</head>`
}
