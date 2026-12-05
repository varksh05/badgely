// The home page + badge builder served at "/". Same design language as the neramjs website.
// Client script avoids backticks and "${" so it can live inside this template literal.

import { NAMED_COLORS } from './render/color.js'
import { ICONS, type Glyph } from './render/icons.js'
import { head, ICON_HEART, ICON_SHIELDS, SHIELDS_LOGO, SHIELDS_REPO, SHIELDS_SPONSOR, SHIELDS_URL, ICON_ARROW, ICON_BOOK, ICON_COPY, ICON_GITHUB, ICON_STAR, REPO_URL, siteFooter, topbar, TOPBAR_SCRIPT } from './ui.js'

const DEMO = 'badges/shields'

// Small line icons for the stats strip.
const svg = (d: string) =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const I = {
  palette: svg('<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0 0 22 9.8C22 5.5 17.5 2 12 2Z"/>'),
  moon: svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  link: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  bolt: svg('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>'),
}

const stats = [
  { icon: I.palette, value: '5 styles', label: 'soft, solid, mono, outline and neon, plus a GitHub-style star button' },
  { icon: I.moon, value: 'Light + dark', label: 'every badge follows the reader’s theme on its own' },
  { icon: I.link, value: '0 sign-ups', label: 'a badge is just an image URL: paste it and you’re done' },
  { icon: I.bolt, value: '5 min', label: 'fresh data, cached at the edge and never a broken image' },
]

const features = [
  { badge: '/button?repo=you/your-repo&count=12k', h: 30, title: 'Star button', body: 'The repo header you know from GitHub: name, gold star and count, ready for your README.' },
  { badge: '/badge/stars-12k-gold?icon=star', h: 22, title: 'Milestone sparkles', body: 'Stars earn a sparkle at 1k, 10k and 100k. Add ?animate and they twinkle.' },
  { badge: '/badge/stars-2.4k-gold?icon=star&delta=%2B120%2Fwk', h: 22, title: 'Weekly trend', body: '?trend adds the stars gained this week on your own repos, so visitors see the project is alive.' },
  { badge: `/github/repo/${DEMO}`, h: 22, title: 'Repo card', body: 'Stars, forks and language in one chip instead of a row of three badges.' },
  { badge: '/badge/build-running-yellow?icon=dot&animate', h: 22, title: 'Live builds', body: 'Workflow badges pulse while a run is in progress, then settle on passing or failing.' },
  { badge: '/badge/deploy-live-green?icon=dot&style=outline', h: 22, title: 'Follows dark mode', body: 'Every style ships light and dark colors and switches with the reader’s theme.' },
]

