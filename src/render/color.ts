// Color parsing and contrast helpers. Every color that reaches the SVG goes
// through normalizeColor, so query strings can never inject markup.

export const NAMED_COLORS: Record<string, string> = {
  brightgreen: '#3fb950',
  green: '#2da44e',
  yellowgreen: '#a3c51c',
  yellow: '#d4a72c',
  orange: '#fb8f44',
  red: '#e5534b',
  blue: '#0969da',
  purple: '#8250df',
  pink: '#bf3989',
  grey: '#57606a',
  gray: '#57606a',
  lightgrey: '#8c959f',
  lightgray: '#8c959f',
  black: '#1f2328',
  white: '#ffffff',
  slate: '#64748b',
  gold: '#d4a017',
  teal: '#0d9488',
  indigo: '#6366f1',
  violet: '#7c3aed',
  fuchsia: '#c026d3',
  rose: '#e11d48',
  amber: '#d97706',
  lime: '#65a30d',
  emerald: '#059669',
  cyan: '#0891b2',
  sky: '#0284c7',
  brown: '#8b5a2b',
  // semantic aliases
  success: '#2da44e',
  important: '#fb8f44',
  warning: '#d4a72c',
  critical: '#e5534b',
  informational: '#0969da',
  inactive: '#8c959f',
}

export const DEFAULT_LABEL_COLOR = '#3d444d'
export const DEFAULT_MESSAGE_COLOR = NAMED_COLORS.blue

type RGB = [number, number, number]

function clamp(n: number, lo = 0, hi = 255) {
  return Math.min(hi, Math.max(lo, n))
}

function toHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((v) => Math.round(clamp(v)).toString(16).padStart(2, '0')).join('')
}

function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360
  s = clamp(s, 0, 100) / 100
  l = clamp(l, 0, 100) / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0) * 255, f(8) * 255, f(4) * 255]
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l * 100]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h * 60, s * 100, l * 100]
}

/** Parse a user-supplied color into `#rrggbb`, or return undefined if invalid. */
export function normalizeColor(input: string | undefined | null): string | undefined {
  if (!input) return undefined
  const raw = input.trim().toLowerCase()
  if (NAMED_COLORS[raw]) return NAMED_COLORS[raw]

  const hex = raw.replace(/^#/, '')
  if (/^[0-9a-f]{3}$/.test(hex)) return '#' + [...hex].map((c) => c + c).join('')
  if (/^[0-9a-f]{6}$/.test(hex)) return '#' + hex
  if (/^[0-9a-f]{8}$/.test(hex)) return '#' + hex.slice(0, 6)

  const rgb = raw.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/)
  if (rgb) return toHex([+rgb[1], +rgb[2], +rgb[3]])

  const hsl = raw.match(/^hsla?\(\s*(-?[\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*[\d.]+\s*)?\)$/)
  if (hsl) return toHex(hslToRgb(+hsl[1], +hsl[2], +hsl[3]))

  return undefined
}

function parseHex(hex: string): RGB {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** True when dark text reads better than white text on this background. */
export function isLight(hex: string): boolean {
  const [r, g, b] = parseHex(hex)
  return (r * 299 + g * 587 + b * 114) / 1000 / 255 >= 0.66
}

export function textColorFor(hex: string): string {
  return isLight(hex) ? '#1f2328' : '#ffffff'
}

/** Blend `a` toward `b`; t=0 is a, t=1 is b. */
export function mix(a: string, b: string, t: number): string {
  const x = parseHex(a)
  const y = parseHex(b)
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t])
}

/** Keep hue and saturation but clamp lightness, for readable text on light/dark grounds. */
export function tone(hex: string, { min = 0, max = 100 }: { min?: number; max?: number }): string {
  const [h, s, l] = rgbToHsl(parseHex(hex))
  return toHex(hslToRgb(h, s, clamp(l, min, max)))
}

/** Shift hue and lightness. */
export function shift(hex: string, hueDeg: number, lightDelta: number): string {
  const [h, s, l] = rgbToHsl(parseHex(hex))
  return toHex(hslToRgb(h + hueDeg, s, clamp(l + lightDelta, 0, 100)))
}
