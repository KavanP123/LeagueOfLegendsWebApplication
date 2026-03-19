import ky from 'ky'
import type { KyInstance } from 'ky'
import type { Redis } from 'ioredis'
import { RIOT_API_BASE, RIOT_ROUTING_BASE } from '@lol/shared'
import type { RegionTag, RoutingRegion } from '@lol/shared'
import { RiotRateLimiter, DEV_KEY_LIMITS, type RateLimitConfig } from './rate-limiter.js'
import type {
  RiotMatchDto,
  RiotSummonerDto,
  RiotAccountDto,
  RiotLeagueEntryDto,
  DataDragonChampionListDto,
} from './types/riot-api.js'

// ============================================================
// RiotClient
// A typed HTTP client for the Riot Games API
//
// 'ky' is a modern fetch wrapper that adds:
//   - Automatic retry on network errors
//   - Hooks for before/after requests (we use these for rate limiting + auth headers)
//   - Proper TypeScript types
//   - Better error messages than raw fetch
//
// Usage:
//   const client = new RiotClient({ apiKey: process.env.RIOT_API_KEY, redis })
//   const match = await client.getMatch('NA1_1234567890', 'na1')
// ============================================================

export interface RiotClientOptions {
  apiKey:      string
  redis:       Redis
  rateLimits?: RateLimitConfig
}

export class RiotClient {
  private apiKey:      string
  private rateLimiter: RiotRateLimiter

  // Two ky instances — Riot has two different base URLs:
  // platformClient: https://{region}.api.riotgames.com  (region-specific: na1, euw1, kr...)
  //                  Used for: Summoner V4, League V4
  // routingClient:  https://{routing}.api.riotgames.com (cluster: americas, europe, asia)
  //                  Used for: Match V5, Account V1
  private platformClients: Map<RegionTag, KyInstance>    = new Map()
  private routingClients:  Map<RoutingRegion, KyInstance> = new Map()

  constructor({ apiKey, redis, rateLimits = DEV_KEY_LIMITS }: RiotClientOptions) {
    this.apiKey      = apiKey
    this.rateLimiter = new RiotRateLimiter(redis, rateLimits)
  }

  // ============================================================
  // INTERNAL HELPERS — not called directly by ETL workers
  // ============================================================

  // TODO: Implement this private method
  // Returns (or creates) a ky instance for the given platform region
  //
  // Use ky.create() to configure:
  //   - prefixUrl: RIOT_API_BASE(region) = 'https://na1.api.riotgames.com'
  //   - headers: { 'X-Riot-Token': this.apiKey }  ← how Riot authenticates you
  //   - hooks.beforeRequest: call this.rateLimiter.acquire() to wait if we're at the limit
  //   - hooks.afterResponse: check if response.status === 429, call rateLimiter.handleRateLimitResponse()
  //   - retry: { limit: 3 }  ← retry up to 3 times on network errors
  private getPlatformClient(region: RegionTag): KyInstance {
    if (!this.platformClients.has(region)) {
      // TODO: create and cache a ky instance for this region
      throw new Error('TODO: implement getPlatformClient()')
    }
    return this.platformClients.get(region)!
    // The ! at the end is a TypeScript "non-null assertion"
    // We just set the value above, so we know it's not undefined
    // Using ! tells TypeScript to trust us — don't do this lightly
  }

  // TODO: Same as above but for routing regions (americas, europe, asia)
  private getRoutingClient(routing: RoutingRegion): KyInstance {
    if (!this.routingClients.has(routing)) {
      // TODO: create and cache a ky instance for this routing region
      throw new Error('TODO: implement getRoutingClient()')
    }
    return this.routingClients.get(routing)!
  }

  // ============================================================
  // SUMMONER V4 — platform-specific endpoints
  // ============================================================

  // TODO: Implement
  // GET /lol/summoner/v4/summoners/by-puuid/{encryptedPUUID}
  // Returns summoner profile data for a given PUUID
  async getSummonerByPuuid(puuid: string, region: RegionTag): Promise<RiotSummonerDto> {
    const client = this.getPlatformClient(region)
    // TODO: make the request and return the typed response
    // const data = await client.get(`lol/summoner/v4/summoners/by-puuid/${puuid}`).json<RiotSummonerDto>()
    throw new Error('TODO: implement getSummonerByPuuid()')
  }

  // ============================================================
  // ACCOUNT V1 — routing-region endpoints
  // ============================================================

  // TODO: Implement
  // GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}
  // Used when a user types "PlayerName#NA1" into the search bar
  // Returns the puuid so we can then fetch summoner + match data
  async getAccountByRiotId(
    gameName: string,
    tagLine:  string,
    routing:  RoutingRegion,
  ): Promise<RiotAccountDto> {
    throw new Error('TODO: implement getAccountByRiotId()')
  }

  // ============================================================
  // MATCH V5 — routing-region endpoints
  // ============================================================

  // TODO: Implement
  // GET /lol/match/v5/matches/by-puuid/{puuid}/ids
  // Returns a list of matchIds for the given player
  // Options: count (max 100), queue (filter by queue type), start (pagination offset)
  async getMatchIdsByPuuid(
    puuid:   string,
    routing: RoutingRegion,
    options?: {
      count?: number   // how many match IDs to fetch (max 100)
      queue?: number   // filter by queue ID (e.g., 420 for ranked solo)
      start?: number   // pagination: skip the first N matches
    },
  ): Promise<string[]> {
    throw new Error('TODO: implement getMatchIdsByPuuid()')
  }

  // TODO: Implement
  // GET /lol/match/v5/matches/{matchId}
  // Returns full match data — metadata + all 10 participants + team data
  // This is the most rate-limit-heavy call — one call per match
  async getMatch(matchId: string, routing: RoutingRegion): Promise<RiotMatchDto> {
    throw new Error('TODO: implement getMatch()')
  }

  // ============================================================
  // LEAGUE V4 — ranked data
  // ============================================================

  // TODO: Implement
  // GET /lol/league/v4/entries/by-summoner/{encryptedSummonerId}
  // Returns all ranked queue entries for a summoner (Solo, Flex, etc.)
  async getLeagueEntries(
    summonerId: string,
    region:     RegionTag,
  ): Promise<RiotLeagueEntryDto[]> {
    throw new Error('TODO: implement getLeagueEntries()')
  }

  // TODO: Implement
  // GET /lol/league/v4/challengerleagues/by-queue/{queue}
  // Returns all players in Challenger for a given queue
  // This is our seed data — we start crawling from the top of the ladder
  async getChallengerLeague(queue: string, region: RegionTag): Promise<{
    entries: Array<{ summonerId: string; leaguePoints: number }>
  }> {
    throw new Error('TODO: implement getChallengerLeague()')
  }
}
