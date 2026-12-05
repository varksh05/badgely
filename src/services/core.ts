// Shared pieces for data-backed badges: result type, errors, cached fetch, formatters.

export interface BadgePart {
  /** Interface icon name (see render/icons.ts). */
  icon?: string
  /** Brand logo slug (Simple Icons). */
  logo?: string
  /** 'gold' or a color for the icon. */
  tint?: string
  label?: string
  value: string
}

export interface BadgeData {
  label?: string
  message: string
  color?: string
  icon?: string
  logo?: string
  tint?: string
  /** Milestone sparkles around the icon, 0–3. */
  sparkles?: number
  /** Trend chip, e.g. "+120/wk". */
  delta?: { value: string; color?: string }
  /** Live dot (something is running right now). */
  pulse?: boolean
  /** Several stats in one chip; overrides label/message/icon when present. */
  parts?: BadgePart[]
  /** 'button' renders the "owner/repo [★ 12]" layout instead of a chip. */
  layout?: 'button'
  /** Text beside the button layout. */
  title?: string
  /** Seconds the result may be cached for. */
  cacheSeconds?: number
}

export class BadgeError extends Error {
  constructor(
    message: string,
    public readonly kind: 'not found' | 'inaccessible' | 'invalid' = 'inaccessible',
  ) {
    super(message)
  }
}

export interface Env {
  GITHUB_TOKEN?: string
}

/** A data-backed badge: route params + query in, badge data out. */
export type Handler = (params: Record<string, string>, query: URLSearchParams, env: Env) => Promise<BadgeData>

// Small in-process cache. On the edge each isolate has its own; the CDN cache
// (Cache-Control) does the heavy lifting.
const memo = new Map<string, { at: number; ttl: number; value: unknown }>()
const MAX_ENTRIES = 2000

export async function fetchJson<T = any>(
  url: string,
  { headers = {}, ttl = 300 }: { headers?: Record<string, string>; ttl?: number } = {},
): Promise<T> {
  const key = (headers.accept ?? '') + ' ' + url
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < hit.ttl * 1000) return hit.value as T

  let res: Response
  try {
    res = await fetch(url, {
      headers: { 'user-agent': 'githubstar-badges', accept: 'application/json', ...headers },
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new BadgeError('upstream unreachable', 'inaccessible')
  }
  if (res.status === 404) throw new BadgeError('not found', 'not found')
  if (!res.ok) throw new BadgeError(`upstream ${res.status}`, 'inaccessible')

  const value = (await res.json()) as T
  if (memo.size >= MAX_ENTRIES) memo.delete(memo.keys().next().value!)
  memo.set(key, { at: Date.now(), ttl, value })
  return value
}

/** 1234 -> "1.2k", 5_400_000 -> "5.4M" */
export function metric(n: number): string {
  const units = ['', 'k', 'M', 'B', 'T']
  let i = 0
  let v = n
  while (Math.abs(v) >= 1000 && i < units.length - 1) {
    v /= 1000
    i++
  }
  const s = i === 0 ? String(Math.round(v)) : v < 10 ? v.toFixed(1).replace(/\.0$/, '') : String(Math.round(v))
  return s + units[i]
}

/** Sparkles earned at 1k, 10k and 100k. */
export function milestone(n: number): number {
  return n >= 100_000 ? 3 : n >= 10_000 ? 2 : n >= 1_000 ? 1 : 0
}

/** Prefix "v", and color pre-releases orange. */
export function version(v: string): { message: string; color: string } {
  const clean = v.replace(/^v/i, '')
  const pre = /-|^0\./.test(clean)
  return { message: /^\d/.test(clean) ? `v${clean}` : v, color: pre ? 'orange' : 'blue' }
}

/** ISO date -> "3 days ago", colored by freshness. */
export function age(iso: string, now = Date.now()): { message: string; color: string } {
  const sec = Math.max(0, (now - Date.parse(iso)) / 1000)
  const steps: [number, string][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.35, 'week'],
    [12, 'month'],
    [Infinity, 'year'],
  ]
  let v = sec
  let unit = 'second'
  for (const [size, name] of steps) {
    unit = name
    if (v < size) break
    v /= size
  }
  const n = Math.floor(v)
  const message = sec < 60 ? 'just now' : `${n} ${unit}${n === 1 ? '' : 's'} ago`
  const days = sec / 86400
  const color = days < 7 ? 'brightgreen' : days < 30 ? 'green' : days < 180 ? 'yellow' : days < 365 ? 'orange' : 'red'
  return { message, color }
}
