// Build src/render/hugeicons.json from @hugeicons/core-free-icons (MIT, https://hugeicons.com).
// Output: { "search-01": "<path d=\"…\"/>…", … } — kebab-case names, compact SVG bodies.
// Shared attributes (stroke color, width, caps) are dropped: the badge renderer sets them on a wrapper.
// Run: node scripts/gen-hugeicons.mjs
import { writeFileSync } from 'node:fs'
import * as all from '@hugeicons/core-free-icons'

const DROP = new Set(['key', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin'])
const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2') // fooBar -> foo-Bar
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2') // AArrow -> A-Arrow, DView -> D-View
    .replace(/([A-Za-z])([0-9])/g, '$1-$2') // Search01 -> Search-01
    .toLowerCase()
const attr = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const out = {}
for (const [name, nodes] of Object.entries(all)) {
  if (!name.endsWith('Icon') || !Array.isArray(nodes)) continue // skip the duplicate aliases
  const body = nodes
    .map(([tag, attrs]) => {
      const a = Object.entries(attrs)
        .filter(([k]) => !DROP.has(k))
        .map(([k, v]) => {
          // Numbers: trim to 1 decimal (badges draw icons at ~12px) inside path data to keep the file small.
          const val = k === 'd' ? String(v).replace(/\d+\.\d{2,}/g, (n) => String(+(+n).toFixed(1))) : v
          return `${attr(k)}="${esc(val)}"`
        })
        .join(' ')
      return `<${tag} ${a}/>`
    })
    .join('')
  out[kebab(name.slice(0, -4))] = body
}
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(new URL('../src/render/hugeicons.json', import.meta.url), JSON.stringify(sorted))
console.log(`wrote ${Object.keys(sorted).length} icons`)
