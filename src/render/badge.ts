import { DEFAULT_MESSAGE_COLOR, mix, NAMED_COLORS, normalizeColor, textColorFor, tone } from './color.js'
import type { Glyph } from './icons.js'
import { FONT_STACK, textWidth } from './text.js'

// ---------------------------------------------------------------------------
// Design: one rounded chip, icon + muted label + bold value, adapting to the
// reader's light/dark theme. Optional extras: milestone sparkles, a trend chip,
// a live pulse dot, and several stats in one chip.

export const STYLES = ['soft', 'solid', 'mono', 'outline', 'neon'] as const
export type Style = (typeof STYLES)[number]
export type Theme = 'auto' | 'light' | 'dark'

// Old-style names still resolve to something sensible.
const LEGACY: Record<string, Style> = {
  flat: 'solid',
  'flat-square': 'solid',
  plastic: 'solid',
  'for-the-badge': 'solid',
  pill: 'soft',
  glass: 'soft',
  gradient: 'solid',
}

export function toStyle(s: string | null | undefined): Style {
  if (s && (STYLES as readonly string[]).includes(s)) return s as Style
  return (s && LEGACY[s]) || 'soft'
}

export interface Part {
  icon?: Glyph
  /** 'gold' paints the icon gold (stars), a color string paints it that color; default follows the accent. */
  tint?: string
  label?: string
  value: string
}

export interface BadgeInput {
  parts: Part[]
  color?: string
  style?: Style
  theme?: Theme
  /** Twinkle sparkles / pulse the live dot. Respects prefers-reduced-motion. */
  animate?: boolean
  /** 0–3 sparkles around the first icon (star milestones). */
  sparkles?: number
  /** Small trailing chip, e.g. "+120 this week". */
  delta?: { value: string; color?: string }
  /** Replace the first icon with a live status dot. */
  pulse?: boolean
  /** Corner radius in px, 0 (square) to 11 (full pill). Default: pill, or 6 for mono. */
  radius?: number
}

// --- geometry ---------------------------------------------------------------
const H = 22
const FS = 11
const PAD = 9
const ICON = 13
const GAP_ICON = 5
const GAP_LV = 5
const SEP = 8 // space on each side of the dot between parts
const DOT = 9 // width of the live dot slot
const CHIP_H = 16
const CHIP_PAD = 5
const CHIP_FS = 10
const TEXT_Y = Math.round(H / 2 + FS * 0.36)

// --- palette ----------------------------------------------------------------
interface Pal {
  bg: string
  border: string
  label: string
  value: string
  icon: string
  gold: string
  sep: string
  chipBg: string
  chipFg: string
}

const INK = {
  light: { label: '#59636e', sep: '#a2abb6' },
  dark: { label: '#9198a1', sep: '#545d68' },
}

function palette(style: Style, a: string, mode: 'light' | 'dark', chip: string): Pal {
  const dark = mode === 'dark'
  const ground = dark ? '#0d1117' : '#ffffff'
  const chipSoft = {
    chipBg: mix(chip, ground, dark ? 0.74 : 0.86),
    chipFg: dark ? tone(chip, { min: 68 }) : tone(chip, { max: 30 }),
  }

  switch (style) {
    case 'soft':
    case 'outline':
      return {
        bg: style === 'soft' ? mix(a, ground, dark ? 0.84 : 0.9) : 'none',
        border: mix(a, ground, style === 'soft' ? (dark ? 0.62 : 0.72) : dark ? 0.35 : 0.45),
        label: INK[mode].label,
        value: dark ? tone(a, { min: 72 }) : tone(a, { max: 34 }),
        icon: dark ? tone(a, { min: 64 }) : tone(a, { max: 44 }),
        gold: dark ? '#f2c94c' : '#d29b06',
        sep: INK[mode].sep,
        ...chipSoft,
      }
    case 'solid': {
      const fg = textColorFor(a)
      return {
        bg: a,
        border: mix(a, '#000000', 0.12),
        label: mix(fg, a, 0.25),
        value: fg,
        icon: fg,
        gold: fg === '#ffffff' ? '#ffe08a' : '#8a6100',
        sep: mix(fg, a, 0.5),
        chipBg: mix(a, fg, 0.22),
        chipFg: fg,
      }
    }
    case 'mono':
      return dark
        ? {
            bg: '#f4f5f7',
            border: '#e1e4e8',
            label: '#5b636e',
            value: '#111214',
            icon: tone(a, { max: 44 }),
            gold: '#c28a00',
            sep: '#b5bcc6',
            chipBg: mix(chip, '#f4f5f7', 0.82),
            chipFg: tone(chip, { max: 30 }),
          }
        : {
            bg: '#111214',
            border: '#111214',
            label: '#9aa0a8',
            value: '#ffffff',
            icon: tone(a, { min: 62 }),
            gold: '#f2c94c',
            sep: '#4b5058',
            chipBg: mix(chip, '#111214', 0.7),
            chipFg: tone(chip, { min: 66 }),
          }
    case 'neon':
      return {
        bg: '#0a0e17',
        border: tone(a, { min: 56, max: 66 }),
        label: '#8b93a3',
        value: tone(a, { min: 74 }),
        icon: tone(a, { min: 66 }),
        gold: '#ffd866',
        sep: '#3a4152',
        chipBg: mix(chip, '#0a0e17', 0.7),
        chipFg: tone(chip, { min: 70 }),
      }
  }
}

