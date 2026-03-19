import type { DbClient } from '@lol/db'
import { matches, matchParticipants, matchBans, patches, summoners } from '@lol/db'
import type { RiotClient } from '@lol/riot-client'
import { ROUTING_REGIONS, INITIAL_MATCH_FETCH_COUNT } from '@lol/shared'
import type { RegionTag } from '@lol/shared'
import { transformMatch, parseGameVersionToPatch } from '../transformers/match.transformer.js'
import { eq, inArray } from 'drizzle-orm'

// ============================================================
// MATCH INGESTION WORKER
// The core ETL worker — this is where most of our data comes from
//
// For each summoner in the database:
//   1. Fetch their recent match IDs from Riot's API
//   2. Filter out match IDs we've already stored
//   3. Fetch full match data for the new ones
//   4. Transform and bulk-insert into the database
//
// This is the most rate-limit-intensive worker because we make:
//   - 1 API call per summoner (to get match ID list)
//   - 1 API call per NEW match (to get match details)
// That's potentially hundreds of API calls per minute
// The rate limiter in riot-client handles this automatically
// ============================================================

// TODO: Implement this function
// Ingests all recent matches for a single summoner
//
// Parameters:
//   db:        the Drizzle database client
//   client:    the Riot API client (handles rate limiting)
//   summonerId: our internal summoner ID (bigint)
//   puuid:     the player's PUUID (for Match V5 API calls)
//   region:    which server they're on (for API routing)
//
// Steps:
// 1. Look up the routing region: const routing = ROUTING_REGIONS[region]
// 2. Fetch match IDs: const matchIds = await client.getMatchIdsByPuuid(puuid, routing, { count: INITIAL_MATCH_FETCH_COUNT, queue: 420 })
// 3. Find which matchIds we DON'T already have in our DB:
//      const existing = await db.select({ matchId: matches.matchId }).from(matches).where(inArray(matches.matchId, matchIds))
//      const existingSet = new Set(existing.map(m => m.matchId))
//      const newMatchIds = matchIds.filter(id => !existingSet.has(id))
// 4. For each new match ID, fetch and insert (with concurrency limit of 3-5)
// 5. Return a summary: { total: matchIds.length, inserted: newMatchIds.length }
export async function ingestMatchesForSummoner(
  db:         DbClient,
  client:     RiotClient,
  summonerId: number,
  puuid:      string,
  region:     RegionTag,
): Promise<{ total: number; inserted: number }> {
  throw new Error('TODO: implement ingestMatchesForSummoner()')
}

// TODO: Implement this function
// Fetches a single match from Riot and inserts it into the database
//
// Steps:
// 1. Fetch match from Riot: const riotMatch = await client.getMatch(matchId, routing)
// 2. Look up the patchId for this match:
//      const patchVersion = parseGameVersionToPatch(riotMatch.info.gameVersion)
//      const patch = await db.select().from(patches).where(eq(patches.version, patchVersion)).limit(1)
//      const patchId = patch[0]?.id ?? null
// 3. Look up the regionId from the matches table (or pass it in)
// 4. Call transformMatch(riotMatch, regionId, patchId) — returns null for remakes
// 5. If null, skip. Otherwise:
//    a. Insert the match row: const [insertedMatch] = await db.insert(matches).values(transformed.match).returning()
//    b. Set matchId on all participants: transformed.participants.map(p => ({ ...p, matchId: insertedMatch.id }))
//    c. Bulk insert participants: await db.insert(matchParticipants).values(participantRows)
//    d. Same for bans: await db.insert(matchBans).values(banRows)
// 6. Return the inserted match or null
//
// Use onConflictDoNothing() in case another worker already inserted this match
// Example: db.insert(matches).values(data).onConflictDoNothing()
export async function fetchAndInsertMatch(
  db:       DbClient,
  client:   RiotClient,
  matchId:  string,
  region:   RegionTag,
): Promise<boolean> {  // returns true if inserted, false if skipped
  throw new Error('TODO: implement fetchAndInsertMatch()')
}

// Helper: Run an array of async tasks with a concurrency limit
// Without this, fetching 100 matches would fire 100 API requests simultaneously
// Instead we process N at a time, waiting for each batch before starting the next
//
// Example: processWithConcurrency(matchIds, 5, id => fetchAndInsertMatch(db, client, id, region))
export async function processWithConcurrency<T, R>(
  items:       T[],
  concurrency: number,
  fn:          (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = []
  // Process items in chunks of 'concurrency' size
  for (let i = 0; i < items.length; i += concurrency) {
    const chunk = items.slice(i, i + concurrency)
    // Promise.all runs all items in the chunk simultaneously, waits for all to complete
    const chunkResults = await Promise.all(chunk.map(fn))
    results.push(...chunkResults)
  }
  return results
}
