// Node only: keep donated GitHub tokens in a local JSON file (git-ignored),
// so they survive restarts. Workers use KV instead (see services/github-auth.ts).
import { chmod, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { TokenStore } from './services/github-auth.js'

export function fileStore(path: string): TokenStore {
  let tokens: Set<string> | null = null
  let writing = Promise.resolve()

  async function read(): Promise<Set<string>> {
    if (!tokens) {
      try {
        const list = JSON.parse(await readFile(path, 'utf8'))
        tokens = new Set(Array.isArray(list) ? list.filter((t) => typeof t === 'string') : [])
      } catch {
        tokens = new Set()
      }
    }
    return tokens
  }

  // Writes are queued, and go through a temp file so a crash never leaves half a file.
  const save = () =>
    (writing = writing.then(async () => {
      await mkdir(dirname(path), { recursive: true })
      const tmp = `${path}.tmp`
      await writeFile(tmp, JSON.stringify([...(tokens ?? [])]), { mode: 0o600 })
      await rename(tmp, path)
      await chmod(path, 0o600)
    }))

  return {
    load: async () => [...(await read())],
    add: async (t) => {
      ;(await read()).add(t)
      await save()
    },
    remove: async (t) => {
      ;(await read()).delete(t)
      await save()
    },
  }
}