function css(id: string, p: Pal): string {
  const s = `.${id}`
  return (
    `${s} .bg{fill:${p.bg}}${s} .bd{stroke:${p.border}}${s} .lb{fill:${p.label}}${s} .vl{fill:${p.value}}` +
    `${s} .ic{color:${p.icon}}${s} .gd{color:${p.gold}}${s} .sp{fill:${p.gold}}${s} .sep{fill:${p.sep}}` +
    `${s} .cb{fill:${p.chipBg}}${s} .cf{fill:${p.chipFg}}`
  )
}

// --- helpers ----------------------------------------------------------------
export function escapeXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)
}

function hashId(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return 'g' + (h >>> 0).toString(36)
}

function icon(g: Glyph, x: number, y: number, size: number, tint: string | undefined): string {
  const k = size / 24
  const paint =
    g.mode === 'stroke'
      ? `fill="none" stroke="currentColor" stroke-width="${g.strokeWidth ?? 2.25}" stroke-linecap="round" stroke-linejoin="round"`
      : 'fill="currentColor"'
  const fixed = tint && tint !== 'gold' ? normalizeColor(tint) : undefined
  const cls = tint === 'gold' ? 'gd' : 'ic'
  return `<g class="${cls}"${fixed ? ` style="color:${fixed}"` : ''} transform="translate(${x} ${y}) scale(${k})" ${paint}>${g.body}</g>`
}

/** A soft four-point sparkle centred on (cx, cy). */
function sparkle(cx: number, cy: number, r: number, delay: number): string {
  const d = `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`
  return `<path class="sp" d="${d}" style="animation-delay:${delay}s"/>`
}

const r1 = (n: number) => Math.round(n * 10) / 10
const SHEEN = 22

/** A usable corner radius, or undefined to keep the style's own. Clamped to 0 (square) … H / 2 (pill). */
export function toRadius(v: unknown): number | undefined {
  if (v === null || v === undefined || v === '') return undefined
  const n = Number(v)
  if (!Number.isFinite(n)) return undefined
  return Math.round(Math.max(0, Math.min(H / 2, n)) * 2) / 2
}

