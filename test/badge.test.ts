import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { renderBadge, STYLES, toRadius, toStyle } from '../src/render/badge.js'
import { renderButton } from '../src/render/button.js'
import { mix, normalizeColor, textColorFor, tone } from '../src/render/color.js'
import { ICONS } from '../src/render/icons.js'
import { textWidth } from '../src/render/text.js'
import { age, clearCache, metric, milestone, version } from '../src/services/core.js'
import { parseStaticPath } from '../src/services/static.js'

const width = (svg: string) => Number(svg.match(/width="(\d+)"/)![1])

describe('colors', () => {
  it('normalizes names, hex, rgb and hsl', () => {
    expect(normalizeColor('blue')).toBe('#0969da')
    expect(normalizeColor('f00')).toBe('#ff0000')
    expect(normalizeColor('#AbCdEf')).toBe('#abcdef')
    expect(normalizeColor('rgb(255, 0, 0)')).toBe('#ff0000')
    expect(normalizeColor('hsl(120, 100%, 50%)')).toBe('#00ff00')
  })
  it('rejects anything that could inject markup', () => {
    expect(normalizeColor('red"/><script>')).toBeUndefined()
    expect(normalizeColor('url(#x)')).toBeUndefined()
  })
  it('mixes and clamps tone', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(tone('#ffffff', { max: 30 })).toBe('#4d4d4d')
    expect(textColorFor('#ffffff')).toBe('#1f2328')
  })
})

describe('text measurement', () => {
  it('bold is wider than regular, and grows with length', () => {
    expect(textWidth('hello', 11, true)).toBeGreaterThan(textWidth('hello', 11))
    expect(textWidth('hello world', 11)).toBeGreaterThan(textWidth('hello', 11))
    expect(textWidth('★', 11)).toBeGreaterThan(0) // fallback width
  })
})

describe('renderBadge', () => {
  const star = { icon: ICONS.star, tint: 'gold', label: 'stars', value: '33k' }

  it.each(STYLES)('renders %s', (style) => {
    const svg = renderBadge({ parts: [star], color: 'gold', style })
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg.endsWith('</svg>')).toBe(true)
    expect(svg).toContain('aria-label="stars: 33k"')
  })

  it('takes a corner radius, clamped to square … pill', () => {
    const bg = (svg: string) => svg.match(/<rect class="bg"[^>]*rx="([\d.]+)"/)?.[1]
    expect(bg(renderBadge({ parts: [star] }))).toBe('11')
    expect(bg(renderBadge({ parts: [star], style: 'mono' }))).toBe('6')
    expect(bg(renderBadge({ parts: [star], radius: 4 }))).toBe('4')
    expect(bg(renderBadge({ parts: [star], radius: 0, style: 'neon' }))).toBe('0')
    expect(renderBadge({ parts: [star], radius: 0, style: 'neon' })).not.toMatch(/rx="-/)
    expect(toRadius('99')).toBe(11)
    expect(toRadius('-3')).toBe(0)
    expect(toRadius('abc')).toBeUndefined()
    expect(toRadius(null)).toBeUndefined()
  })

  it('adapts to dark mode unless a theme is forced', () => {
    expect(renderBadge({ parts: [star] })).toContain('prefers-color-scheme:dark')
    expect(renderBadge({ parts: [star], theme: 'light' })).not.toContain('prefers-color-scheme')
  })

  it('draws milestone sparkles and only animates when asked', () => {
    const still = renderBadge({ parts: [star], sparkles: 2 })
    expect(still.match(/class="sp"/g)).toHaveLength(2)
    expect(still).not.toContain('@keyframes')
    const moving = renderBadge({ parts: [star], sparkles: 3, animate: true })
    expect(moving).toContain('@keyframes')
    expect(moving).toContain('prefers-reduced-motion')
  })

  it('adds a trend chip and widens for it', () => {
    const plain = renderBadge({ parts: [star] })
    const trend = renderBadge({ parts: [star], delta: { value: '+120/wk' } })
    expect(trend).toContain('+120/wk')
    expect(width(trend)).toBeGreaterThan(width(plain))
  })

  it('renders several parts with separators', () => {
    const svg = renderBadge({ parts: [star, { icon: ICONS.fork, value: '1.2k' }, { value: 'TypeScript' }] })
    expect(svg.match(/class="sep"/g)).toHaveLength(2)
  })

  it('renders a live pulse dot', () => {
    expect(renderBadge({ parts: [{ label: 'build', value: 'running' }], pulse: true, animate: true })).toContain('class="pr ic"')
  })

  it('escapes text', () => {
    const svg = renderBadge({ parts: [{ label: '<b>', value: '"&"' }] })
    expect(svg).not.toContain('<b>')
    expect(svg).toContain('&lt;b&gt;')
  })

  it('maps legacy style names', () => {
    expect(toStyle('flat')).toBe('solid')
    expect(toStyle('neon')).toBe('neon')
    expect(toStyle('nonsense')).toBe('soft')
  })
})