const PAGE_CSS = /* css */ `
  /* Hero */
  .hero { display: grid; gap: 48px; align-items: center; padding: 64px 0 48px; }
  @media (min-width: 1024px) { .hero { grid-template-columns: 1fr 1.05fr; padding: 96px 0 56px; } }
  .hero-copy { min-width: 0; }
  .pill { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 16px; padding: 4px 12px; border: 1px solid var(--line);
    border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 14px; }
  .pill svg { color: var(--accent); width: 14px; height: 14px; }
  .hero h1 { margin: 0; font-size: clamp(36px, 5.2vw, 50px); font-weight: 700; line-height: 1.1; letter-spacing: -0.025em; }
  .lead { margin: 20px 0 0; max-width: 36rem; color: var(--muted); font-size: 18px; line-height: 1.6; }
  .actions { margin-top: 32px; display: grid; gap: 12px; width: fit-content; max-width: 100%; }
  .buttons { display: flex; flex-wrap: wrap; gap: 12px; }
  .actions .buttons .btn { flex: 1 1 auto; justify-content: center; }
  .snippet { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .snippet .codebox { flex: 1; min-width: 0; }
  /* One-line copy fields are white like inputs (GitHub's clone-URL box); multi-line code stays grey */
  .snippet pre { padding: 12px 48px 12px 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: var(--field-bg); border-color: var(--input); }
  .snippet .copy-icon { top: 50%; transform: translateY(-50%); }
  .snippet pre .k { color: var(--muted); }
  .snippet pre .u { color: var(--accent); }

  .readme { border: 1px solid var(--line); border-radius: 16px; background: var(--panel); overflow: hidden; min-width: 0; }
  .readme-bar { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-bottom: 1px solid var(--line);
    font-size: 13px; font-weight: 600; color: var(--muted); }
  .readme-bar .dots { display: inline-flex; gap: 6px; margin-right: 6px; }
  .readme-bar .dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--line); display: block; }
  .readme-body { padding: 20px 24px 24px; }
  .readme-body h3 { margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--line); font-size: 24px; letter-spacing: -0.01em; }
  .readme-title { display: flex; align-items: baseline; gap: 6px; font-weight: 400; }
  .readme-title a { color: var(--accent); text-decoration: none; }
  .readme-title a:last-child { font-weight: 600; }
  .readme-title a:hover { text-decoration: underline; }
  .readme-title span { color: var(--muted); }
  .badge-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .badge-row + .badge-row { margin-top: 10px; }
  .badge-row img { height: 22px; display: block; }
  .badge-row img.tall { height: 30px; }
  .readme-body p { margin: 14px 0 0; color: var(--muted); font-size: 14px; }

  /* Stats strip: 1px gaps over the border color make the dividers */
  .stats { list-style: none; margin: 0 0 80px; padding: 0; display: grid; gap: 1px; overflow: hidden; border: 1px solid var(--line);
    border-radius: 16px; background: var(--line); }
  @media (min-width: 640px) { .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 1024px) { .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  .stats li { background: var(--panel); padding: 20px; }
  .stats svg { color: var(--accent); }
  .stats b { display: block; margin-top: 12px; font-size: 24px; letter-spacing: -0.02em; }
  .stats span { display: block; margin-top: 4px; color: var(--muted); font-size: 14px; }

  section.block { padding-bottom: 80px; scroll-margin-top: 72px; }

  /* Builder */
  .builder-page { padding-top: 48px; }
  .builder-page .sh h1 { margin: 4px 0 0; font-size: clamp(28px, 4vw, 36px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; }
  .builder { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 16px; align-items: start; }
  .builder > form { position: sticky; top: 72px; }
  @media (max-width: 900px) { .builder { grid-template-columns: minmax(0, 1fr); } .builder > form { position: static; } }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 20px; min-width: 0; }
  .step { margin: 0 0 10px; font-size: 13px; font-weight: 600; color: var(--muted); }
  .step b { color: var(--accent); font-weight: 600; margin-right: 6px; font-variant-numeric: tabular-nums; }
  /* Form controls, shadcn/ui style (Input, Label, Select, Switch) */
  .builder { --ring: color-mix(in oklch, var(--accent) 30%, transparent); }
  .field { display: grid; gap: 8px; margin-top: 16px; min-width: 0; }
  label, .label { display: block; margin: 0; font-size: 14px; font-weight: 500; line-height: 1; color: var(--ink); }
  input, select, .dd-btn { width: 100%; min-width: 0; height: 36px; padding: 4px 12px; border: 1px solid var(--input); border-radius: 8px;
    background: var(--field-bg); color: var(--ink); font: inherit; font-size: 14px; box-shadow: 0 1px 2px #0000000d;
    transition: border-color .15s, box-shadow .15s; }
  input::placeholder { color: var(--faint); }
  input:focus, select:focus, .dd-btn:focus-visible, .dd.open .dd-btn { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--ring); }

  /* Select: trigger + listbox, built by the script over a hidden native select */
  .dd { position: relative; }
  .dd select { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
  .dd-btn { display: flex; align-items: center; gap: 8px; padding: 4px 10px 4px 12px; text-align: left; cursor: pointer; }
  .dd-btn > span:not(.sw):not(.ico) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dd-btn > svg, .dd-opt > svg:first-child { flex: none; width: 16px; height: 16px; color: var(--muted); }
  .dd-btn > svg:last-child { opacity: .5; color: var(--ink); }
  .dd-list { position: absolute; z-index: 30; top: calc(100% + 4px); left: 0; min-width: 100%; width: max-content; max-width: min(320px, calc(100vw - 32px));
    max-height: min(360px, 60vh); overflow-y: auto; overscroll-behavior: contain; margin: 0; padding: 4px; list-style: none;
    background: var(--popover); color: var(--ink); border: 1px solid var(--line); border-radius: 8px;
    box-shadow: 0 4px 6px -1px #0000001a, 0 2px 4px -2px #0000001a;
    opacity: 0; transform: translateY(-8px) scale(.95); transform-origin: top left; visibility: hidden; pointer-events: none;
    transition: opacity .15s, transform .15s, visibility 0s .15s; }
  .dd.open .dd-list { opacity: 1; transform: none; visibility: visible; pointer-events: auto; transition: opacity .15s, transform .15s; }
  .dd-list { scrollbar-width: none; -ms-overflow-style: none; } /* still scrolls; no visible bar */
  .dd-list::-webkit-scrollbar { display: none; }
  .dd-list:focus-visible { outline: none; } /* the highlighted item shows focus */
  .dd-label { padding: 6px 8px; font-size: 12px; color: var(--muted); }
  .dd-sep { height: 1px; margin: 4px -4px; background: var(--line); }
  .dd-opt { position: relative; display: flex; align-items: center; gap: 8px; padding: 6px 32px 6px 8px; border-radius: 4px;
    font-size: 14px; line-height: 20px; cursor: default; user-select: none; }
  .dd-opt > span:not(.sw):not(.ico) { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dd-opt.active { background: var(--item); }
  .dd-opt.active > svg:first-child { color: var(--ink); }
  .dd-opt .ck { position: absolute; right: 8px; width: 14px; height: 14px; opacity: 0; }
  .dd-opt[aria-selected="true"] .ck { opacity: 1; }

  .row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
  .group-h { display: flex; align-items: center; gap: 10px; margin: 24px 0 0; font-size: 12px; font-weight: 600; letter-spacing: .04em;
    text-transform: uppercase; color: var(--faint); }
  .group-h::after { content: ""; flex: 1; height: 1px; background: var(--line); }
  .sw { flex: none; width: 14px; height: 14px; border-radius: 4px; box-shadow: inset 0 0 0 1px #0000001f; }
  .sw.auto { background: linear-gradient(135deg, var(--bg) 0 50%, var(--muted) 50% 100%); }
  .sw.custom { background: conic-gradient(#e5484d, #f5d90a, #30a46c, #0091ff, #8e4ec6, #e5484d); }
  .ico { flex: none; width: 16px; height: 16px; background: currentColor; -webkit-mask: var(--m) center / contain no-repeat; mask: var(--m) center / contain no-repeat; }
  .ico.none { background: none; border: 1.5px dashed var(--faint); border-radius: 4px; -webkit-mask: none; mask: none; }
  .dd-btn > .ico, .dd-opt > .ico { color: var(--muted); }
  .dd-opt.active > .ico { color: var(--ink); }
  .hex { display: flex; gap: 8px; }
  .hex input[type="color"] { flex: none; width: 36px; height: 36px; padding: 3px; cursor: pointer; }
  .hex input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
  .hex input[type="color"]::-webkit-color-swatch { border: 0; border-radius: 5px; }
  .hex #o-hex { font-family: "Geist Mono", ui-monospace, monospace; text-transform: lowercase; }
  /* Icon combobox: search box on top of the list */
  .cb .dd-list { width: min(320px, calc(100vw - 32px)); padding: 0; overflow: hidden; display: flex; flex-direction: column; max-height: none; }
  .cb-search { display: flex; align-items: center; gap: 8px; padding: 0 12px; border-bottom: 1px solid var(--line); color: var(--muted); }
  .cb-search input { height: 40px; border: 0; box-shadow: none; background: none; padding: 0; font-size: 14px; }
  .cb-search input:focus { box-shadow: none; }
  .cb-items { list-style: none; margin: 0; padding: 4px; max-height: min(300px, 50vh); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  .cb-items::-webkit-scrollbar { display: none; }
  .cb-empty { padding: 20px 8px; text-align: center; font-size: 14px; color: var(--muted); }
  .cb-foot { padding: 8px 12px; border-top: 1px solid var(--line); font-size: 12px; color: var(--faint); }
  .cb-foot a { color: inherit; }
  .row .field { margin-top: 16px; }
  .toggles { display: grid; gap: 10px; margin-top: 20px; }
  .toggle { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; margin: 0; line-height: 1.4;
    border: 1px solid var(--input); border-radius: 10px; background: var(--field-bg); box-shadow: 0 1px 2px #0000000d; cursor: pointer; }
  .toggle > span { display: grid; gap: 2px; }
  .toggle small { color: var(--muted); font-size: 13px; font-weight: 400; }
  .toggle input { width: 32px; height: 18px; flex: none; appearance: none; padding: 0; border: 1px solid transparent; border-radius: 999px;
    background: var(--input); position: relative; cursor: pointer; box-shadow: 0 1px 2px #0000000d; transition: background .15s; }
  .toggle input::after { content: ""; position: absolute; top: 0; left: 0; width: 16px; height: 16px; border-radius: 50%;
    background: var(--knob); transition: transform .15s; }
  .toggle input:checked { background: var(--accent); }
  .toggle input:checked::after { transform: translateX(14px); background: var(--accent-ink); }

  .stage { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-radius: 12px; overflow: hidden; border: 1px solid var(--line); }
  .stage > div { min-height: 124px; display: grid; place-items: center; padding: 30px 16px 20px; position: relative; min-width: 0; }
  .stage span { position: absolute; top: 10px; left: 12px; font-size: 11px; font-weight: 500; letter-spacing: .04em; text-transform: uppercase; }
  .tile-light { background: #ffffff; } .tile-light span { color: #8a8a8a; }
  .tile-dark { background: #0d1117; } .tile-dark span { color: #5c636c; }
  .stage img { height: 32px; width: auto; max-width: 100%; }

  .styles { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
  .style { border: 1px solid var(--line); background: var(--field); color: var(--ink); border-radius: 10px; padding: 12px 8px 10px;
    cursor: pointer; font: inherit; display: grid; gap: 8px; justify-items: center; min-width: 0; transition: border-color .15s, background .15s; }
  .style:hover { background: var(--hover); }
  .style[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); }
  .style img { max-width: 100%; height: 22px; width: auto; }
  .style b { font-size: 13px; font-weight: 500; }

  .bar { display: flex; align-items: center; justify-content: space-between; gap: 10px 12px; flex-wrap: wrap; margin: 24px 0 10px; }
  .bar .step { margin: 0; }
  .bar small { font-weight: 400; }
  .md-head .tabs button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
  .md-head .tabs svg { width: 14px; height: 14px; }
  .out .codebox pre { padding-right: 48px; background: var(--field-bg); border-color: var(--input); }

  /* README mockup: fixed GitHub colors, independent of the page theme */
  .md { border: 1px solid; border-radius: 10px; overflow: hidden;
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

  /* Features */
  .features { display: grid; gap: 16px; }
  @media (min-width: 640px) { .features { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 1024px) { .features { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  .feature { border: 1px solid var(--line); border-radius: 16px; background: var(--panel); padding: 24px; transition: border-color .15s, background .15s; }
  .feature:hover { border-color: color-mix(in oklch, var(--accent) 50%, transparent); background: var(--hover); }
  .feature .shot { display: flex; align-items: center; min-height: 46px; padding: 8px 10px; margin-bottom: 16px; border: 1px solid var(--line);
    border-radius: 10px; background: var(--bg); width: fit-content; max-width: 100%; }
  .feature .shot img { display: block; max-width: 100%; }
  .feature h3 { margin: 0; font-size: 16px; font-weight: 600; }
  .feature p { margin: 8px 0 0; color: var(--muted); font-size: 14px; }

  /* Credits */
  .thanks { position: relative; display: grid; gap: 28px 48px; align-items: center; border: 1px solid var(--line); border-radius: 16px;
    background: radial-gradient(120% 90% at 0% 0%, var(--accent-soft), transparent 55%), var(--panel); padding: 36px; overflow: hidden;
    grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 900px) { .thanks { grid-template-columns: minmax(0, 1.35fr) minmax(300px, 1fr); } }
  .support { display: grid; gap: 12px; border: 1px solid var(--line); border-radius: 14px; background: var(--bg); padding: 20px;
    box-shadow: 0 1px 2px rgb(0 0 0 / .04), 0 8px 24px -12px rgb(0 0 0 / .12); }
  .support-head { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 4px; }
  .support-logo { flex: none; width: 44px; height: 44px; border-radius: 11px; }
  .support h3 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .thanks .support p { margin: 4px 0 0; font-size: 13.5px; line-height: 1.5; }
  .support .btn { justify-content: center; width: 100%; min-width: 0; }
  .support .btn > svg, .support .btn > img { flex: none; }
  .support .btn.sponsor { height: 42px; font-weight: 600; color: #fff; border-color: transparent; background: #e5484d; }
  .support .btn.sponsor svg { color: #fff; }
  .support .btn.sponsor:hover { background: #d93d42; }
  .support-links { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
  .thanks .side { display: grid; gap: 14px; }
  .thanks .eyebrow { margin: 0; font-size: 14px; font-weight: 500; color: var(--accent); }
  .thanks h2 { margin: 4px 0 0; font-size: clamp(22px, 3vw, 26px); font-weight: 700; letter-spacing: -0.025em; line-height: 1.25; }
  .thanks h2 a { color: var(--accent); text-decoration: none; }
  .shields-name { display: inline-flex; align-items: center; gap: 8px; vertical-align: bottom; }
  .shields-name .shields-logo { width: .95em; height: .95em; border-radius: 22%; }
  .btn.sponsor { border-color: color-mix(in oklch, #e5484d 35%, var(--line)); }
  .btn.sponsor svg { color: #e5484d; transition: transform .2s; }
  .btn.sponsor:hover { background: color-mix(in oklch, #e5484d 8%, var(--panel)); }
  .btn.sponsor:hover svg { transform: scale(1.15); }
  .thanks h2 a:hover { text-decoration: underline; }
  .thanks p { color: var(--muted); font-size: 15px; margin: 10px 0 0; max-width: 64ch; }
  .lend { border: 1px solid var(--line); border-radius: 12px; background: var(--bg); padding: 20px; }
  .lend h3 { margin: 0; font-size: 16px; font-weight: 600; }
  .lend p { font-size: 14px; }
  .lend .btn { margin-top: 16px; }

  /* Phones: centred hero like the neramjs site, roomier touch targets */
  @media (max-width: 639px) {
    /* Tab switches span the panel on phones instead of wrapping under their label */
    .bar .tabs { display: flex; width: 100%; }
    .bar .tabs button { flex: 1; padding-top: 6px; padding-bottom: 6px; }
    .hero { padding-top: 40px; }
    .hero-copy { text-align: center; }
    .lead { margin-left: auto; margin-right: auto; font-size: 17px; }
    .actions { width: 100%; }
    .buttons { display: grid; grid-template-columns: 1fr 1fr; }
    .buttons .btn { white-space: nowrap; padding-left: 12px; padding-right: 12px; }
    .actions .buttons .btn.primary { grid-column: 1 / -1; }
    .snippet { text-align: left; }
    .stats li { text-align: center; }
    .feature { text-align: center; }
    .feature .shot { margin-left: auto; margin-right: auto; }
    .thanks { padding: 20px; text-align: center; }
    .support, .lend { text-align: left; }
    .support { padding: 16px; }
    .support-links { grid-template-columns: minmax(0, 1fr); }
    .support .btn { white-space: nowrap; padding-left: 10px; padding-right: 10px; }
    .thanks p { margin-left: auto; margin-right: auto; }
    .panel { padding: 16px; }
    input, select, .dd-btn, .dd-opt { font-size: 16px; } /* stops iOS zooming into fields */
    .dd-opt { padding: 10px 32px 10px 8px; }
    input, .dd-btn { height: 40px; }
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
  }
`


