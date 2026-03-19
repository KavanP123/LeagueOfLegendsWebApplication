import type { Redis } from 'ioredis'

// ============================================================
// RIOT API RATE LIMITER
//
// Riot enforces two layers of rate limits:
//   1. Application limits — apply to ALL requests regardless of endpoint
//      Dev key:  20 req/1s  and  100 req/2min
//      Prod key: 20 req/1s  and  100 req/2min (same, but higher method limits)
//
//   2. Method limits — per-endpoint on top of application limits
//      Example: /lol/match/v5/matches/{id} allows 100 req/2s per method
//
// If you exceed limits, Riot returns HTTP 429 and may BAN your API key
// for repeated violations. We MUST respect these limits.
//
// WHY REDIS instead of in-memory counters:
//   When you run multiple ETL workers simultaneously, each worker would have
//   its own in-memory counter — they'd have no idea what the others are doing
//   and collectively exceed the limit. Redis is a shared store that all workers
//   read/write atomically, so the combined request rate stays within limits.
//
// ALGORITHM: Sliding window with token bucket
//   - We maintain a counter per time window (1s and 2min)
//   - Each request increments the counter and checks if it's over the limit
//   - If over the limit, we wait until the window resets before proceeding
// ============================================================

export interface RateLimitConfig {
  // Application-level limits (apply to all requests)
  appLimits: Array<{
    requests: number   // max requests allowed
    windowMs: number   // in this many milliseconds
  }>
}

// Default limits for a development key
export const DEV_KEY_LIMITS: RateLimitConfig = {
  appLimits: [
    { requests: 20,  windowMs: 1_000   },  // 20 per second
    { requests: 100, windowMs: 120_000 },  // 100 per 2 minutes
  ],
}

export class RiotRateLimiter {
  private redis: Redis
  private config: RateLimitConfig
  private keyPrefix: string

  constructor(redis: Redis, config: RateLimitConfig = DEV_KEY_LIMITS) {
    this.redis     = redis
    this.config    = config
    this.keyPrefix = 'riot:ratelimit'
  }

  // TODO: Implement this method
  // Before each API request, call this to check/consume a rate limit token
  //
  // Algorithm:
  //   1. For each window (1s and 2min):
  //      a. Build a Redis key like 'riot:ratelimit:1000' or 'riot:ratelimit:120000'
  //      b. Use Redis INCR to atomically increment the counter
  //      c. If the counter is 1 (first request in this window), set an expiry with EXPIRE
  //      d. If the counter exceeds the limit, calculate how long to wait and sleep
  //   2. After all windows pass, return (the request can proceed)
  //
  // Redis commands to use:
  //   - INCR key          → increments by 1, returns new value, creates key if doesn't exist
  //   - EXPIRE key ttl    → sets time-to-live in seconds (key auto-deletes when window ends)
  //   - GET key           → gets current counter value
  //
  // Hint: Use a Lua script (redis.eval) to make INCR + EXPIRE atomic
  // (prevents a race condition between the two commands)
  async acquire(): Promise<void> {
    // TODO: implement sliding window rate limiting
    throw new Error('TODO: implement RiotRateLimiter.acquire()')
  }

  // TODO: Implement this method
  // Called when Riot returns a 429 response with a Retry-After header
  // The header tells us exactly how long to wait (in seconds)
  //
  // 1. Parse the retryAfterSeconds value from the 429 response header
  // 2. Store it in Redis so ALL workers know to wait
  //    Key: 'riot:ratelimit:backoff'  Value: '30'  Expiry: retryAfterSeconds
  // 3. Sleep for retryAfterSeconds before returning
  async handleRateLimitResponse(retryAfterSeconds: number): Promise<void> {
    // TODO: implement backoff handling
    throw new Error('TODO: implement RiotRateLimiter.handleRateLimitResponse()')
  }

  // TODO: Utility — check if we're currently in a backoff period
  // Returns the number of seconds remaining in the backoff, or 0 if not in backoff
  async getBackoffSeconds(): Promise<number> {
    // TODO: check Redis for the backoff key and return its TTL
    throw new Error('TODO: implement RiotRateLimiter.getBackoffSeconds()')
  }
}
