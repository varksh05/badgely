// Shared look for the site pages (builder + docs): tokens, nav, footer, code blocks.

const STAR_PATH =
  'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z'

export const BASE_CSS = /* css */ `
  :root {
    --bg: #fbfbfc; --panel: #ffffff; --ink: #0f1115; --muted: #626a76; --faint: #9aa1ab;
    --line: #e7e9ee; --accent: #6d5efc; --accent-ink: #ffffff; --field: #f5f6f8;
    --glow: radial-gradient(60% 50% at 50% 0%, #6d5efc1f, transparent 70%);
    --gutter: 16px;
    color-scheme: light;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0b0c0f; --panel: #121419; --ink: #eef0f3; --muted: #9aa1ab; --faint: #626a76;
      --line: #22252d; --accent: #8b80ff; --accent-ink: #0b0c0f; --field: #0b0c0f;
      --glow: radial-gradient(60% 50% at 50% 0%, #8b80ff26, transparent 70%);
      color-scheme: dark;
    }
  }
  @media (min-width: 720px) { :root { --gutter: 24px; } }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--bg); color: var(--ink); overflow-x: hidden;
    font: 15px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
  img { max-width: 100%; }
  a { color: var(--accent); }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 var(--gutter); }
  .hidden { display: none !important; }

  .topbar { position: sticky; top: 0; z-index: 10; backdrop-filter: saturate(1.4) blur(12px); -webkit-backdrop-filter: saturate(1.4) blur(12px);
    background: color-mix(in srgb, var(--bg) 78%, transparent); border-bottom: 1px solid transparent; }
  .topbar.scrolled { border-bottom-color: var(--line); }
  nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 60px; }
  .brand { display: flex; gap: 8px; align-items: center; font-weight: 700; letter-spacing: -0.01em; color: var(--ink); text-decoration: none; }
  .brand svg { color: #e3a008; flex: none; }
  .links { display: flex; gap: 4px; }
  .links a { color: var(--muted); text-decoration: none; font-size: 14px; padding: 6px 10px; border-radius: 8px; }
  .links a:hover { color: var(--ink); background: var(--field); }
  .links a[aria-current="page"] { color: var(--ink); font-weight: 600; }

  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .86em; background: var(--field);
    border: 1px solid var(--line); border-radius: 6px; padding: .05em .35em; }
  pre { margin: 0; background: var(--field); border: 1px solid var(--line); border-radius: 10px; padding: 14px;
    font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; word-break: break-word; overflow-x: auto; }
  pre code { background: none; border: 0; padding: 0; font-size: inherit; }

  .tabs { display: flex; gap: 4px; padding: 3px; border-radius: 10px; background: var(--field); border: 1px solid var(--line); width: fit-content; }
  .tabs button { border: 0; background: none; color: var(--muted); border-radius: 7px; padding: 5px 12px; font: inherit; font-size: 13px; cursor: pointer; }
  .tabs button[aria-selected="true"] { background: var(--panel); color: var(--ink); box-shadow: 0 1px 2px #0000001a; }
  .copy { border: 0; background: var(--accent); color: var(--accent-ink); border-radius: 8px; padding: 6px 14px;
    font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; flex: none; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .site-footer { border-top: 1px solid var(--line); padding: 24px 0 40px; color: var(--faint); font-size: 13px; }
  .site-footer .wrap { display: flex; flex-wrap: wrap; gap: 8px 20px; justify-content: space-between; }
  .site-footer a { color: var(--muted); text-decoration: none; }
  .site-footer a:hover { color: var(--ink); }
`

export function topbar(active: 'home' | 'docs'): string {
  const cur = (k: string) => (k === active ? ' aria-current="page"' : '')
  return `<header class="topbar" id="topbar"><div class="wrap"><nav aria-label="Main">
  <a class="brand" href="/"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}"/></svg>githubstar.io</a>
  <div class="links"><a href="/#build"${cur('home')}>Builder</a><a href="/docs"${cur('docs')}>Docs</a></div>
</nav></div></header>`
}

export function siteFooter(): string {
  return `<footer class="site-footer"><div class="wrap">
  <span>githubstar.io · open source README badges</span>
  <span><a href="/#build">Builder</a> · <a href="/docs">Docs</a> · <a href="/docs#self-host">Self-host</a></span>
</div></footer>`
}

/** Adds a border under the sticky bar once the page scrolls. */
export const TOPBAR_SCRIPT = `(function(){var t=document.getElementById('topbar');function f(){t.classList.toggle('scrolled',scrollY>4)}addEventListener('scroll',f,{passive:true});f()})();`

export function head(title: string, description: string, css: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${BASE_CSS}${css}</style>
</head>`
}