// Icons shown next to each choice in the builder's selects (Lucide, ISC).
const OPTION_ICONS: Record<string, Glyph> = {
  'github/button': { mode: 'stroke', body: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M7 6h.01"/>' },
  'github/star': { mode: 'stroke', body: '<rect width="20" height="12" x="2" y="6" rx="3"/><path d="M14 6v12"/>' },
  'github/stars': { mode: 'stroke', body: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/>' },
  'github/repo': { mode: 'stroke', body: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>' },
  'github/forks': ICONS.fork,
  'github/release': ICONS.tag,
  'github/license': ICONS.scale,
  'github/last-commit': ICONS.history,
  'github/contributors': ICONS.users,
  'github/actions': { mode: 'stroke', body: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>' },
  'npm/v': ICONS.package,
  'npm/dm': ICONS.download,
  'npm/dw': ICONS.download,
  'npm/types': { mode: 'stroke', body: '<path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/>' },
  'npm/node': { mode: 'stroke', body: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>' },
  'static': { mode: 'stroke', body: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>' },
  'endpoint': { mode: 'stroke', body: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>' },
}
function svgOf(g: Glyph): string {
  const paint = g.mode === 'stroke' ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'
  return `<svg viewBox="0 0 24 24" ${paint} aria-hidden="true">${g.body}</svg>`
}
/** Icon markup per select value, for the dropdown script. "<" escaped so it is safe inside <script>. */
const DD_ICONS = JSON.stringify({
  ...Object.fromEntries(Object.entries(OPTION_ICONS).map(([k, g]) => ['source:' + k, svgOf(g)])),
}).replace(/</g, '\\u003c')

// The color dropdown: named colors in groups, plus a few brand colors and a custom picker.
const COLOR_GROUPS: { label: string; colors: [value: string, name: string][] }[] = [
  {
    label: 'Status',
    colors: [['brightgreen', 'Bright green'], ['green', 'Green'], ['yellowgreen', 'Yellow green'], ['yellow', 'Yellow'], ['orange', 'Orange'], ['red', 'Red']],
  },
  {
    label: 'Colors',
    colors: [['blue', 'Blue'], ['sky', 'Sky'], ['cyan', 'Cyan'], ['teal', 'Teal'], ['emerald', 'Emerald'], ['lime', 'Lime'], ['gold', 'Gold'],
      ['amber', 'Amber'], ['rose', 'Rose'], ['pink', 'Pink'], ['fuchsia', 'Fuchsia'], ['purple', 'Purple'], ['violet', 'Violet'], ['indigo', 'Indigo'], ['brown', 'Brown']],
  },
  { label: 'Neutral', colors: [['slate', 'Slate'], ['grey', 'Grey'], ['lightgrey', 'Light grey'], ['black', 'Black']] },
  {
    label: 'Brands',
    colors: [['24292f', 'GitHub'], ['cb3837', 'npm'], ['3178c6', 'TypeScript'], ['f7df1e', 'JavaScript'], ['61dafb', 'React'],
      ['3776ab', 'Python'], ['dea584', 'Rust'], ['00add8', 'Go'], ['ff3e00', 'Svelte'], ['42b883', 'Vue']],
  },
]
const swatch = (v: string) => (/^[0-9a-f]{6}$/.test(v) ? '#' + v : NAMED_COLORS[v])
const COLOR_OPTIONS =
  '<option value="">Auto</option>' +
  COLOR_GROUPS.map((g) => `<optgroup label="${g.label}">${g.colors.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</optgroup>`).join('') +
  '<optgroup label="Your own"><option value="custom">Custom…</option></optgroup>'
const COLOR_HEX = JSON.stringify(Object.fromEntries(COLOR_GROUPS.flatMap((g) => g.colors.map(([v]) => [v, swatch(v)]))))

// Shown in the icon picker before you type.
const POPULAR_ICONS = ['rocket-01', 'fire', 'sparkles', 'zap', 'checkmark-circle-02', 'favourite', 'thumbs-up', 'award-01', 'crown',
  'code', 'terminal', 'bug-01', 'test-tube', 'shield-01', 'license', 'book-open-01', 'download-04', 'package', 'git-branch',
  'git-pull-request', 'github', 'npm', 'typescript-01', 'react', 'python', 'database-01', 'cloud', 'globe-02', 'coffee-01', 'discord']

export function homePage({ lending = false }: { lending?: boolean } = {}): string {
  const stat = (s: (typeof stats)[number]) => `<li>${s.icon}<b>${s.value}</b><span>${s.label}</span></li>`
  const feature = (f: (typeof features)[number]) =>
    `<article class="feature"><div class="shot"><img src="${f.badge.replace(/&/g, '&amp;')}" alt="${f.title} example" height="${f.h}" loading="lazy"></div><h3>${f.title}</h3><p>${f.body}</p></article>`

  return (
    head(
      'Badgely.dev: modern README badges',
      'Modern SVG badges for your README. Light and dark aware, with a GitHub-style star button, icons, milestones and trends.',
      PAGE_CSS,
    ) +
    /* html */ `
<body>
${topbar('home')}
<main>
<div class="wrap">
  <section class="hero">
    <div class="hero-copy">
      <p class="pill">${ICON_STAR}<span>Open-source README badges</span></p>
      <h1>Badges that fit your README. <span class="accent">One URL.</span></h1>
      <p class="lead">A GitHub-style star button and stats chips with real icons, in five styles that follow your reader’s light or dark theme. Free, with no sign-up and no API key.</p>
      <div class="actions">
        <div class="buttons">
          <a class="btn primary" href="/builder">Build a badge ${ICON_ARROW}</a>
          <a class="btn" href="/docs">${ICON_BOOK} Docs</a>
          <a class="btn" href="${REPO_URL}" target="_blank" rel="noreferrer noopener">${ICON_GITHUB} GitHub</a>
        </div>
        <div class="snippet">
          <div class="codebox">
            <pre id="hero-snippet"><span class="k">![stars](</span><span class="u">https://badgely.dev/github/button/you/repo</span><span class="k">)</span></pre>
            <button type="button" class="copy-icon" data-copy="hero-snippet" aria-label="Copy snippet">${ICON_COPY}</button>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="readme" aria-label="Example README">
        <div class="readme-bar"><span class="dots"><i></i><i></i><i></i></span>README.md</div>
        <div class="readme-body">
          <h3 class="readme-title"><a href="https://github.com/badges" target="_blank" rel="noreferrer noopener">badges</a><span>/</span><a href="https://github.com/badges/shields" target="_blank" rel="noreferrer noopener">shields</a></h3>
          <div class="badge-row"><img class="tall" src="/github/button/${DEMO}?animate" alt="Star button"></div>
          <div class="badge-row">
            <img src="/github/stars/${DEMO}?animate" alt="Stars">
            <img src="/github/repo/${DEMO}" alt="Repo card">
            <img src="/npm/v/badge-maker" alt="npm version">
          </div>
          <div class="badge-row">
            <img src="/npm/dm/badge-maker?style=mono" alt="Downloads">
            <img src="/github/license/${DEMO}?style=neon" alt="License">
            <img src="/badge/build-passing-green?icon=check&amp;style=solid" alt="Build passing">
          </div>
          <p>Live badges, rendered by this server. Switch your system to dark mode and watch them follow.</p>
        </div>
      </div>
    </div>
  </section>

  <ul class="stats" aria-label="At a glance">${stats.map(stat).join('')}</ul>

  <section class="block" id="features" aria-labelledby="features-heading">
    <div class="sh">
      <div><p>What you get</p><h2 id="features-heading">Small touches that make a README feel alive</h2></div>
    </div>
    <div class="features">${features.map(feature).join('')}</div>
  </section>

  <section class="block" id="thanks" aria-labelledby="thanks-heading">
    <div class="thanks">
      <div>
        <p class="eyebrow">Credits</p>
        <h2 id="thanks-heading">Built by a fan of <a class="shields-name" href="${SHIELDS_URL}" target="_blank" rel="noreferrer noopener">${ICON_SHIELDS}Shields.io</a></h2>
        <p>Shields has served the badges on most open-source READMEs for over a decade, and Badgely.dev stands on its shoulders.
        Our routes, endpoint format, caching and GitHub token pool follow its open-source code, used under the Apache License 2.0;
        the look is our own. Need a badge we don’t have? Shields almost certainly does.</p>
      </div>
      <div class="side">
        <div class="support">
          <div class="support-head">
            <img class="support-logo" src="${SHIELDS_LOGO}" alt="" width="44" height="44" loading="lazy" decoding="async">
            <div>
              <h3>Support Shields.io</h3>
              <p>Run by volunteers and funded by its community. If Badgely.dev helps you, consider sponsoring them.</p>
            </div>
          </div>
          <a class="btn sponsor" href="${SHIELDS_SPONSOR}" target="_blank" rel="noreferrer noopener">${ICON_HEART} Sponsor Shields</a>
          <div class="support-links">
            <a class="btn" href="${SHIELDS_URL}" target="_blank" rel="noreferrer noopener">${ICON_SHIELDS} shields.io</a>
            <a class="btn" href="${SHIELDS_REPO}" target="_blank" rel="noreferrer noopener">${ICON_GITHUB} badges/shields</a>
          </div>
        </div>
        ${
          lending
            ? `<div class="lend">
          <h3>Lend a token, keep badges fast</h3>
          <p>Like on Shields, sign in with GitHub to add a read-only token to the pool that serves GitHub badges.
          No permissions, at most 75% of its hourly quota, revoke any time.</p>
          <a class="btn primary" href="/github-auth">${ICON_GITHUB} Lend my token</a>
        </div>`
            : ''
        }
      </div>
    </div>
  </section>
</div>
</main>
${siteFooter()}

<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  // Old links to the builder pointed at /#build: send them to its own page.
  if (location.hash === '#build') location.replace('/builder');
  // Copy buttons: copy the text of the element named in data-copy, then show a tick.
  var TICK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var original = btn.innerHTML;
    btn.onclick = function () {
      navigator.clipboard.writeText($(btn.getAttribute('data-copy')).textContent).then(function () {
        btn.innerHTML = TICK; btn.setAttribute('aria-label', 'Copied');
        setTimeout(function () { btn.innerHTML = original; btn.setAttribute('aria-label', 'Copy snippet'); }, 1400);
      });
    };
  });

})();
${TOPBAR_SCRIPT}
</script>
</body>
</html>`
  )
}

/** The badge builder, on its own page. */
export function builderPage(): string {
  return (
    head('Builder · Badgely.dev', 'Pick a badge, choose a look, preview it in a README and copy the snippet.', PAGE_CSS) +
    /* html */ `
<body>
${topbar('builder')}
<main>
<div class="wrap">
  <section class="block builder-page" id="build" aria-labelledby="build-heading">
    <div class="sh">
      <div><p>Builder</p><h1 id="build-heading">Make your badge in a minute</h1></div>
      <a href="/docs#options">All options ${ICON_ARROW}</a>
    </div>

    <div class="builder">
      <form class="panel" id="form" autocomplete="off">
        <p class="step"><b>1</b>Pick a badge</p>
        <div class="dd"><select id="source" aria-label="Badge" tabindex="-1">
          <optgroup label="GitHub">
            <option value="github/button">Star button (repo header)</option>
            <option value="github/star">Star on GitHub button</option>
            <option value="github/stars">Stars</option>
            <option value="github/repo">Repo card</option>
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
        </select></div>

        <div data-for="github">
          <div class="row">
            <div class="field"><label for="g-owner">Owner</label><input id="g-owner" value="badges"></div>
            <div class="field"><label for="g-repo">Repo</label><input id="g-repo" value="shields"></div>
          </div>
          <div data-for="github/actions" class="field hidden">
            <label for="g-workflow">Workflow file</label><input id="g-workflow" value="test-main.yml">
          </div>
        </div>
        <div data-for="npm" class="field hidden">
          <label for="n-pkg">Package</label><input id="n-pkg" value="badge-maker">
        </div>
        <div data-for="static" class="hidden">
          <div class="row">
            <div class="field"><label for="s-label">Label</label><input id="s-label" value="made with"></div>
            <div class="field"><label for="s-message">Value</label><input id="s-message" value="love"></div>
          </div>
        </div>
        <div data-for="endpoint" class="field hidden">
          <label for="e-url">JSON URL (https)</label><input id="e-url" placeholder="https://example.com/badge.json">
        </div>

        <div class="group-h"><span>Customize</span></div>
        <div class="field">
          <label id="o-icon-label">Icon</label>
          <div class="dd cb" id="icon-cb">
            <input type="hidden" id="o-icon" value="">
          </div>
        </div>
        <div class="row">
          <div class="field"><label for="o-color">Color</label>
            <div class="dd"><select id="o-color" tabindex="-1">${COLOR_OPTIONS}</select></div>
          </div>
          <div class="field"><label for="o-label">Label</label><input id="o-label" placeholder="auto"></div>
        </div>
        <div class="field custom-color hidden" id="custom-color">
          <label for="o-hex">Custom color</label>
          <div class="hex"><input type="color" id="o-pick" value="#16a34a" aria-label="Pick a color"><input id="o-hex" value="16a34a" spellcheck="false" aria-label="Hex color"></div>
        </div>

        <div class="toggles">
          <label class="toggle" data-for="github/stars">
            <span>Weekly trend<small>Adds a “+N/wk” chip on repos you own</small></span><input type="checkbox" id="t-trend">
          </label>
          <label class="toggle">
            <span>Animate<small>Twinkling stars, pulsing builds</small></span><input type="checkbox" id="t-animate">
          </label>
        </div>
      </form>

      <div class="panel">
        <p class="step"><b>2</b>Choose a look</p>
        <div class="stage">
          <div class="tile-light"><span>Light</span><img id="pv-light" alt=""></div>
          <div class="tile-dark"><span>Dark</span><img id="pv-dark" alt=""></div>
        </div>
        <div class="styles" id="styles"></div>

        <div class="bar md-head">
          <p class="step"><b>3</b>Preview in a README <small>· tap text to edit</small></p>
          <div class="tabs" role="tablist" aria-label="README theme">
            <button type="button" role="tab" data-md="light" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2.5v1.6M12 19.9v1.6M2.5 12h1.6M19.9 12h1.6M5.3 5.3l1.1 1.1M17.6 17.6l1.1 1.1M5.3 18.7l1.1-1.1M17.6 6.4l1.1-1.1"/></svg>Light</button>
            <button type="button" role="tab" data-md="dark" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.9 14.6A8.6 8.6 0 0 1 9.4 3.1a.6.6 0 0 0-.8-.7A9.8 9.8 0 1 0 21.6 15.4a.6.6 0 0 0-.7-.8Z"/></svg>Dark</button>
          </div>
        </div>
        <article class="md light" id="md">
          <header>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h12"/></svg>
            README
          </header>
          <div class="md-body">
            <h1 id="md-title" contenteditable="true" spellcheck="false">shields</h1>
            <p class="md-badges" id="md-badges"></p>
            <p id="md-text" contenteditable="true" spellcheck="false">Concise, consistent and legible badges in SVG and raster format. Write your own description here to see how the badges sit next to it.</p>
            <h2 contenteditable="true" spellcheck="false">Getting started</h2>
            <pre id="md-code" contenteditable="true" spellcheck="false">npm install shields</pre>
          </div>
        </article>

        <div class="out">
          <div class="bar">
            <p class="step"><b>4</b>Paste it</p>
            <div class="tabs" role="tablist" aria-label="Snippet format">
              <button type="button" role="tab" data-fmt="md" aria-selected="true">Markdown</button>
              <button type="button" role="tab" data-fmt="html" aria-selected="false">HTML</button>
              <button type="button" role="tab" data-fmt="url" aria-selected="false">URL</button>
            </div>
          </div>
          <div class="codebox">
            <pre id="out"></pre>
            <button type="button" class="copy-icon" id="copy" data-copy="out" aria-label="Copy snippet">${ICON_COPY}</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</div>
</main>
${siteFooter()}

<script>
(function () {
  var STYLES = ['soft', 'solid', 'mono', 'outline', 'neon'];
  var $ = function (id) { return document.getElementById(id); };
  var state = { style: 'soft', fmt: 'md', md: 'light' };
  var edited = {};
  var origin = location.origin;

  function img(src, alt) { var i = document.createElement('img'); i.src = src; i.alt = alt; return i; }
  function val(id) { return $(id).value.trim(); }
  function esc(s) { return encodeURIComponent(s.replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_')); }

  function path() {
    var src = val('source');
    if (src === 'static') {
      var l = val('s-label'), m = val('s-message') || 'value', c = colorValue() || 'blue';
      return '/badge/' + (l ? esc(l) + '-' : '') + esc(m) + '-' + encodeURIComponent(c);
    }
    if (src === 'endpoint') return '/endpoint?url=' + encodeURIComponent(val('e-url'));
    if (src.indexOf('github/') === 0) {
      var p = '/' + src + '/' + encodeURIComponent(val('g-owner')) + '/' + encodeURIComponent(val('g-repo'));
      if (src === 'github/actions') p += '/' + encodeURIComponent(val('g-workflow'));
      return p;
    }
    return '/' + src + '/' + val('n-pkg');
  }

  // The chosen color: a name, a hex without "#", or "" for the badge's own color.
  function colorValue() {
    var v = $('o-color').value;
    if (v !== 'custom') return v;
    var hex = val('o-hex').replace(/^#/, '').toLowerCase();
    return /^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex) ? hex : '';
  }

  // The star buttons have their own look: no style picker or ?style=.
  function isButton(src) { return src === 'github/button' || src === 'github/star'; }

  function url(style, theme) {
    var p = path(), params = [];
    if (style && style !== 'soft' && !isButton(val('source'))) params.push('style=' + style);
    if (theme) params.push('theme=' + theme);
    if (val('source') === 'github/stars' && $('t-trend').checked) params.push('trend');
    if ($('t-animate').checked) params.push('animate');
    if ($('o-icon').value) params.push('icon=' + encodeURIComponent($('o-icon').value));
    if (colorValue() && val('source') !== 'static') params.push('color=' + encodeURIComponent(colorValue()));
    if (val('o-label')) params.push('label=' + encodeURIComponent(val('o-label')));
    if (!params.length) return origin + p;
    return origin + p + (p.indexOf('?') === -1 ? '?' : '&') + params.join('&');
  }

  function altText() { var s = $('source'); return s.options[s.selectedIndex].text; }

  // README mockup: the chosen badge plus two static companions, in the mockup's theme.
  function renderReadme(src) {
    var theme = state.md;
    var look = isButton(src) ? 'soft' : state.style;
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
    if (!edited['md-code']) $('md-code').textContent = 'npm install ' + (src.indexOf('npm/') === 0 ? val('n-pkg') : (name || 'my-project').toLowerCase().replace(/[^a-z0-9._@\\/-]+/g, '-'));
  }

  function render() {
    var src = val('source');
    $('custom-color').classList.toggle('hidden', $('o-color').value !== 'custom');
    document.querySelectorAll('[data-for]').forEach(function (el) {
      var k = el.getAttribute('data-for');
      var show = k === src || (k === 'github' && src.indexOf('github/') === 0) || (k === 'npm' && src.indexOf('npm/') === 0);
      el.classList.toggle('hidden', !show);
    });
    $('pv-light').src = url(state.style, 'light');
    $('pv-dark').src = url(state.style, 'dark');
    $('pv-light').alt = $('pv-dark').alt = altText();
    document.querySelectorAll('.style img').forEach(function (i) { i.src = url(i.getAttribute('data-style')); });
    // The star buttons have one look, so the style picker doesn't apply to it.
    $('styles').classList.toggle('hidden', isButton(src));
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

  // Copy buttons: copy the text of the element named in data-copy, then show a tick.
  var TICK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var original = btn.innerHTML;
    btn.onclick = function () {
      navigator.clipboard.writeText($(btn.getAttribute('data-copy')).textContent).then(function () {
        btn.innerHTML = TICK; btn.setAttribute('aria-label', 'Copied');
        setTimeout(function () { btn.innerHTML = original; btn.setAttribute('aria-label', 'Copy snippet'); }, 1400);
      });
    };
  });

  // Custom dropdowns: a button plus a listbox, kept in sync with the hidden select.
  var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var CHECK = '<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var DD_ICONS = ${DD_ICONS};
  var COLOR_HEX = ${COLOR_HEX};
  function iconFor(sel, o) {
    if (sel.id === 'o-color') {
      if (!o.value) return '<span class="sw auto"></span>';
      if (o.value === 'custom') return '<span class="sw custom"></span>';
      return '<span class="sw" style="background:' + COLOR_HEX[o.value] + '"></span>';
    }
    return DD_ICONS[sel.id + ':' + o.value] || DD_ICONS[sel.id + ':' + o.text] || '';
  }
  var openDd = null;
  document.querySelectorAll('.dd:not(.cb)').forEach(function (dd, n) {
    var sel = dd.querySelector('select');
    var label = document.querySelector('label[for="' + sel.id + '"]');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var name = sel.getAttribute('aria-label') || (label ? label.textContent : 'Choose');
    if (label) label.htmlFor = '';
    sel.setAttribute('aria-hidden', 'true');
    var list = document.createElement('ul');
    list.className = 'dd-list'; list.setAttribute('role', 'listbox'); list.id = 'dd-' + n; list.tabIndex = -1;
    btn.setAttribute('aria-controls', list.id);
    var items = [];
    Array.prototype.forEach.call(sel.children, function (node) {
      var opts = node.tagName === 'OPTGROUP' ? node.children : [node];
      if (node.tagName === 'OPTGROUP') {
        if (list.children.length) {
          var sep = document.createElement('li'); sep.className = 'dd-sep'; sep.setAttribute('role', 'separator'); list.appendChild(sep);
        }
        var g = document.createElement('li'); g.className = 'dd-label'; g.setAttribute('role', 'presentation');
        g.textContent = node.label; list.appendChild(g);
      }
      Array.prototype.forEach.call(opts, function (o) {
        var li = document.createElement('li');
        li.className = 'dd-opt'; li.setAttribute('role', 'option'); li.id = list.id + '-' + items.length;
        li.innerHTML = iconFor(sel, o) + '<span></span>' + CHECK;
        li.querySelector('span:not(.sw):not(.ico)').textContent = o.text;
        li.addEventListener('click', function () { pick(items.indexOf(li)); close(true); });
        li.addEventListener('mousemove', function () { focusItem(items.indexOf(li)); });
        list.appendChild(li); items.push(li);
      });
    });
    var active = 0;
    function sync() {
      var o = sel.options[sel.selectedIndex];
      btn.innerHTML = iconFor(sel, o) + '<span></span>' + CHEVRON;
      btn.querySelector('span:not(.sw):not(.ico)').textContent = o.text;
      btn.setAttribute('aria-label', name + ': ' + o.text);
      items.forEach(function (li, i) { li.setAttribute('aria-selected', i === sel.selectedIndex); });
    }
    function focusItem(i) {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (li, k) { li.classList.toggle('active', k === active); });
      list.setAttribute('aria-activedescendant', items[active].id);
    }
    function pick(i) {
      if (i === sel.selectedIndex) return;
      sel.selectedIndex = i; sync();
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function open() {
      if (openDd && openDd !== api) openDd.close();
      dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); openDd = api;
      focusItem(sel.selectedIndex); list.focus({ preventScroll: true });
      var li = items[active]; list.scrollTop = li.offsetTop - list.clientHeight / 2 + li.offsetHeight / 2;
    }
    function close(refocus) {
      dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
      if (openDd === api) openDd = null;
      if (refocus) btn.focus();
    }
    var api = { close: close, el: dd };
    btn.addEventListener('click', function () { dd.classList.contains('open') ? close(true) : open(); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
    });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(active + 1); items[active].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(active - 1); items[active].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Home') { e.preventDefault(); focusItem(0); }
      else if (e.key === 'End') { e.preventDefault(); focusItem(items.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); close(true); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
      else if (e.key.length === 1) {
        var ch = e.key.toLowerCase();
        for (var k = 1; k <= items.length; k++) {
          var j = (active + k) % items.length;
          if (items[j].textContent.trim().toLowerCase().charAt(0) === ch) { focusItem(j); items[j].scrollIntoView({ block: 'nearest' }); break; }
        }
      }
    });
    dd.insertBefore(btn, sel); dd.appendChild(list);
    sel.addEventListener('change', sync);
    sync();
  });
  document.addEventListener('pointerdown', function (e) {
    if (openDd && !openDd.el.contains(e.target)) openDd.close(false);
  });

  // Icon picker (shadcn-style combobox): search every built-in and Hugeicons icon by name.
  (function () {
    var POPULAR = ${JSON.stringify(POPULAR_ICONS)};
    var root = $('icon-cb'), input = $('o-icon');
    var names = null, builtin = [], active = 0, items = [];
    var SEARCH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var pop = document.createElement('div');
    pop.className = 'dd-list'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose an icon');
    pop.innerHTML = '<div class="cb-search">' + SEARCH + '<input type="text" placeholder="Search icons…" aria-label="Search icons" autocomplete="off" spellcheck="false"></div>' +
      '<ul class="cb-items" role="listbox" id="cb-items"></ul>' +
      '<div class="cb-foot">6,800+ icons by <a href="https://hugeicons.com" target="_blank" rel="noreferrer noopener">Hugeicons</a> · type to search</div>';
    root.appendChild(btn); root.appendChild(pop);
    var q = pop.querySelector('input'), list = pop.querySelector('ul');
    q.setAttribute('aria-controls', 'cb-items');

    function iconTag(v) {
      if (v === 'none') return '<span class="ico none"></span>';
      if (!v) return '<span class="ico" style="--m:url(/icon/star.svg);opacity:.35"></span>';
      return '<span class="ico" style="--m:url(/icon/' + encodeURIComponent(v) + '.svg)"></span>';
    }
    function nice(v) { return v ? v.replace(/^hi:/, '').replace(/-/g, ' ') : ''; }
    function labelOf(v) { return v === '' ? 'Auto' : v === 'none' ? 'No icon' : nice(v); }
    function sync() {
      var v = input.value;
      btn.innerHTML = iconTag(v) + '<span></span>' + CHEVRON;
      btn.querySelector('span:not(.ico)').textContent = labelOf(v);
      btn.setAttribute('aria-label', 'Icon: ' + labelOf(v));
    }
    function row(v, text) {
      var li = document.createElement('li');
      li.className = 'dd-opt'; li.setAttribute('role', 'option'); li.id = 'cb-' + items.length;
      li.innerHTML = iconTag(v) + '<span></span>' + CHECK;
      li.querySelector('span:not(.ico)').textContent = text;
      li.setAttribute('aria-selected', v === input.value);
      li.addEventListener('click', function () { choose(v); });
      li.addEventListener('mousemove', function () { focusItem(items.indexOf(li)); });
      list.appendChild(li); items.push(li); li._v = v;
    }
    function heading(text) {
      var h = document.createElement('li'); h.className = 'dd-label'; h.setAttribute('role', 'presentation'); h.textContent = text;
      if (list.children.length) { var sep = document.createElement('li'); sep.className = 'dd-sep'; list.appendChild(sep); }
      list.appendChild(h);
    }
    // A Hugeicons name that clashes with a built-in needs the "hi:" prefix to be picked.
    function value(name) { return builtin.indexOf(name) >= 0 ? 'hi:' + name : name; }
    function draw() {
      list.textContent = ''; items = [];
      var term = q.value.trim().toLowerCase().replace(/\\s+/g, '-');
      if (!term) {
        heading('Default'); row('', 'Auto'); row('none', 'No icon');
        heading('Built-in'); builtin.forEach(function (n) { row(n, nice(n)); });
        heading('Popular'); POPULAR.forEach(function (n) { row(value(n), nice(n)); });
      } else if (!names) {
        list.innerHTML = '<li class="cb-empty">Loading icons…</li>';
      } else {
        // Rank: exact, then starts-with, then contains. Show the first 80.
        var exact = [], starts = [], has = [];
        builtin.concat(names).forEach(function (n, i) {
          var k = n.indexOf(term);
          if (k < 0) return;
          var v = i < builtin.length ? n : value(n);
          (n === term ? exact : k === 0 ? starts : has).push(v);
        });
        var found = exact.concat(starts, has);
        if (!found.length) { list.innerHTML = '<li class="cb-empty">No icons match “' + q.value.replace(/[<&]/g, '') + '”.</li>'; return; }
        heading(found.length > 80 ? 'First 80 of ' + found.length : found.length + ' icon' + (found.length === 1 ? '' : 's'));
        found.slice(0, 80).forEach(function (v) { row(v, nice(v)); });
      }
      focusItem(Math.max(0, items.findIndex(function (li) { return li._v === input.value; })));
    }
    function focusItem(i) {
      if (!items.length) return;
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (li, k) { li.classList.toggle('active', k === active); });
      q.setAttribute('aria-activedescendant', items[active].id);
    }
    function load() {
      if (names) return;
      fetch('/icons').then(function (r) { return r.json(); }).then(function (d) {
        builtin = d.builtin; names = d.hugeicons;
        draw();
      }).catch(function () {});
    }
    function choose(v) {
      input.value = v; sync(); close(true); render();
    }
    function open() {
      if (openDd && openDd !== api) openDd.close();
      root.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); openDd = api;
      q.value = ''; load(); draw(); q.focus({ preventScroll: true });
      if (items[active]) items[active].scrollIntoView({ block: 'nearest' });
    }
    function close(refocus) {
      root.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
      if (openDd === api) openDd = null;
      if (refocus) btn.focus();
    }
    var api = { close: close, el: root };
    btn.addEventListener('click', function () { root.classList.contains('open') ? close(true) : open(); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    q.addEventListener('input', draw);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(active + 1); items[active] && items[active].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(active - 1); items[active] && items[active].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) choose(items[active]._v); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
    });
    // The form's own input listener shouldn't re-render for keystrokes in the search box.
    q.addEventListener('input', function (e) { e.stopPropagation(); });
    sync();
    // Fetch the names in the background shortly after load, so search is instant.
    setTimeout(load, 1500);
  })();

  // Custom color: the picker and the hex field stay in sync.
  $('o-pick').addEventListener('input', function () { $('o-hex').value = $('o-pick').value.slice(1); });
  $('o-hex').addEventListener('input', function () {
    var h = val('o-hex').replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(h)) $('o-pick').value = '#' + h.toLowerCase();
  });

  var timer;
  // Fields that name a repo or package wait for a pause in typing, so we don't look up
  // every partial name ("n", "ne", "nex"...) and burn GitHub's rate limit.
  var LOOKUP = { 'g-owner': 1, 'g-repo': 1, 'g-workflow': 1, 'n-pkg': 1, 'e-url': 1 };
  $('form').addEventListener('input', function (e) {
    clearTimeout(timer); timer = setTimeout(render, LOOKUP[e.target.id] ? 700 : 250);
  });
  $('form').addEventListener('change', render);
  render();
})();
${TOPBAR_SCRIPT}
</script>
</body>
</html>`
  )
}