describe('renderButton', () => {
  it('draws title, star and count, light/dark aware', () => {
    const svg = renderButton({ title: 'varksh05/neramjs', count: '0' })
    expect(svg).toContain('>varksh05/neramjs<')
    expect(svg).toContain('>0<')
    expect(svg).toContain('prefers-color-scheme:dark')
  })
  it('gets narrower without a title', () => {
    expect(width(renderButton({ title: '', count: '12' }))).toBeLessThan(width(renderButton({ title: 'a/b', count: '12' })))
  })
})

describe('icons', () => {
  it('finds built-ins first, then any Hugeicons name, loosely', async () => {
    const { findIcon, ICONS: builtins } = await import('../src/render/icons.js')
    expect(findIcon('star')).toBe(builtins.star)
    expect(findIcon('hi:star')).not.toBe(builtins.star)
    const rocket = findIcon('rocket-01')
    expect(rocket?.body).toContain('<path')
    expect(findIcon('Rocket01')?.body).toBe(rocket?.body)
    expect(findIcon('rocket_01')?.body).toBe(rocket?.body)
    expect(findIcon('definitely-not-an-icon')).toBeUndefined()
  })
})

describe('static path parsing', () => {
  it('handles label-message-color and escapes', () => {
    expect(parseStaticPath('build-passing-green')).toEqual({ label: 'build', message: 'passing', color: 'green' })
    expect(parseStaticPath('made_with-love-pink')).toEqual({ label: 'made with', message: 'love', color: 'pink' })
    expect(parseStaticPath('a--b-c__d-red')).toEqual({ label: 'a-b', message: 'c_d', color: 'red' })
    expect(parseStaticPath('only-blue')).toEqual({ label: '', message: 'only', color: 'blue' })
  })
})

describe('formatters', () => {
  it('metric', () => {
    expect(metric(999)).toBe('999')
    expect(metric(1234)).toBe('1.2k')
    expect(metric(5_400_000)).toBe('5.4M')
  })
  it('milestone', () => {
    expect([0, 999, 1000, 10_000, 100_000].map(milestone)).toEqual([0, 0, 1, 2, 3])
  })
  it('version', () => {
    expect(version('1.2.3')).toEqual({ message: 'v1.2.3', color: 'blue' })
    expect(version('0.4.0').color).toBe('orange')
  })
  it('age', () => {
    const now = Date.parse('2026-12-05T00:00:00Z')
    expect(age('2026-12-04T00:00:00Z', now).message).toBe('1 day ago')
    expect(age('2024-12-01T00:00:00Z', now).color).toBe('red')
  })
})

