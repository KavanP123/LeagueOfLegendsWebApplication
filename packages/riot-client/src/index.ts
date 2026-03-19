// Main entry point for the @lol/riot-client package

export { RiotClient }                     from './client.js'
export type { RiotClientOptions }         from './client.js'

export { RiotRateLimiter, DEV_KEY_LIMITS } from './rate-limiter.js'
export type { RateLimitConfig }            from './rate-limiter.js'

export { fetchLatestPatchVersion, fetchChampionData, getChampionImageUrl, getItemImageUrl }
  from './endpoints/data-dragon.js'

// Export all Riot API types for use in other packages (ETL transformers, API routes)
export type * from './types/riot-api.js'
