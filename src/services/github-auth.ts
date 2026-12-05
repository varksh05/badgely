// GitHub credentials for badge requests: the server's own token(s) plus tokens
// donated by visitors, rotated through a pool. Same approach as Shields.io's
// GitHub token pool (see token-pool.ts for credit and license).

import { BadgeError, type Auth, type Env, type KV } from './core.js'
import { recordGithubResponse, TokenPool, type Token } from './token-pool.js'

/** Where donated tokens live between restarts. */
export interface TokenStore {
  load(): Promise<string[]>
  add(token: string): Promise<void>
  remove(token: string): Promise<void>
}

export const memoryStore = (): TokenStore => {
  const set = new Set<string>()
  return {
    load: async () => [...set],
    add: async (t) => void set.add(t),
    remove: async (t) => void set.delete(t),
  }
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Workers KV: one key per token, named by its hash. */
export const kvStore = (kv: KV): TokenStore => ({
  async load() {
    const out: string[] = []
    let cursor: string | undefined
    do {
      const page = await kv.list({ prefix: 'gh-token:', cursor })
      for (const k of page.keys) {
        const v = await kv.get(k.name)
        if (v) out.push(v)
      }
      cursor = page.list_complete ? undefined : page.cursor
    } while (cursor)
    return out
  },
  add: async (t) => kv.put(`gh-token:${await sha256(t)}`, t),
  remove: async (t) => kv.delete(`gh-token:${await sha256(t)}`),
})

let store: TokenStore | null = null
let pool: TokenPool | null = null
let ready: Promise<void> | null = null

/** Use a specific store (the Node entry passes a file store). Call before serving. */
export function setTokenStore(s: TokenStore): void {
  store = s
}

/** Forget the pool (tests). */
export function resetGithubAuth(): void {
  pool = null
  ready = null
  store = null
}

const envTokens = (env: Env) => (env.GITHUB_TOKEN ?? '').split(/[\s,]+/).filter(Boolean)

async function init(env: Env): Promise<TokenPool> {
  if (!ready) {
    store ??= env.TOKENS ? kvStore(env.TOKENS) : memoryStore()
    const p = new TokenPool(25)
    pool = p
    ready = (async () => {
      for (const t of envTokens(env)) p.add(t, 'env')
      try {
        for (const t of await store!.load()) p.add(t, 'donated')
      } catch (e) {
        console.error('could not load donated GitHub tokens', e)
      }
    })()
  }
  await ready
  return pool!
}

function onInvalidated(token: Token): void {
  // A donated token that keeps failing was revoked by its owner: forget it.
  if (token.source === 'donated') store?.remove(token.id).catch(() => {})
}

/** Credentials for the next GitHub API call, or undefined to go anonymous. */
export async function githubAuth(env: Env): Promise<Auth | undefined> {
  const p = await init(env)
  if (p.size === 0) return undefined
  return {
    take() {
      let token: Token
      try {
        token = p.next()
      } catch {
        return null // every token is used up until its reset: fall back to anonymous
      }
      return { header: `Bearer ${token.id}`, done: (res) => recordGithubResponse(p, token, res, onInvalidated) }
    },
  }
}

/** Add a token a visitor donated, after checking that GitHub accepts it. */
export async function donateToken(token: string, env: Env): Promise<void> {
  const res = await fetch('https://api.github.com/rate_limit', {
    headers: { authorization: `Bearer ${token}`, 'user-agent': 'badgely', accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new BadgeError('token rejected by GitHub', 'invalid')
  const p = await init(env)
  if (p.add(token, 'donated')) await store!.add(token)
}

/** Pool size for the status endpoint. Never exposes tokens. */
export async function githubAuthStats(env: Env): Promise<{ tokens: number; usable: number; donated: number }> {
  return (await init(env)).stats()
}
