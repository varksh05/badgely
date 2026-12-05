// "Repo + star button" layout:  [mark] owner/repo  [ ★ 1.2k ]
// Transparent background so it sits naturally in a README, light/dark aware.

import { escapeXml } from './badge.js'
import type { Glyph } from './icons.js'
import { ICONS } from './icons.js'
import { FONT_STACK, textWidth } from './text.js'

export interface ButtonInput {
  /** Text beside the button, e.g. "owner/repo". Empty hides it. */
  title: string
  /** Left mark (GitHub logo by default). Undefined hides it. */
  mark?: Glyph
  count: string
  /** Icon inside the button (star by default). */
  icon?: Glyph
  sparkles?: number
  /** Star (icon) and sparkle color, as a hex like #f59e0b. Defaults to GitHub gold. */
  color?: string
  theme?: 'auto' | 'light' | 'dark'
  animate?: boolean
  /** One bordered button, "[mark] Star on GitHub | ★ 12", instead of text beside a button. */
  split?: boolean
}

const H = 30
const MARK = 18
const TITLE_FS = 15
const BTN_H = 26
const BTN_PAD = 9
const STAR = 14
const COUNT_FS = 13

const PAL = {
  light: { mark: '#59636e', title: '#59636e', btnBg: '#f6f8fa', btnBd: '#d1d9e0', count: '#1f2328', gold: '#e3a008', sp: '#e3a008' },
  dark: { mark: '#9198a1', title: '#9198a1', btnBg: '#212830', btnBd: '#3d444d', count: '#f0f6fc', gold: '#f2c94c', sp: '#f2c94c' },
}

/** The split button: a white (or dark) box, with the mark and text in the main text color. */
const SPLIT_PAL = {
  light: { ...PAL.light, mark: '#1f2328', title: '#1f2328', btnBg: '#ffffff', btnBd: '#d1d9e0', count: '#1f2328', gold: '#f59e0b', sp: '#f59e0b' },
  dark: { ...PAL.dark, mark: '#f0f6fc', title: '#f0f6fc', btnBg: '#0d1117', btnBd: '#3d444d', count: '#f0f6fc', gold: '#f59e0b', sp: '#f59e0b' },
}

function css(id: string, p: (typeof PAL)['light']) {
  const s = `.${id}`
  return `${s} .mk{color:${p.mark}}${s} .tt{fill:${p.title}}${s} .bb{fill:${p.btnBg};stroke:${p.btnBd}}${s} .ct{fill:${p.count}}${s} .dv{fill:${p.btnBd}}${s} .gd{color:${p.gold}}${s} .sp{fill:${p.sp}}`
}

function hashId(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return 'r' + (h >>> 0).toString(36)
}

function glyph(g: Glyph, x: number, y: number, size: number, cls: string) {
  const paint =
    g.mode === 'stroke'
      ? `fill="none" stroke="currentColor" stroke-width="${g.strokeWidth ?? 2.25}" stroke-linecap="round" stroke-linejoin="round"`
      : 'fill="currentColor"'
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${size / 24})" ${paint}>${g.body}</g>`
}

function sparkle(cx: number, cy: number, r: number, delay: number) {
  return `<path class="sp" style="animation-delay:${delay}s" d="M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z"/>`
}

const r1 = (n: number) => Math.round(n * 10) / 10

export function renderButton(input: ButtonInput): string {
  const theme = input.theme ?? 'auto'
  const icon = input.icon ?? ICONS.star
  const sparkles = Math.max(0, Math.min(3, input.sparkles ?? 0))

  const id = hashId(`${input.title}|${input.count}|${theme}|${sparkles}|${input.color ?? ''}|${input.split ? 's' : ''}`)
  const base = input.split ? SPLIT_PAL : PAL
  const pal = input.color
    ? { light: { ...base.light, gold: input.color, sp: input.color }, dark: { ...base.dark, gold: input.color, sp: input.color } }
    : base
  const out: string[] = []
  let x = 1

  if (input.split) return finish(input, id, pal, theme, splitBody(input, icon, sparkles, id))

  if (input.mark) {
    out.push(glyph(input.mark, x, (H - MARK) / 2, MARK, 'mk'))
    x += MARK + 9
  }
  if (input.title) {
    out.push(`<text class="tt" x="${r1(x)}" y="${H / 2 + 5.3}" font-size="${TITLE_FS}" font-weight="500">${escapeXml(input.title)}</text>`)
    x += textWidth(input.title, TITLE_FS) + 14
  }

  // Button
  const countW = textWidth(input.count, COUNT_FS, true)
  const sparkRoom = sparkles ? 3 : 0
  const btnW = BTN_PAD + STAR + 6 + sparkRoom + countW + BTN_PAD + 1
  const by = (H - BTN_H) / 2
  out.push(`<rect class="bb" x="${r1(x + 0.5)}" y="${by + 0.5}" width="${r1(btnW - 1)}" height="${BTN_H - 1}" rx="6"/>`)
  const sx = x + BTN_PAD
  const sy = (H - STAR) / 2
  if (input.animate) {
    // A light sweep across the button, clipped to its shape.
    out.push(
      `<clipPath id="${id}k"><rect x="${r1(x + 0.5)}" y="${by + 0.5}" width="${r1(btnW - 1)}" height="${BTN_H - 1}" rx="6"/></clipPath>` +
        `<linearGradient id="${id}g" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<g clip-path="url(#${id}k)"><rect class="sh" x="${r1(x - 30)}" y="${by}" width="22" height="${BTN_H}" fill="url(#${id}g)"/></g>`,
    )
  }
  out.push(`<g class="ip">${glyph(icon, r1(sx), sy, STAR, 'gd')}</g>`)
  if (sparkles) {
    const spots: [number, number, number][] = [
      [sx + STAR + 0.8, sy - 0.6, 3],
      [sx - 2, sy + 2, 2.2],
      [sx + STAR + 1.4, sy + STAR - 2, 2],
    ]
    spots.slice(0, sparkles).forEach(([a, b, r], k) => out.push(sparkle(r1(a), r1(b), r, k * 0.7)))
  }
  out.push(
    `<text class="ct" x="${r1(sx + STAR + 6 + sparkRoom)}" y="${H / 2 + 4.6}" font-size="${COUNT_FS}" font-weight="650">${escapeXml(input.count)}</text>`,
  )
  return finish(input, id, pal, theme, { body: out, width: Math.ceil(x + btnW + 1), sweep: btnW + 44 })
}

