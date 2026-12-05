import { BadgeError, fetchJson, metric, version, type Handler } from './core.js'

// Scoped names (@scope/pkg) contain a slash, so routes capture the rest of the path.
const pkgPath = (name: string) => name.replace(/^(@[^/]+)\//, '$1%2F')
const NPM_RED = '#cb3837'

export const npm: Record<string, Handler> = {
  '/npm/v/:pkg{.+}': async (p, q) => {
    const tag = q.get('tag') ?? 'latest'
    const tags = await fetchJson(`https://registry.npmjs.org/-/package/${pkgPath(p.pkg)}/dist-tags`)
    const v = tags[tag]
    if (!v) throw new BadgeError(`no "${tag}" tag`, 'not found')
    const out = version(v)
    return {
      label: tag === 'latest' ? 'npm' : `npm@${tag}`,
      message: out.message,
      color: tag !== 'latest' || out.color === 'orange' ? 'orange' : NPM_RED,
      icon: 'package',
    }
  },

  '/npm/dm/:pkg{.+}': async (p) => {
    const d = await fetchJson(`https://api.npmjs.org/downloads/point/last-month/${p.pkg}`, { ttl: 3600 })
    return { label: 'downloads', message: `${metric(d.downloads)}/mo`, color: d.downloads > 0 ? 'green' : 'slate', icon: 'download' }
  },

  '/npm/dw/:pkg{.+}': async (p) => {
    const d = await fetchJson(`https://api.npmjs.org/downloads/point/last-week/${p.pkg}`, { ttl: 3600 })
    return { label: 'downloads', message: `${metric(d.downloads)}/wk`, color: d.downloads > 0 ? 'green' : 'slate', icon: 'download' }
  },

  '/npm/license/:pkg{.+}': async (p) => {
    const m = await fetchJson(`https://registry.npmjs.org/${pkgPath(p.pkg)}/latest`, { ttl: 3600 })
    const lic = typeof m.license === 'string' ? m.license : m.license?.type
    return { label: 'license', message: lic ?? 'none', color: lic ? 'green' : 'slate', icon: 'scale' }
  },

  '/npm/node/:pkg{.+}': async (p) => {
    const m = await fetchJson(`https://registry.npmjs.org/${pkgPath(p.pkg)}/latest`, { ttl: 3600 })
    const range = m.engines?.node
    return { label: 'node', message: range ?? 'any', color: range ? 'green' : 'slate', logo: 'nodedotjs' }
  },

  '/npm/types/:pkg{.+}': async (p) => {
    const m = await fetchJson(`https://registry.npmjs.org/${pkgPath(p.pkg)}/latest`, { ttl: 3600 })
    const has = !!(m.types || m.typings || m.exports?.['.']?.types)
    return { label: 'types', message: has ? 'included' : 'missing', color: has ? 'blue' : 'slate', logo: 'typescript' }
  },
}
