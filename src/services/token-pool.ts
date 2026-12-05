// A pool of rate-limited API tokens.
//
// Ported to TypeScript from Shields.io (https://github.com/badges/shields),
// core/token-pooling/token-pool.js and services/github/github-api-provider.js.
// Copyright Shields.io contributors, licensed under the Apache License 2.0
// (see licenses/shields-APACHE-2.0.txt). Changes from the original: TypeScript,
// a sorted array instead of the priorityqueuejs dependency, and Web Crypto for
// hashing so it runs on Cloudflare Workers as well as Node.
//
// Thank you, Shields. Badgely.dev exists because your code is open.

const nowSeconds = () => Math.floor(Date.now() / 1000)

/** Never reset: the sentinel used until the first response tells us the real reset time. */
const NEVER = Number.MAX_SAFE_INTEGER

export class Token {
  usesRemaining: number
  nextReset: number
  isValid = true
  failedAttempts = 0
  private frozen = false

  constructor(
    readonly id: string,
    /** Where it came from: the server's own env, or donated by a user. */
    readonly source: 'env' | 'donated',
    usesRemaining: number,
    nextReset = NEVER,
  ) {
    this.usesRemaining = usesRemaining
    this.nextReset = nextReset
  }

  get hasReset(): boolean {
    return nowSeconds() >= this.nextReset
  }

  get isExhausted(): boolean {
    return this.usesRemaining <= 0 && !this.hasReset
  }

  /**
   * Record fresh quota numbers. Responses can arrive out of order, so keep the
   * worst case for the current window and ignore anything older.
   */
  update(usesRemaining: number, nextReset: number): void {
    if (!Number.isInteger(usesRemaining) || !Number.isInteger(nextReset) || this.frozen) return
    if (this.nextReset === NEVER || nextReset > this.nextReset) {
      this.nextReset = nextReset
      this.usesRemaining = usesRemaining
    } else if (nextReset === this.nextReset) {
      this.usesRemaining = Math.min(this.usesRemaining, usesRemaining)
    }
  }

  invalidate(): void {
    this.isValid = false
  }

  /** Freeze quota while waiting in the reset queue, so its ordering stays valid. */
  freeze(): void {
    this.frozen = true
  }

  unfreeze(): void {
    this.frozen = false
  }
}

/**
 * Hands out tokens in batches: one token serves `batchSize` requests (so it
 * can be used concurrently), then goes to the back of the queue. Exhausted
 * tokens wait, ordered by reset time, until their quota comes back.
 */
export class TokenPool {
  private byId = new Map<string, Token>()
  private fifo: Token[] = []
  /** Exhausted tokens, soonest reset first. */
  private waiting: Token[] = []
  private batch: { token: Token | null; remaining: number } = { token: null, remaining: 0 }

  constructor(readonly batchSize = 25) {}

  /** Add a token. Returns false if it was already in the pool. */
  add(id: string, source: Token['source'], usesRemaining = this.batchSize, nextReset = NEVER): boolean {
    const existing = this.byId.get(id)
    if (existing?.isValid) return false
    const token = new Token(id, source, usesRemaining, nextReset)
    this.byId.set(id, token)
    this.fifo.push(token)
    return true
  }

  get size(): number {
    let n = 0
    for (const t of this.byId.values()) if (t.isValid) n++
    return n
  }

  get usable(): number {
    let n = 0
    for (const t of this.byId.values()) if (t.isValid && !t.isExhausted) n++
    return n
  }

  private nextBatch(): Token {
    let next: Token | undefined
    while ((next = this.fifo.shift())) {
      if (!next.isValid) continue
      if (next.isExhausted) {
        next.freeze()
        this.waiting.push(next)
        this.waiting.sort((a, b) => a.nextReset - b.nextReset)
        continue
      }
      return next
    }
    while ((next = this.waiting[0])) {
      if (!next.isValid) {
        this.waiting.shift()
        continue
      }
      // Everything behind this one resets later, so stop here.
      if (next.isExhausted) break
      this.waiting.shift()
      next.unfreeze()
      return next
    }
    throw new Error('Token pool is exhausted')
  }

  /**
   * The token to use for the next request. Throws when every token is exhausted.
   * Quota numbers come only from GitHub's responses (see recordGithubResponse);
   * a token re-enters the queue as soon as its batch starts, so by the time it
   * comes around again its requests have long finished.
   */
  next(): Token {
    let token = this.batch.token
    if (token === null || this.batch.remaining <= 0 || !token.isValid || token.isExhausted) {
      token = this.nextBatch()
      this.batch = { token, remaining: token.hasReset ? this.batchSize : Math.min(this.batchSize, token.usesRemaining) }
      this.fifo.push(token)
    }
    this.batch.remaining -= 1
    return token
  }

  /** Stop using this token for the current batch (e.g. after a 401), and retry it later. */
  endBatchFor(token: Token): void {
    if (this.batch.token === token) this.batch = { token: null, remaining: 0 }
  }

  /** Counts for a status endpoint: never includes token values. */
  stats(): { tokens: number; usable: number; donated: number } {
    let donated = 0
    for (const t of this.byId.values()) if (t.isValid && t.source === 'donated') donated++
    return { tokens: this.size, usable: this.usable, donated }
  }
}

/**
 * GitHub's view of a token after a response: reserve part of each token's quota
 * for its owner (Shields keeps 25%), and count 401s, evicting after 3 in a row.
 */
export const RESERVE_FRACTION = 0.25
export const MAX_FAILED_ATTEMPTS = 3

export function recordGithubResponse(
  pool: TokenPool,
  token: Token,
  res: Pick<Response, 'status' | 'headers'>,
  onInvalidated: (token: Token) => void,
): void {
  if (res.status === 401) {
    token.failedAttempts += 1
    if (token.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      token.invalidate()
      onInvalidated(token)
    } else {
      pool.endBatchFor(token)
    }
    return
  }
  if (res.status >= 500) return
  token.failedAttempts = 0
  const num = (name: string) => {
    const v = res.headers.get(name)
    return v === null || v === '' ? NaN : Number(v)
  }
  const limit = num('x-ratelimit-limit')
  const remaining = num('x-ratelimit-remaining')
  const reset = num('x-ratelimit-reset')
  if (!Number.isInteger(limit) || !Number.isInteger(remaining) || !Number.isInteger(reset)) return
  token.update(remaining - Math.ceil(RESERVE_FRACTION * limit), reset)
}