type Body = { body: string[]; width: number; height?: number; sweep: number }

function finish(input: ButtonInput, id: string, pal: typeof PAL, theme: 'auto' | 'light' | 'dark', b: Body): string {
  const W = b.width
  const Ht = b.height ?? H
  const out = b.body
  let style = css(id, pal[theme === 'dark' ? 'dark' : 'light'])
  if (theme === 'auto') style += `@media (prefers-color-scheme:dark){${css(id, pal.dark)}}`
  if (input.animate) {
    style +=
      `@keyframes ${id}t{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.2;transform:scale(.4)}}` +
      `.${id} .sp{transform-box:fill-box;transform-origin:center;animation:${id}t 2.4s ease-in-out infinite}` +
      `@keyframes ${id}s{0%{transform:translateX(0)}55%,100%{transform:translateX(${b.sweep}px)}}` +
      `@keyframes ${id}i{0%,70%,100%{transform:scale(1) rotate(0)}78%{transform:scale(1.3) rotate(-12deg)}86%{transform:scale(.95) rotate(5deg)}}` +
      `.${id} .sh{animation:${id}s 3.2s ease-in-out infinite}` +
      `.${id} .ip{transform-box:fill-box;transform-origin:center;animation:${id}i 3.2s ease-in-out infinite}` +
      `@media (prefers-reduced-motion:reduce){.${id} .sp,.${id} .sh,.${id} .ip{animation:none}.${id} .sh{display:none}}`
  }

  const aria = escapeXml(`${input.title ? input.title + ': ' : ''}${input.count} stars`)
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" class="${id}" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${aria}">`,
    `<title>${aria}</title><style>${style}</style>`,
    `<g font-family="${FONT_STACK}" text-rendering="geometricPrecision">${out.join('')}</g>`,
    `</svg>`,
  ].join('')
}

// Split button: one bordered box holding the mark, the text, a divider, then the star and count.
// Sized to match the site footer's HTML button: 12px side padding, 8px gaps, 13px text,
// a 16px mark and a 12px star.
const S_PAD = 12
const S_H = 37
const S_MARK = 16
const S_STAR = 12
const S_FS = 13

function splitBody(input: ButtonInput, icon: Glyph, sparkles: number, id: string): Body {
  const out: string[] = []
  const baseline = S_H / 2 + 4.6
  let x = 1 + S_PAD
  if (input.mark) {
    out.push(glyph(input.mark, x, (S_H - S_MARK) / 2, S_MARK, 'mk'))
    x += S_MARK + 8
  }
  if (input.title) {
    out.push(`<text class="tt" x="${r1(x)}" y="${baseline}" font-size="${S_FS}" font-weight="500">${escapeXml(input.title)}</text>`)
    x += textWidth(input.title, S_FS) + 10
    out.push(`<rect class="dv" x="${r1(x)}" y="8" width="1" height="${S_H - 16}"/>`)
    x += 9
  }
  const sx = x
  const sy = (S_H - S_STAR) / 2
  const sparkRoom = sparkles ? 3 : 0
  const countW = textWidth(input.count, S_FS, true)
  const W = Math.ceil(sx + S_STAR + 4 + sparkRoom + countW + S_PAD + 1)
  const box = `x="0.5" y="0.5" width="${W - 1}" height="${S_H - 1}" rx="8"`
  out.unshift(`<rect class="bb" ${box}/>`)
  if (input.animate) {
    out.push(
      `<clipPath id="${id}k"><rect ${box}/></clipPath>` +
        `<linearGradient id="${id}g" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<g clip-path="url(#${id}k)"><rect class="sh" x="-30" y="0" width="22" height="${S_H}" fill="url(#${id}g)"/></g>`,
    )
  }
  out.push(`<g class="ip">${glyph(icon, r1(sx), sy, S_STAR, 'gd')}</g>`)
  if (sparkles) {
    const spots: [number, number, number][] = [
      [sx + S_STAR + 0.8, sy - 0.6, 2.6],
      [sx - 2, sy + 2, 2],
      [sx + S_STAR + 1.4, sy + S_STAR - 2, 1.8],
    ]
    spots.slice(0, sparkles).forEach(([a, b, r], k) => out.push(sparkle(r1(a), r1(b), r, k * 0.7)))
  }
  out.push(`<text class="ct" x="${r1(sx + S_STAR + 4 + sparkRoom)}" y="${baseline}" font-size="${S_FS}" font-weight="500">${escapeXml(input.count)}</text>`)
  return { body: out, width: W, height: S_H, sweep: W + 44 }
}
