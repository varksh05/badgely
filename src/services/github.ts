import { githubAuth } from './github-auth.js'
import { age, BadgeError, fetchJson, metric, milestone, version, type Env, type Handler } from './core.js'

async function api(path: string, env: Env, ttl = 600, accept = 'application/vnd.github+json'): Promise<any> {
  const headers: Record<string, string> = { accept, 'x-github-api-version': '2022-11-28' }
  return fetchJson(`https://api.github.com${path}`, { headers, ttl, auth: await githubAuth(env) })
}

const repo = (p: Record<string, string>) => `/repos/${encodeURIComponent(p.owner)}/${encodeURIComponent(p.repo)}`

/**
 * Stars gained in the last 7 days, from the newest stargazers (last two pages).
 * Returns e.g. "+42/wk", "+200/wk+" when the window is saturated, or undefined.
 * GitHub only pages through the first 40k stargazers, so huge repos skip this.
 */
async function weeklyStars(p: Record<string, string>, env: Env, total: number): Promise<string | undefined> {
  const perPage = 100
  const lastPage = Math.ceil(total / perPage)
  if (lastPage < 1 || lastPage > 400) return undefined
  const pages = [lastPage, lastPage - 1].filter((n) => n >= 1)
  const accept = 'application/vnd.github.star+json'
  const lists = await Promise.all(pages.map((n) => api(`${repo(p)}/stargazers?per_page=${perPage}&page=${n}`, env, 3600, accept)))
  const since = Date.now() - 7 * 86400_000
  const seen = lists.flat() as { starred_at: string }[]
  const recent = seen.filter((s) => Date.parse(s.starred_at) >= since).length
  if (recent === 0) return undefined
  return `+${metric(recent)}${recent === seen.length && total > seen.length ? '+' : ''}/wk`
}

// A few common language colors for the repo card dot.
const LANG: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Rust: '#dea584',
  Go: '#00add8',
  Java: '#b07219',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Dart: '#00b4ab',
  Zig: '#ec915c',
  Elixir: '#6e4a7e',
  Shell: '#89e051',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  HTML: '#e34c26',
  CSS: '#663399',
}

export const github: Record<string, Handler> = {
  '/github/stars/:owner/:repo': async (p, q, env) => {
    const r = await api(repo(p), env)
    const n: number = r.stargazers_count
    let delta: { value: string } | undefined
    if (q.has('trend')) {
      const v = await weeklyStars(p, env, n).catch(() => undefined)
      if (v) delta = { value: v }
    }
    return { label: 'stars', message: metric(n), color: 'gold', icon: 'star', tint: 'gold', sparkles: milestone(n), delta }
  },

  '/github/forks/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env)
    return { label: 'forks', message: metric(r.forks_count), color: 'indigo', icon: 'fork' }
  },

  '/github/watchers/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env)
    return { label: 'watchers', message: metric(r.subscribers_count), color: 'teal', icon: 'eye' }
  },

  '/github/license/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env, 3600)
    const id = r.license?.spdx_id
    if (!id || id === 'NOASSERTION') return { label: 'license', message: r.license ? 'other' : 'none', color: 'slate', icon: 'scale' }
    return { label: 'license', message: id, color: 'green', icon: 'scale' }
  },

  '/github/release/:owner/:repo': async (p, q, env) => {
    let list: any[] = []
    try {
      list = q.has('include_prereleases')
        ? await api(`${repo(p)}/releases?per_page=1`, env)
        : [await api(`${repo(p)}/releases/latest`, env)]
    } catch (err) {
      if (!(err instanceof BadgeError && err.kind === 'not found')) throw err
    }
    if (list[0]) return { label: 'release', ...version(list[0].tag_name), icon: 'tag' }
    // No GitHub releases (some projects, Shields included, only push tags): show the newest tag.
    const tags = await api(`${repo(p)}/tags?per_page=1`, env)
    if (!tags[0]) throw new BadgeError('no releases or tags', 'not found')
    const tag: string = tags[0].name
    return { label: 'release', message: version(tag).message, color: /^v?\d/.test(tag) ? version(tag).color : 'blue', icon: 'tag' }
  },

  '/github/last-commit/:owner/:repo': async (p, q, env) => {
    const branch = q.get('branch')
    const commits = await api(`${repo(p)}/commits?per_page=1${branch ? `&sha=${encodeURIComponent(branch)}` : ''}`, env)
    if (!commits[0]) throw new BadgeError('no commits', 'not found')
    return { label: 'last commit', ...age(commits[0].commit.committer.date), icon: 'history' }
  },

  '/github/contributors/:owner/:repo': async (p, _q, env) => {
    const list = await api(`${repo(p)}/contributors?per_page=100&anon=1`, env, 3600)
    return { label: 'contributors', message: list.length >= 100 ? '100+' : String(list.length), color: 'purple', icon: 'users' }
  },

  '/github/actions/:owner/:repo/:workflow': async (p, q, env) => {
    const branch = q.get('branch')
    const runs = await api(
      `${repo(p)}/actions/workflows/${encodeURIComponent(p.workflow)}/runs?per_page=1${branch ? `&branch=${encodeURIComponent(branch)}` : ''}`,
      env,
      120,
    )
    const run = runs.workflow_runs?.[0]
    if (!run) return { label: 'build', message: 'no runs', color: 'slate', icon: 'dot' }
    const state: string = run.status === 'completed' ? run.conclusion : run.status
    const running = state === 'in_progress' || state === 'queued'
    const look: Record<string, [string, string, string]> = {
      success: ['passing', 'green', 'check'],
      failure: ['failing', 'red', 'x'],
      timed_out: ['timed out', 'orange', 'x'],
      cancelled: ['cancelled', 'slate', 'dot'],
      skipped: ['skipped', 'slate', 'dot'],
      in_progress: ['running', 'yellow', 'dot'],
      queued: ['queued', 'yellow', 'dot'],
    }
    const [message, color, icon] = look[state] ?? [state.replace(/_/g, ' '), 'slate', 'dot']
    return { label: 'build', message, color, icon, pulse: running, cacheSeconds: running ? 60 : 120 }
  },

  // GitHub-style header:  [mark] owner/repo  [ ★ 12 ]
  '/github/button/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env)
    const n: number = r.stargazers_count
    return { layout: 'button', title: r.full_name, message: metric(n), logo: 'github', sparkles: milestone(n) }
  },

  // One GitHub-style button:  [mark Star on GitHub | ★ 12 ]
  '/github/star/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env)
    const n: number = r.stargazers_count
    return { layout: 'star', title: 'Star on GitHub', message: metric(n), logo: 'github', sparkles: milestone(n) }
  },

  // Several stats in one chip: ★ 33k · fork 1.1k · ● TypeScript
  '/github/repo/:owner/:repo': async (p, _q, env) => {
    const r = await api(repo(p), env)
    const parts = [
      { icon: 'star', tint: 'gold', value: metric(r.stargazers_count) },
      { icon: 'fork', value: metric(r.forks_count) },
    ]
    if (r.language) parts.push({ icon: 'circle', tint: LANG[r.language] ?? '#8c959f', value: r.language })
    return { message: '', parts, color: 'slate', sparkles: milestone(r.stargazers_count) }
  },
}
