import type { DbClient } from '@lol/db'
import { summoners, regions, rankedEntries } from '@lol/db'
import type { RiotClient } from '@lol/riot-client'
import type { RegionTag } from '@lol/shared'
import { eq } from 'drizzle-orm'
import { transformSummoner, transformRankedEntry } from '../transformers/summoner.transformer.js'

// ============================================================
// SUMMONER CRAWLER
// Seeds and grows our player database
//
// Strategy: Start from the top of the ladder, expand outward
//   Phase 1: Seed — fetch all Challenger/GM/Master players for a region
//             These ~1000-2000 players are our starting point
//   Phase 2: Expand — for every match we ingest, check if any participants
//             are NOT yet in our summoners table; if so, add them
//             Over time this snowballs to cover most active ranked players
//
// Why start from the top?
//   - High-rank games have the highest game quality → best stats
//   - op.gg, lolalytics all primarily show high-rank data
//   - These players play frequently → lots of match data quickly
// ============================================================

// TODO: Implement this function
// Seeds the summoner database with all Challenger, GrandMaster, and Master players
// Call this once per region to bootstrap the crawler
//
// Steps:
// 1. Fetch Challenger league: const challenger = await client.getChallengerLeague('RANKED_SOLO_5x5', region)
// 2. For each entry in challenger.entries, fetch the full summoner profile by summonerId
//    a. GET /lol/summoner/v4/summoners/{summonerId}  → RiotSummonerDto
//    b. GET /riot/account/v1/accounts/by-puuid/{puuid} → RiotAccountDto
//    c. Call transformSummoner(summoner, account, regionId) → NewSummoner
//    d. Upsert into the database:
//       db.insert(summoners).values(data).onConflictDoUpdate({ target: summoners.puuid, set: { ... } })
//    e. Fetch and upsert ranked entries too
// 3. Repeat for GrandMaster and Master leagues
// 4. Return total count inserted/updated
//
// Note: This makes MANY API calls — let the rate limiter handle pacing
export async function seedHighRankSummoners(
  db:       DbClient,
  client:   RiotClient,
  region:   RegionTag,
): Promise<{ seeded: number }> {
  let seeded = 0;
  // 1. Fetch Challenger league
  const challenger = await client.getChallengerLeague('RANKED_SOLO_5x5', region)
  for(const entry of challenger.entries) {
    // 2a. Fetch summoner profile
    const summonerProfile = await client.getSummonerById(entry.summonerId, region)
    const account = await client.getAccountByRiotId(account.gameName, account.tagLine, region)

}
  return { seeded }
}

// TODO: Implement this function
// Refreshes a single summoner's profile data and ranked standing
// Called when: (a) a user visits a profile page, or (b) a summoner is next in crawl queue
//
// Steps:
// 1. Fetch from Riot: getSummonerByPuuid() + getAccountByRiotId() + getLeagueEntries()
// 2. Transform with transformSummoner() and transformRankedEntry()
// 3. Upsert summoner:
//    db.insert(summoners).values(data).onConflictDoUpdate({ target: summoners.puuid, set: updatedFields })
//    'onConflictDoUpdate' means: if puuid already exists, UPDATE the fields listed in 'set'
// 4. Upsert ranked entries (one per queue type):
//    db.insert(rankedEntries).values(entries).onConflictDoUpdate({ target: [rankedEntries.summonerId, rankedEntries.queueType], set: updatedFields })
// 5. Update summoner.lastCrawledAt = now
export async function refreshSummoner(
  db:     DbClient,
  client: RiotClient,
  puuid:  string,
  region: RegionTag,
): Promise<void> {
  throw new Error('TODO: implement refreshSummoner()')
}

// TODO: Implement this function
// Given a list of PUUIDs found in a match (from match_participants.puuid),
// check which ones are not yet in our summoners table and add them
// This is how the crawler "expands" beyond the initial seed set
//
// Steps:
// 1. Query which puuids we already have: SELECT puuid FROM summoners WHERE puuid IN (...)
// 2. Find the puuids that are missing
// 3. For each missing puuid, call refreshSummoner() to fetch and insert their profile
export async function ensureSummonersExist(
  db:      DbClient,
  client:  RiotClient,
  puuids:  string[],
  region:  RegionTag,
): Promise<void> {
  throw new Error('TODO: implement ensureSummonersExist()')
}
