import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { renderBadge, STYLES, toStyle } from '../src/render/badge.js'
import { renderButton } from '../src/render/button.js'
import { mix, normalizeColor, textColorFor, tone } from '../src/render/color.js'
import { ICONS } from '../src/render/icons.js'
import { textWidth } from '../src/render/text.js'
import { age, metric, milestone, version } from '../src/services/core.js'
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
    const res = await app.request('/badge/build-passing-green?icon=check&style=neon')
    expect(res.headers.get('content-type')).toContain('image/svg+xml')
    expect(res.headers.get('cache-control')).toContain('max-age=86400')
    expect(await res.text()).toContain('build: passing')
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

  it('strips the format suffix from the last param', async () => {
    const seen = mockGitHub({ stargazers_count: 1500 })
    const res = await app.request('/github/stars/acme/widget-c.json')
    expect(seen[0]).toBe('https://api.github.com/repos/acme/widget-c')
    expect(await res.json()).toMatchObject({ label: 'stars', message: '1.5k' })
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
    expect(await (await app.request('/')).text()).toContain('githubstar.io')
  })

  it('serves the docs page with every section', async () => {
    const html = await (await app.request('/docs')).text()
    for (const id of ['quick-start', 'badges', 'styles', 'options', 'custom', 'self-host']) expect(html).toContain(`id="${id}"`)
  })

  it('renders unknown routes as a badge', async () => {
    const res = await app.request('/nope/nothing')
    expect(res.status).toBe(404)
    expect(await res.text()).toContain('unknown route')
  })
})
