import { Hono, type Context } from 'hono'
import { etag } from 'hono/etag'
import { renderBadge, STYLES, toRadius, toStyle, type Part, type Theme } from './render/badge.js'
import { renderButton } from './render/button.js'
import { normalizeColor } from './render/color.js'
import { findIcon, HUGEICON_NAMES, ICONS, type Glyph } from './render/icons.js'
import { findLogo } from './render/logos.js'
import { BadgeError, type BadgeData, type Env, type Handler } from './services/core.js'
import { github } from './services/github.js'
import { npm } from './services/npm.js'
import { endpoint, staticBadges } from './services/static.js'
import { builderPage, homePage } from './page.js'
import { docsPage } from './docs.js'
import { mountDonation } from './donate.js'

const DEFAULT_CACHE = 300
const STATIC_CACHE = 86_400
const ERROR_CACHE = 60

function envOf(c: Context): Env {
  const fromBindings = (c.env ?? {}) as Env
  const fromProcess = (globalThis as any).process?.env ?? {}
  const pick = (k: 'GITHUB_TOKEN' | 'GITHUB_CLIENT_ID' | 'GITHUB_CLIENT_SECRET') => fromBindings[k] ?? fromProcess[k]
  return {
    GITHUB_TOKEN: pick('GITHUB_TOKEN'),
    GITHUB_CLIENT_ID: pick('GITHUB_CLIENT_ID'),
    GITHUB_CLIENT_SECRET: pick('GITHUB_CLIENT_SECRET'),
    TOKENS: fromBindings.TOKENS,
  }
}

/** Resolve an icon: interface icon name first, then a brand logo slug. */
function glyphFor(icon?: string, logo?: string): Glyph | undefined {
  if (icon === 'none' || logo === 'none') return undefined
  const named = findIcon(icon)
  if (named) return named
  const brand = findLogo(logo ?? icon)
  return brand ? { body: `<path d="${brand.path}"/>`, mode: 'fill' } : undefined
}

const truthy = (v: string | null) => v !== null && v !== 'false' && v !== '0'

