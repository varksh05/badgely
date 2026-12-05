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
  /** 'button' renders "owner/repo [★ 12]"; 'star' renders one "Star on GitHub | ★ 12" button. */
  layout?: 'button' | 'star'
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

/** Minimal Cloudflare KV interface (only what the token store uses). */
export interface KV {
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
  list(opts: { prefix: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>
}

export interface Env {
  /** One token, or several separated by commas/whitespace: they form a pool. */
  GITHUB_TOKEN?: string
  /** OAuth app credentials: when set, visitors can donate a token (as on shields.io). */
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  /** Workers KV namespace for donated tokens. */
  TOKENS?: KV
}

/** Chooses credentials per upstream request and learns from each response. */
export interface Auth {
  take(): { header: string; done(res: Response): void } | null
}

/** A data-backed badge: route params + query in, badge data out. */
export type Handler = (params: Record<string, string>, query: URLSearchParams, env: Env) => Promise<BadgeData>

// Small in-process cache. On the edge each isolate has its own; the CDN cache
// (Cache-Control) does the heavy lifting.
//  - fresh for `ttl` seconds, then kept up to STALE_FOR as a fallback: if the
//    upstream fails (rate limit, outage), the last good value is served instead of an error;
//  - identical requests already in flight share one upstream call;
//  - "not found" is remembered briefly, so typos don't burn the rate limit;
//  - once GitHub says the quota is used up, we stop calling it until the reset time.
const memo = new Map<string, { at: number; ttl: number; value: unknown }>()
const missing = new Map<string, number>()
const inflight = new Map<string, Promise<unknown>>()
const blockedUntil = new Map<string, number>()
const MAX_ENTRIES = 2000
const STALE_FOR = 7 * 86400 * 1000
const MISSING_FOR = 60 * 1000

export function clearCache(): void {
  memo.clear()
  missing.clear()
  inflight.clear()
  blockedUntil.clear()
}

export async function fetchJson<T = any>(
  url: string,
  { headers = {}, ttl = 300, auth }: { headers?: Record<string, string>; ttl?: number; auth?: Auth } = {},
): Promise<T> {
  const key = (headers.accept ?? '') + ' ' + url
  const now = Date.now()
  const hit = memo.get(key)
  if (hit && now - hit.at < hit.ttl * 1000) return hit.value as T
  if ((missing.get(key) ?? 0) > now) throw new BadgeError('not found', 'not found')

  const stale = (err: BadgeError): T => {
    if (hit && now - hit.at < STALE_FOR) return hit.value as T
    throw err
  }
  let pending = inflight.get(key) as Promise<T> | undefined
  if (!pending) {
    // Pick credentials only when we really call upstream (not for cache hits).
    const cred = auth?.take() ?? null
    const quota = new URL(url).host + ' anon'
    if (!cred && (blockedUntil.get(quota) ?? 0) > now) return stale(new BadgeError('rate limited', 'inaccessible'))
    const h = cred ? { ...headers, authorization: cred.header } : headers
    pending = load<T>(url, h, cred ? null : quota, cred?.done).finally(() => inflight.delete(key))
    inflight.set(key, pending)
  }
  try {
    const value = await pending
    if (memo.size >= MAX_ENTRIES) memo.delete(memo.keys().next().value!)
    memo.delete(key)
    memo.set(key, { at: Date.now(), ttl, value })
    return value
  } catch (e) {
    const err = e instanceof BadgeError ? e : new BadgeError('upstream error', 'inaccessible')
    if (err.kind === 'not found') {
      if (missing.size >= MAX_ENTRIES) missing.delete(missing.keys().next().value!)
      missing.set(key, Date.now() + MISSING_FOR)
      throw err
    }
    return stale(err)
  }
}

async function load<T>(
  url: string,
  headers: Record<string, string>,
  quota: string | null,
  done?: (res: Response) => void,
): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      headers: { 'user-agent': 'badgely', accept: 'application/json', ...headers },
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new BadgeError('upstream unreachable', 'inaccessible')
  }
  done?.(res)
  if (res.status === 404) throw new BadgeError('not found', 'not found')
  if ((res.status === 403 || res.status === 429) && res.headers?.get?.('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
    // A pooled token's own exhaustion is tracked by the pool; only block anonymous calls here.
    if (quota) blockedUntil.set(quota, reset > Date.now() ? reset : Date.now() + 60_000)
    throw new BadgeError('rate limited', 'inaccessible')
  }
  if (!res.ok) throw new BadgeError(`upstream ${res.status}`, 'inaccessible')
  return (await res.json()) as T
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
