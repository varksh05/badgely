import * as icons from 'simple-icons'

export interface Logo {
  path: string // SVG path data in a 24x24 viewBox
  hex: string // brand color, #rrggbb
}

let bySlug: Map<string, Logo> | undefined

function index(): Map<string, Logo> {
  if (bySlug) return bySlug
  bySlug = new Map()
  for (const value of Object.values(icons) as unknown[]) {
    const icon = value as { slug?: string; path?: string; hex?: string; title?: string }
    if (!icon?.slug || !icon.path) continue
    const logo = { path: icon.path, hex: '#' + icon.hex }
    bySlug.set(icon.slug, logo)
    if (icon.title) bySlug.set(icon.title.toLowerCase().replace(/[^a-z0-9]/g, ''), logo)
  }
  return bySlug
}

/** Look up a Simple Icons logo by slug ("github") or loose title ("Node.js"). */
export function findLogo(name: string | undefined): Logo | undefined {
  if (!name) return undefined
  const key = name.toLowerCase().trim()
  return index().get(key) ?? index().get(key.replace(/[^a-z0-9]/g, ''))
}