describe('http', () => {
  const original = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = original
    clearCache()
  })
  function mockGitHub(body: object) {
    const seen: string[] = []
    globalThis.fetch = (async (u: string) => {
      seen.push(String(u))
      return new Response(JSON.stringify(body), { status: 200 })
    }) as typeof fetch
    return seen
  }

  it('serves static badges with long caching', async () => {
    const sq = await (await app.request('/badge/build-passing-green?radius=3')).text()
    expect(sq).toMatch(/<rect class="bg"[^>]*rx="3"/)
    const res = await app.request('/badge/build-passing-green?icon=check&style=neon')
    expect(res.headers.get('content-type')).toContain('image/svg+xml')
    expect(res.headers.get('cache-control')).toContain('max-age=86400')
    expect(await res.text()).toContain('build: passing')
  })

  it('falls back to the newest tag when a repo has no GitHub releases', async () => {
    globalThis.fetch = (async (u: string) =>
      String(u).includes('/releases/latest')
        ? new Response('{}', { status: 404 })
        : new Response(JSON.stringify([{ name: 'server-2026-08-21' }]), { status: 200 })) as typeof fetch
    const res = await app.request('/github/release/tagonly/repo.json')
    expect(await res.json()).toMatchObject({ label: 'release', message: 'server-2026-08-21', color: 'blue' })
  })

  it('returns endpoint-compatible JSON', async () => {
    const res = await app.request('/badge/build-passing-green.json')
    expect(await res.json()).toMatchObject({ schemaVersion: 1, label: 'build', message: 'passing', color: 'green' })
  })

  it('stars badge gets a gold star and milestone sparkles', async () => {
    const seen = mockGitHub({ stargazers_count: 12_345 })
    const svg = await (await app.request('/github/stars/acme/widget-a')).text()
    expect(seen[0]).toBe('https://api.github.com/repos/acme/widget-a')
    expect(svg).toContain('stars: 12k')
    expect(svg).toContain('class="gd"')
    expect(svg.match(/class="sp"/g)).toHaveLength(2)
  })

  it('star button shows the repo name and count', async () => {
    mockGitHub({ stargazers_count: 0, full_name: 'varksh05/neramjs' })
    const svg = await (await app.request('/github/button/varksh05/neramjs-b')).text()
    expect(svg).toContain('>varksh05/neramjs<')
    expect(svg).toContain('>0<')
  })

  it('static star button renders without GitHub', async () => {
    const svg = await (await app.request('/button?repo=you/repo&count=12k')).text()
    expect(svg).toContain('>you/repo<')
    expect(svg).toContain('>12k<')
  })

  it('serves the last good value when GitHub rate-limits, then stops calling it', async () => {
    let calls = 0
    let limited = false
    globalThis.fetch = (async () => {
      calls++
      if (limited)
        return new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Date.now() / 1000 + 600) } })
      return new Response(JSON.stringify({ stargazers_count: 4200 }), { status: 200 })
    }) as typeof fetch
    expect(await (await app.request('/github/stars/acme/stale-a?cacheSeconds=0')).text()).toContain('stars: 4.2k')
    // Force the cached entry past its freshness window.
    const realNow = Date.now
    Date.now = () => realNow() + 3600_000
    try {
      limited = true
      expect(await (await app.request('/github/stars/acme/stale-a')).text()).toContain('stars: 4.2k')
      const before = calls
      // A repo we have never seen: the quota is known to be gone, so no call is made.
      expect(await (await app.request('/github/stars/acme/never-seen')).text()).toContain('inaccessible')
      expect(calls).toBe(before)
    } finally {
      Date.now = realNow
    }
  })

  it('shares one upstream call between identical requests in flight', async () => {
    const seen = mockGitHub({ stargazers_count: 10 })
    await Promise.all([1, 2, 3, 4].map(() => app.request('/github/stars/acme/dedupe')))
    expect(seen.filter((u) => u.endsWith('/acme/dedupe'))).toHaveLength(1)
  })

  it('remembers "not found" briefly', async () => {
    let calls = 0
    globalThis.fetch = (async () => (calls++, new Response('{}', { status: 404 }))) as typeof fetch
    await app.request('/github/stars/acme/typo')
    await app.request('/github/stars/acme/typo')
    expect(calls).toBe(1)
  })

  it('strips the format suffix from the last param', async () => {
    const seen = mockGitHub({ stargazers_count: 1500 })
    const res = await app.request('/github/stars/acme/widget-c.json')
    expect(seen[0]).toBe('https://api.github.com/repos/acme/widget-c')
    expect(await res.json()).toMatchObject({ label: 'stars', message: '1.5k' })
  })

  it('renders Hugeicons in badges and the star button, and serves single icons', async () => {
    expect(await (await app.request('/badge/launch-today-violet?icon=rocket-01')).text()).toContain('stroke-width="2"')
    expect(await (await app.request('/button?repo=a/b&count=1&icon=rocket-01')).text()).toContain('stroke-width="2"')
    const one = await app.request('/icon/rocket-01.svg')
    expect(one.headers.get('content-type')).toContain('image/svg+xml')
    expect(((await (await app.request('/icons')).json()) as { hugeicons: string[] }).hugeicons.length).toBeGreaterThan(6000)
  })

  it('applies query overrides', async () => {
    const svg = await (await app.request('/badge/a-b-red?label=custom&logo=rust')).text()
    expect(svg).toContain('custom: b')
    expect(svg).toContain('<path')
  })

  it('refuses private endpoint URLs', async () => {
    expect(await (await app.request('/endpoint?url=https://127.0.0.1/x.json')).text()).toContain('invalid')
  })

  it('serves the builder page', async () => {
    expect(await (await app.request('/')).text()).toContain('badgely.dev')
  })

  it('serves the docs page with every section', async () => {
    const html = await (await app.request('/docs')).text()
    for (const id of ['quick-start', 'badges', 'styles', 'options', 'custom', 'caching', 'self-host', 'credits']) expect(html).toContain(`id="${id}"`)
  })

  it('serves the builder on its own page', async () => {
    const html = await (await app.request('/builder')).text()
    expect(html).toContain('id="build"')
    expect(await (await app.request('/')).text()).not.toContain('id="build"')
  })

  it('animated badges get a sweep and an icon pop', async () => {
    const svg = await (await app.request('/badge/made_with-love-pink?icon=star&animate')).text()
    expect(svg).toContain('class="sh"')
    expect(svg).toContain('class="ip"')
    expect(await (await app.request('/badge/made_with-love-pink?icon=star')).text()).not.toContain('class="sh"')
  })

  it('renders unknown routes as a badge', async () => {
    const res = await app.request('/nope/nothing')
    expect(res.status).toBe(404)
    expect(await res.text()).toContain('unknown route')
  })
})

describe('star button color', () => {
  it('keeps GitHub gold by default and recolors the star with ?color=', async () => {
    const { renderButton } = await import('../src/render/button.js')
    expect(renderButton({ title: 'a/b', count: '1k' })).toContain('#e3a008')
    const pink = renderButton({ title: 'a/b', count: '1k', color: '#ec4899' })
    expect(pink).toContain('color:#ec4899')
    expect(pink).not.toContain('#e3a008')
  })
})

describe('Star on GitHub button', () => {
  it('draws one box with the text, a divider, and the count', () => {
    const svg = renderButton({ title: 'Star on GitHub', mark: ICONS.star, count: '1.2k', split: true, theme: 'light' })
    expect(svg).toContain('>Star on GitHub</text>')
    expect(svg).toContain('class="dv"')
    expect(svg).toContain('>1.2k</text>')
    expect(svg.match(/class="bb"/g)).toHaveLength(1)
    expect(svg).toContain('fill:#ffffff')
  })

  it('looks different from the repo header button', () => {
    const a = renderButton({ title: 'x', count: '1', split: true })
    const b = renderButton({ title: 'x', count: '1' })
    expect(a).not.toEqual(b)
    expect(b).not.toContain('class="dv"')
  })
})
