// "Lend a token": visitors sign in with GitHub and the resulting token joins the
// pool that serves GitHub badges. The same idea as shields.io's /github-auth.
// The token is requested with no scopes, so it can only read public data.

import type { Context, Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { Env } from './services/core.js'
import { donateToken, githubAuthStats } from './services/github-auth.js'
import { head, ICON_ARROW, ICON_GITHUB, siteFooter, topbar } from './ui.js'

const STATE_COOKIE = 'badgely_oauth_state'

const CSS = /* css */ `
  .notice { max-width: 560px; margin: 80px auto 120px; text-align: center; }
  .notice .mark { display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: 14px;
    background: var(--accent-soft); color: var(--accent); margin-bottom: 20px; }
  .notice .mark svg { width: 24px; height: 24px; }
  .notice h1 { margin: 0; font-size: clamp(26px, 4vw, 34px); letter-spacing: -0.03em; line-height: 1.15; }
  .notice p { color: var(--muted); margin: 14px 0 0; }
  .notice .btn { margin-top: 28px; }
`

function notice(title: string, body: string, ok: boolean): string {
  const mark = ok
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
    : ICON_GITHUB
  return (
    // One tab title for every outcome; the page heading says what happened.
    head('Lend a token · Badgely.dev', title, CSS) +
    `<body>${topbar('home')}<main class="wrap"><section class="notice">
  <span class="mark">${mark}</span>
  <h1>${title}</h1>
  ${body}
  <a class="btn primary" href="/">Back to Badgely.dev ${ICON_ARROW}</a>
</section></main>${siteFooter()}</body></html>`
  )
}

export function mountDonation(app: Hono, envOf: (c: Context) => Env): void {
  app.get('/github-auth', (c) => {
    const env = envOf(c)
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
      c.status(404)
      return c.html(notice('Token lending is off here', '<p>This server has no GitHub OAuth app configured.</p>', false))
    }
    const url = new URL(c.req.url)
    const state = crypto.randomUUID()
    setCookie(c, STATE_COOKIE, state, {
      httpOnly: true,
      secure: url.protocol === 'https:',
      sameSite: 'Lax',
      path: '/github-auth',
      maxAge: 600,
    })
    const params = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID,
      redirect_uri: `${url.origin}/github-auth/done`,
      state,
      allow_signup: 'false',
    })
    return c.redirect(`https://github.com/login/oauth/authorize?${params}`, 302)
  })

  app.get('/github-auth/done', async (c) => {
    const env = envOf(c)
    const code = c.req.query('code')
    const state = c.req.query('state')
    const expected = getCookie(c, STATE_COOKIE)
    deleteCookie(c, STATE_COOKIE, { path: '/github-auth' })
    c.header('cache-control', 'no-store')
    const fail = (why: string) => {
      c.status(400)
      return c.html(notice('That didn’t work', `<p>${why} Nothing was saved.</p>`, false))
    }
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return fail('Token lending is off on this server.')
    if (!code || !state || !expected || state !== expected) return fail('The sign-in link expired or didn’t match.')

    let token: string | undefined
    try {
      const res = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': 'badgely' },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
        signal: AbortSignal.timeout(8000),
      })
      token = ((await res.json()) as { access_token?: string }).access_token
    } catch {
      return fail('GitHub could not be reached.')
    }
    if (!token) return fail('GitHub did not return a token.')
    try {
      await donateToken(token, env)
    } catch {
      return fail('GitHub did not accept the token.')
    }
    return c.html(
      notice(
        'Thank you!',
        `<p>Your token now helps serve GitHub badges for everyone, so they hit GitHub’s rate limit less often.
        It has no permissions: it can only read public data. We use at most three quarters of its hourly quota,
        keeping the rest for you.</p>
        <p>Changed your mind? Revoke it any time in your
        <a href="https://github.com/settings/applications" target="_blank" rel="noreferrer noopener">GitHub application settings</a>.</p>`,
        true,
      ),
    )
  })

  // Pool size only: never token values.
  app.get('/github-auth/status', async (c) => {
    c.header('cache-control', 'no-store')
    return c.json(await githubAuthStats(envOf(c)))
  })
}
