import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearCache } from '../src/services/core.js'
import { resetGithubAuth } from '../src/services/github-auth.js'
import { recordGithubResponse, TokenPool } from '../src/services/token-pool.js'

const headers = (limit: number, remaining: number, reset: number) =>
  new Headers({ 'x-ratelimit-limit': String(limit), 'x-ratelimit-remaining': String(remaining), 'x-ratelimit-reset': String(reset) })
const later = () => Math.floor(Date.now() / 1000) + 3600

describe('TokenPool (ported from Shields)', () => {
  it('uses one token per batch, then rotates', () => {
    const pool = new TokenPool(2)
    pool.add('a', 'env')
    pool.add('b', 'env')
    expect([1, 2, 3, 4, 5].map(() => pool.next().id)).toEqual(['a', 'a', 'b', 'b', 'a'])
  })

  it('skips exhausted tokens and throws when all are used up', () => {
    const pool = new TokenPool(5)
    pool.add('a', 'env')
    const t = pool.next()
    // 5000 limit, 1000 left: minus the 25% reserve (1250) it's already exhausted.
    recordGithubResponse(pool, t, { status: 200, headers: headers(5000, 1000, later()) }, () => {})
    expect(t.isExhausted).toBe(true)
    expect(() => {
      for (let i = 0; i < 10; i++) pool.next()
    }).toThrow('exhausted')
  })

  it('evicts a token after three 401s in a row', () => {
    const pool = new TokenPool(1)
    pool.add('a', 'donated')
    pool.add('b', 'env')
    const evicted: string[] = []
    for (let i = 0; i < 6; i++) {
      const t = pool.next()
      if (t.id === 'a') recordGithubResponse(pool, t, { status: 401, headers: new Headers() }, (x) => evicted.push(x.id))
    }
    expect(evicted).toEqual(['a'])
    expect(pool.stats()).toEqual({ tokens: 1, usable: 1, donated: 0 })
  })
})

describe('GitHub auth wiring', () => {
  const original = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = original
    delete process.env.GITHUB_TOKEN
    delete process.env.GITHUB_CLIENT_ID
    delete process.env.GITHUB_CLIENT_SECRET
    clearCache()
    resetGithubAuth()
  })

  it('sends pooled tokens to GitHub, rotating between them', async () => {
    process.env.GITHUB_TOKEN = 'tok-1, tok-2'
    const auths: string[] = []
    globalThis.fetch = (async (_u: string, init: RequestInit) => {
      auths.push(new Headers(init.headers).get('authorization') ?? '')
      return new Response(JSON.stringify({ stargazers_count: 1 }), { status: 200, headers: headers(5000, 4999, later()) })
    }) as typeof fetch
    for (let i = 0; i < 30; i++) await app.request(`/github/stars/acme/pool-${i}`)
    expect(new Set(auths)).toEqual(new Set(['Bearer tok-1', 'Bearer tok-2']))
    expect(await (await app.request('/github-auth/status')).json()).toEqual({ tokens: 2, usable: 2, donated: 0 })
  })

  it('token lending is off without an OAuth app', async () => {
    expect((await app.request('/github-auth')).status).toBe(404)
    expect(await (await app.request('/')).text()).not.toContain('Lend my token')
  })

  it('starts the OAuth flow with a state cookie, and rejects a mismatched state', async () => {
    process.env.GITHUB_CLIENT_ID = 'cid'
    process.env.GITHUB_CLIENT_SECRET = 'secret'
    const res = await app.request('http://localhost/github-auth')
    expect(res.status).toBe(302)
    const location = new URL(res.headers.get('location')!)
    expect(location.origin + location.pathname).toBe('https://github.com/login/oauth/authorize')
    expect(location.searchParams.get('scope')).toBeNull()
    expect(res.headers.get('set-cookie')).toContain(location.searchParams.get('state')!)
    const done = await app.request('http://localhost/github-auth/done?code=x&state=wrong', { headers: { cookie: 'badgely_oauth_state=right' } })
    expect(done.status).toBe(400)
    expect(await (await app.request('/')).text()).toContain('Lend my token')
  })

  it('credits Shields on the home page', async () => {
    expect(await (await app.request('/')).text()).toContain('Built by a fan of')
  })
})
