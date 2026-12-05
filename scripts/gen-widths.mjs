// Builds src/render/widths.json: per-em advance widths for the badge font.
// Uses Arial metrics (shared by Helvetica/Liberation Sans) as a stand-in for
// the system UI stack; the renderer adds a small safety margin.
import opentype from 'opentype.js'
import { readFileSync, writeFileSync } from 'node:fs'

const FONTS = {
  regular: process.argv[2] ?? '/System/Library/Fonts/Supplemental/Arial.ttf',
  bold: process.argv[3] ?? '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
}
const extra = '·•↑↓→★☆✓✗…—–€£¥©®™°±×÷'
const codes = [...Array.from({ length: 95 }, (_, i) => 32 + i), ...Array.from({ length: 96 }, (_, i) => 160 + i), ...[...extra].map((c) => c.codePointAt(0))]

const out = {}
for (const [name, file] of Object.entries(FONTS)) {
  const buf = readFileSync(file)
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
  const table = {}
  for (const cp of codes) {
    const g = font.charToGlyph(String.fromCodePoint(cp))
    if (g && g.index !== 0) table[cp] = Math.round((g.advanceWidth / font.unitsPerEm) * 1000) / 1000
  }
  out[name] = table
}
writeFileSync(new URL('../src/render/widths.json', import.meta.url), JSON.stringify(out))
console.log('regular', Object.keys(out.regular).length, 'bold', Object.keys(out.bold).length)
