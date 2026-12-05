import { serve } from '@hono/node-server'
import { app } from './app.js'
import { setTokenStore } from './services/github-auth.js'
import { fileStore } from './token-file.js'

// Local secrets (GITHUB_TOKEN) from .env or .dev.vars, if present. Both are git-ignored.
for (const file of ['.env', '.dev.vars']) {
  try {
    process.loadEnvFile(file)
  } catch {
    // no such file: fine
  }
}

// Donated tokens (see /github-auth) are kept here between restarts.
setTokenStore(fileStore(process.env.GITHUB_TOKEN_FILE ?? '.data/github-tokens.json'))

const port = Number(process.env.PORT ?? 8787)
serve({ fetch: app.fetch, port }, () => {
  console.log(`Badgely.dev running at http://localhost:${port}`)
  if (!process.env.GITHUB_TOKEN) {
    console.log('No GITHUB_TOKEN set: GitHub allows 60 requests/hour. Add one to .env to lift it to 5,000.')
  }
})
