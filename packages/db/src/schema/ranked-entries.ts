import {
  bigserial, bigint, smallint, integer,
  boolean, varchar, timestamp,
  unique,
} from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'
import { summoners } from './summoners.js'

// ============================================================
// ranked_entries
// Each player's current ranked standing, refreshed when we crawl them
//
// Riot API: GET /lol/league/v4/entries/by-summoner/{encryptedSummonerId}
// Returns one entry per queue type the player participates in
//
// We use this for:
//   1. Summoner profile pages — showing their rank badge and LP
//   2. Knowing which rank to snapshot into match_participants.rankTier
//   3. Seeding the crawl queue — we fetch all Challenger/GM/Master players
// ============================================================
export const rankedEntries = leagueSchema.table('ranked_entries', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  summonerId: bigint('summoner_id', { mode: 'number' }).notNull().references(() => summoners.id),

  // 'RANKED_SOLO_5x5' = Solo/Duo queue
  // 'RANKED_FLEX_SR'  = Flex queue
  queueType: varchar('queue_type', { length: 32 }).notNull(),

  // e.g., 'GOLD', 'PLATINUM', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'
  // null means unranked (hasn't played enough games to get a rank)
  tier: varchar('tier', { length: 16 }),

  // 'I', 'II', 'III', 'IV'
  // null for MASTER, GRANDMASTER, CHALLENGER — those ranks have no divisions
  division: varchar('division', { length: 4 }),

  // League Points — how close to promotion/demotion
  // Range: 0-100 for normal ranks, can be higher during promotional series
  lp: smallint('lp'),

  // Win/loss record for the current ranked split
  wins:   integer('wins'),
  losses: integer('losses'),

  // Special flags Riot provides
  hotStreak:  boolean('hot_streak'),   // Won 3+ games in a row
  veteran:    boolean('veteran'),      // Has been in this tier a long time
  freshBlood: boolean('fresh_blood'),  // Just promoted into this tier
  inactive:   boolean('inactive'),     // Flagged for not playing ranked recently

  // When we last refreshed this data from Riot's API
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),

}, (table) => ({
  // A player can only have one ranked entry per queue type
  // unique() creates both a UNIQUE constraint AND an implicit index
  // The constraint: prevents duplicate (summonerId, queueType) pairs
  // The index: makes lookups by summonerId + queueType fast
  summonerQueueUnique: unique('uq_ranked_entries_summoner_queue').on(
    table.summonerId,
    table.queueType,
  ),
}))

export type RankedEntry    = typeof rankedEntries.$inferSelect
export type NewRankedEntry = typeof rankedEntries.$inferInsert