/** Turn badge data + query overrides into a response (SVG or JSON). */
function respond(c: Context, data: BadgeData, q: URLSearchParams, format: 'svg' | 'json', maxAge: number) {
  const label = q.has('label') ? q.get('label')! : (data.label ?? '')
  const color = q.get('color') ?? data.color

  // ?icon= / ?logo= override the service's icon; ?iconColor=brand uses the logo's own color.
  const iconName = q.get('icon') ?? (q.has('logo') ? undefined : data.icon)
  const logoName = q.get('logo') ?? (q.has('icon') ? undefined : data.logo)
  const iconColor = q.get('iconColor') ?? q.get('logoColor')
  const brand = iconColor === 'brand' ? findLogo(logoName ?? iconName ?? undefined)?.hex : undefined
  const tint = brand ?? iconColor ?? (q.has('icon') || q.has('logo') ? undefined : data.tint)

  const requested = Number(q.get('cacheSeconds'))
  const seconds = Math.max(maxAge, Number.isFinite(requested) ? Math.min(requested, STATIC_CACHE) : 0)
  c.header('cache-control', `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=86400`)
  c.header('access-control-allow-origin', '*')

  if (format === 'json') {
    return c.json({
      schemaVersion: 1,
      label,
      message: data.parts ? data.parts.map((p) => p.value).join(' · ') : data.message,
      color: color ?? 'blue',
      icon: iconName ?? undefined,
      namedLogo: logoName ?? undefined,
    })
  }

  const theme = q.get('theme') as Theme | null
  const themeValue: Theme = theme === 'light' || theme === 'dark' ? theme : 'auto'
  const showSparkles = q.get('sparkles') !== 'false'

  if (data.layout === 'button' || data.layout === 'star') {
    c.header('content-type', 'image/svg+xml; charset=utf-8')
    c.header('x-content-type-options', 'nosniff')
    c.header('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'")
    return c.body(
      renderButton({
        title: q.has('label') ? q.get('label')! : (data.title ?? ''),
        // ?logo= swaps the GitHub mark; ?icon= swaps the star inside the button.
        mark: glyphFor(undefined, q.get('logo') ?? data.logo),
        icon: findIcon(q.get('icon') ?? undefined),
        count: data.message,
        // ?color= recolors the star (and sparkles); the default stays GitHub gold.
        color: normalizeColor(q.get('color')),
        sparkles: showSparkles ? data.sparkles : 0,
        theme: themeValue,
        animate: truthy(q.get('animate')),
        split: data.layout === 'star',
      }),
    )
  }

  const parts: Part[] = data.parts
    ? data.parts.map((p) => ({ icon: glyphFor(p.icon, p.logo), tint: p.tint, label: p.label, value: p.value }))
    : [{ icon: glyphFor(iconName ?? undefined, logoName ?? undefined), tint, label, value: data.message }]

  const svg = renderBadge({
    parts,
    color,
    style: toStyle(q.get('style')),
    radius: toRadius(q.get('radius')),
    theme: themeValue,
    animate: truthy(q.get('animate')),
    sparkles: showSparkles ? data.sparkles : 0,
    delta: q.get('delta') ? { value: q.get('delta')!.slice(0, 24), color: q.get('deltaColor') ?? undefined } : data.delta,
    pulse: data.pulse,
  })
  c.header('content-type', 'image/svg+xml; charset=utf-8')
  c.header('x-content-type-options', 'nosniff')
  c.header('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'")
  return c.body(svg)
}

function mount(app: Hono, routes: Record<string, Handler>, { family, cache }: { family: string; cache: number }) {
  for (const [path, handler] of Object.entries(routes)) {
    // Name of the route's final parameter (Hono's param object order isn't reliable).
    const last = path.match(/:(\w+)(?:\{[^}]*\})?$/)?.[1]
    app.get(path, async (c) => {
      const q = new URL(c.req.url).searchParams
      const params: Record<string, string> = { ...c.req.param() }

      // A ".svg" or ".json" suffix on the last parameter picks the format.
      let format: 'svg' | 'json' = q.get('format') === 'json' ? 'json' : 'svg'
      if (last && params[last]) {
        const m = params[last].match(/^(.*)\.(svg|json)$/)
        if (m) {
          params[last] = m[1]
          format = m[2] as 'svg' | 'json'
        }
      }

      try {
        const data = await handler(params, q, envOf(c))
        return respond(c, data, q, format, Math.max(cache, data.cacheSeconds ?? 0))
      } catch (err) {
        const kind = err instanceof BadgeError ? err.kind : 'inaccessible'
        if (!(err instanceof BadgeError)) console.error(path, err)
        const data: BadgeData = { label: family, message: kind, color: kind === 'invalid' ? 'red' : 'slate' }
        return respond(c, data, q, format, ERROR_CACHE)
      }
    })
  }
}

export const app = new Hono()

app.use('*', etag({ weak: true }))

// Site pages revalidate every time (cheap thanks to the ETag), so deploys show up at once.
app.get('/', (c) => {
  c.header('cache-control', 'no-cache')
  const env = envOf(c)
  return c.html(homePage({ lending: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) }))
})
const page = (html: () => string) => (c: Context) => {
  c.header('cache-control', 'no-cache')
  return c.html(html())
}
app.get('/builder', page(builderPage))
app.get('/docs', page(docsPage))
app.get('/health', (c) => c.json({ ok: true }))
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#e3a008">${ICONS.star.body}</svg>`
app.get('/favicon.svg', (c) => {
  c.header('content-type', 'image/svg+xml')
  c.header('cache-control', 'public, max-age=604800')
  return c.body(FAVICON)
})
app.get('/favicon.ico', (c) => c.redirect('/favicon.svg', 301))
app.get('/styles', (c) => c.json(STYLES))
// Icon names for pickers: our built-ins, plus every free Hugeicons icon.
app.get('/icons', (c) => {
  c.header('cache-control', 'public, max-age=86400')
  return c.json({ builtin: Object.keys(ICONS), hugeicons: HUGEICON_NAMES })
})
// One icon as a plain 24×24 SVG (used as a CSS mask for previews, so it takes the page's text color).
app.get('/icon/:name', (c) => {
  const name = c.req.param('name').replace(/\.svg$/, '')
  const g = findIcon(name)
  if (!g) return c.notFound()
  const paint =
    g.mode === 'stroke'
      ? `fill="none" stroke="#000" stroke-width="${g.strokeWidth ?? 2.25}" stroke-linecap="round" stroke-linejoin="round"`
      : 'fill="#000"'
  c.header('content-type', 'image/svg+xml')
  c.header('cache-control', 'public, max-age=604800, immutable')
  return c.body(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" color="#000" ${paint}>${g.body}</svg>`)
})

mountDonation(app, envOf)
mount(app, staticBadges, { family: 'badge', cache: STATIC_CACHE })
mount(app, endpoint, { family: 'endpoint', cache: DEFAULT_CACHE })
mount(app, github, { family: 'github', cache: DEFAULT_CACHE })
mount(app, npm, { family: 'npm', cache: DEFAULT_CACHE })

app.notFound((c) => {
  c.status(404)
  return respond(c, { label: 'badge', message: 'unknown route', color: 'slate' }, new URL(c.req.url).searchParams, 'svg', ERROR_CACHE)
})

export default app
