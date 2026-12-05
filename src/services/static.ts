import { BadgeError, type BadgeData, type Handler } from './core.js'

/**
 * Parse a static badge path: "label-message-color" or "message-color".
 * Escapes: "--" -> "-", "__" -> "_", "_" or "%20" -> space.
 */
export function parseStaticPath(spec: string): BadgeData {
  const raw = decodeURIComponent(spec.replace(/\.svg$/, ''))
  const parts = raw
    .replace(/--/g, '\u0000')
    .split('-')
    .map((s) => s.replace(/\u0000/g, '-').replace(/__/g, '\u0001').replace(/_/g, ' ').replace(/\u0001/g, '_'))

  if (parts.length === 3) return { label: parts[0], message: parts[1], color: parts[2] }
  if (parts.length === 2) return { label: '', message: parts[0], color: parts[1] }
  if (parts.length === 1 && parts[0]) return { label: '', message: parts[0] }
  throw new BadgeError('expected label-message-color', 'invalid')
}

export const staticBadges: Record<string, Handler> = {
  // A star button with your own text: /button?repo=owner/name&count=12k
  '/button': async (_p, q) => ({
    layout: 'button',
    title: (q.get('repo') ?? '').slice(0, 80),
    message: (q.get('count') ?? '0').slice(0, 12),
    logo: 'github',
  }),
  '/badge/:spec': async (p) => parseStaticPath(p.spec),
  // /badge?label=..&message=..&color=..
  '/badge': async (_p, q) => {
    const message = q.get('message')
    if (!message) throw new BadgeError('message is required', 'invalid')
    return { label: q.get('label') ?? '', message, color: q.get('color') ?? undefined, icon: q.get('icon') ?? undefined }
  },
}

// ---------------------------------------------------------------------------
// Endpoint badges: render JSON that someone else hosts.
// Compatible with the common endpoint schema: { schemaVersion: 1, label, message, color, ... }

function isPublicHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, '')
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return false
  if (/^(127|10|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return false
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return false
  if (h === '::1' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return false
  return true
}

export const endpoint: Record<string, Handler> = {
  '/endpoint': async (_p, q) => {
    const target = q.get('url')
    let url: URL
    try {
      url = new URL(target ?? '')
    } catch {
      throw new BadgeError('url is required', 'invalid')
    }
    if (url.protocol !== 'https:' || !isPublicHost(url.hostname)) throw new BadgeError('url must be public https', 'invalid')

    let res: Response
    try {
      res = await fetch(url, { headers: { accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(5000) })
    } catch {
      throw new BadgeError('unreachable', 'inaccessible')
    }
    if (!res.ok) throw new BadgeError(`upstream ${res.status}`, 'inaccessible')
    const text = await res.text()
    if (text.length > 16_384) throw new BadgeError('response too large', 'invalid')

    let json: any
    try {
      json = JSON.parse(text)
    } catch {
      throw new BadgeError('invalid json', 'invalid')
    }
    if (json?.schemaVersion !== 1 || typeof json.message !== 'string') throw new BadgeError('invalid schema', 'invalid')

    const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 200) : undefined)
    return {
      label: str(json.label) ?? '',
      message: json.message.slice(0, 200),
      color: str(json.color) ?? (json.isError ? 'red' : undefined),
      icon: str(json.icon),
      logo: str(json.namedLogo),
      cacheSeconds: typeof json.cacheSeconds === 'number' ? json.cacheSeconds : undefined,
    }
  },
}
