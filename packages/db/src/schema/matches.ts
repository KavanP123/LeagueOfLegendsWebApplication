import {
  bigserial, bigint, smallint, integer,
  varchar, timestamp,
  index,
} from 'drizzle-orm/pg-core'
import { leagueSchema, regions } from './regions.js'
import { patches } from './patches.js'

// ============================================================
// matches
// One row per game that has been ingested into our database
// This is the parent table — match_participants has 10 child rows per match
//
// We store match-level data here: duration, patch, queue type, timestamps
// Per-player data (kills, items, champion played) lives in match_participants
// ============================================================
export const matches = leagueSchema.table('matches', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  // Riot's match identifier — format: "{REGION}_{gameId}"
  // Example: 'NA1_5012345678'  or  'EUW1_6891234567'
  // varchar(24) comfortably fits the current format with room for growth
  matchId: varchar('match_id', { length: 24 }).notNull().unique(),

  // Which server this match was played on
  regionId: smallint('region_id').notNull().references(() => regions.id),

  // Which patch this match was played on
  // Determined by parsing the gameVersion field: '14.10.484.7380' → patch '14.10'
  // Nullable briefly — the patch might not exist yet if a new patch was just released
  patchId: smallint('patch_id').references(() => patches.id),

  // Riot's queue type number
  // 420 = Ranked Solo/Duo  |  440 = Ranked Flex  |  450 = ARAM
  // See packages/shared/src/types/queues.ts for the full list
  queueId: smallint('queue_id').notNull(),

  // Riot's game mode string (e.g., 'CLASSIC', 'ARAM', 'URF')
  // Redundant with queueId but useful for quick filtering without joins
  gameMode: varchar('game_mode', { length: 32 }),

  // Game length in seconds
  // Used to calculate per-minute stats (CS/min, damage/min, etc.)
  // We skip matches under 300 seconds (5 min) — those are remakes with skewed data
  gameDuration: integer('game_duration').notNull(),

  // When the game started (Riot sends this as a Unix timestamp in milliseconds)
  // We convert it to a proper timestamp when inserting
  gameStartTs: timestamp('game_start_ts', { withTimezone: true }).notNull(),

  // Riot's full game version string (e.g., '14.10.484.7380')
  // First two segments = patch number: '14.10'
  // We parse this in the ETL transformer to look up the correct patchId
  gameVersion: varchar('game_version', { length: 32 }),

  // When our ETL pipeline ingested this match
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),

}, (table) => ({
  // Composite index on patch + queue — the most common filter combination
  // Example query: "all matches on patch 14.10 in ranked solo"
  // A composite index is more efficient than two separate single-column indexes
  // for queries that filter on BOTH columns
  patchQueueIdx: index('idx_matches_patch_queue').on(table.patchId, table.queueId),

  // For "most recent matches" queries — DESC means newest-first scan is fast
  timestampIdx:  index('idx_matches_ts').on(table.gameStartTs),

  // For queries scoped to a single region
  regionIdx:     index('idx_matches_region').on(table.regionId),
}))

export type Match    = typeof matches.$inferSelect
export type NewMatch = typeof matches.$inferInsert