// --- render -----------------------------------------------------------------
export function renderBadge(input: BadgeInput): string {
  const style = input.style ?? 'soft'
  const theme = input.theme ?? 'auto'
  const accent = normalizeColor(input.color) ?? DEFAULT_MESSAGE_COLOR
  const chipColor = normalizeColor(input.delta?.color) ?? NAMED_COLORS.green
  const parts = input.parts.length ? input.parts : [{ value: '' }]
  const sparkles = Math.max(0, Math.min(3, input.sparkles ?? 0))

  // Measure every part.
  const measured = parts.map((part, i) => {
    const hasDot = i === 0 && input.pulse
    const slot = hasDot ? DOT : part.icon ? ICON : 0
    const extra = i === 0 && sparkles && part.icon ? 2 : 0
    const lw = textWidth(part.label ?? '', FS)
    const vw = textWidth(part.value, FS, true)
    const iconGap = slot && (lw || vw) ? GAP_ICON + extra : 0
    const lvGap = lw && vw ? GAP_LV : 0
    return { part, slot, iconGap, lw, vw, lvGap, width: slot + iconGap + lw + lvGap + vw }
  })

  const chipW = input.delta ? textWidth(input.delta.value, CHIP_FS, true) + CHIP_PAD * 2 : 0
  const contentW =
    measured.reduce((s, m) => s + m.width, 0) + (measured.length - 1) * SEP * 2 + (chipW ? 6 + chipW : 0)
  const W = Math.ceil(PAD * 2 + contentW)
  const R = toRadius(input.radius) ?? (style === 'mono' ? 6 : H / 2)
  const id = hashId(`${style}|${theme}|${R}|${accent}|${chipColor}|${JSON.stringify(parts.map((p) => [p.label, p.value]))}`)

  // Draw.
  const out: string[] = []
  let x = PAD
  measured.forEach((m, i) => {
    if (i > 0) {
      out.push(`<circle class="sep" cx="${r1(x + SEP)}" cy="${H / 2}" r="1.3"/>`)
      x += SEP * 2
    }
    if (i === 0 && input.pulse) {
      const cx = r1(x + DOT / 2)
      out.push(`<circle class="pr ic" cx="${cx}" cy="${H / 2}" r="3.5" fill="currentColor"/>`)
      out.push(`<circle class="ic" cx="${cx}" cy="${H / 2}" r="3.5" fill="currentColor"/>`)
    } else if (m.part.icon) {
      const iy = (H - ICON) / 2
      out.push(`<g class="${i === 0 ? 'ip' : ''}">${icon(m.part.icon, r1(x), iy, ICON, m.part.tint)}</g>`)
      if (i === 0 && sparkles) {
        const spots: [number, number, number][] = [
          [x + ICON + 0.5, iy - 0.2, 3],
          [x - 1.6, iy + 2, 2.3],
          [x + ICON + 1.2, iy + ICON - 2, 2.1],
        ]
        spots.slice(0, sparkles).forEach(([sx, sy, sr], k) => out.push(sparkle(r1(sx), r1(sy), sr, k * 0.7)))
      }
    }
    x += m.slot + m.iconGap
    if (m.lw) {
      out.push(`<text class="lb" x="${r1(x)}" y="${TEXT_Y}" font-weight="500">${escapeXml(m.part.label!)}</text>`)
      x += m.lw + m.lvGap
    }
    if (m.vw) {
      out.push(`<text class="vl" x="${r1(x)}" y="${TEXT_Y}" font-weight="650">${escapeXml(m.part.value)}</text>`)
      x += m.vw
    }
  })

  if (input.delta && chipW) {
    const cx = x + 6
    const cy = (H - CHIP_H) / 2
    out.push(`<rect class="cb" x="${r1(cx)}" y="${cy}" width="${r1(chipW)}" height="${CHIP_H}" rx="${Math.min(CHIP_H / 2, Math.max(0, R - 3))}"/>`)
    out.push(
      `<text class="cf" x="${r1(cx + CHIP_PAD)}" y="${cy + 11.5}" font-size="${CHIP_FS}" font-weight="650">${escapeXml(input.delta.value)}</text>`,
    )
  }

  // Theme CSS.
  let style_ = css(id, palette(style, accent, theme === 'dark' ? 'dark' : 'light', chipColor))
  if (theme === 'auto' && style !== 'neon' && style !== 'solid') {
    style_ += `@media (prefers-color-scheme:dark){${css(id, palette(style, accent, 'dark', chipColor))}}`
  }
  if (input.animate) {
    style_ +=
      `@keyframes ${id}t{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.2;transform:scale(.4)}}` +
      `@keyframes ${id}p{0%{opacity:.55;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}` +
      `.${id} .sp{transform-box:fill-box;transform-origin:center;animation:${id}t 2.4s ease-in-out infinite}` +
      `.${id} .pr{transform-box:fill-box;transform-origin:center;animation:${id}p 1.6s ease-out infinite}` +
      // Every animated badge gets a light sweep and a small pop on its first icon.
      `@keyframes ${id}s{0%{transform:translateX(0)}55%,100%{transform:translateX(${W + SHEEN * 2}px)}}` +
      `@keyframes ${id}i{0%,70%,100%{transform:scale(1) rotate(0)}78%{transform:scale(1.25) rotate(-10deg)}86%{transform:scale(.95) rotate(4deg)}}` +
      `.${id} .sh{animation:${id}s 3.2s ease-in-out infinite}` +
      `.${id} .ip{transform-box:fill-box;transform-origin:center;animation:${id}i 3.2s ease-in-out infinite}` +
      `@media (prefers-reduced-motion:reduce){.${id} .sp,.${id} .pr,.${id} .sh,.${id} .ip{animation:none}.${id} .sh{display:none}}`
  }

  // Background.
  const defs: string[] = []
  let bg = `<rect class="bg" width="${W}" height="${H}" rx="${R}"/>`
  let border = `<rect class="bd" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${Math.max(0, R - 0.5)}" fill="none"/>`
  if (style === 'solid') {
    defs.push(
      `<linearGradient id="${id}s" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    )
    bg += `<rect width="${W}" height="${H}" rx="${R}" fill="url(#${id}s)"/>`
  } else if (style === 'neon') {
    defs.push(
      `<clipPath id="${id}c"><rect width="${W}" height="${H}" rx="${R}"/></clipPath>`,
      `<filter id="${id}f" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>`,
    )
    bg += `<g clip-path="url(#${id}c)"><rect class="bd" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${Math.max(0, R - 1)}" fill="none" stroke-width="3" stroke-opacity=".75" filter="url(#${id}f)"/></g>`
    border = `<rect class="bd" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${Math.max(0, R - 1)}" fill="none" stroke-width="1.2"/>`
  }

  const aria = escapeXml(
    parts.map((p) => (p.label ? `${p.label}: ${p.value}` : p.value)).join(', ') + (input.delta ? ` (${input.delta.value})` : ''),
  )

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" class="${id}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">`,
    `<title>${aria}</title>`,
    `<style>${style_}</style>`,
    defs.length ? `<defs>${defs.join('')}</defs>` : '',
    bg,
    input.animate
      ? `<clipPath id="${id}k"><rect width="${W}" height="${H}" rx="${R}"/></clipPath><linearGradient id="${id}g" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><g clip-path="url(#${id}k)"><rect class="sh" x="${-SHEEN * 1.5}" width="${SHEEN}" height="${H}" fill="url(#${id}g)"/></g>`
      : '',
    border,
    `<g font-family="${FONT_STACK}" font-size="${FS}" text-rendering="geometricPrecision">${out.join('')}</g>`,
    `</svg>`,
  ].join('')
}
