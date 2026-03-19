import {
  bigserial, bigint, char, varchar,
  integer, smallint, timestamp,
  index,
} from 'drizzle-orm/pg-core'
import { leagueSchema, regions } from './regions.js'

// ============================================================
// summoners
// Player accounts tracked by the ETL pipeline
// We start by seeding from Challenger/GrandMaster/Master ladders,
// then expand by following participants in their recent matches
// ============================================================
export const summoners = leagueSchema.table('summoners', {
  // bigserial = auto-incrementing 64-bit integer (max ~9.2 quadrillion rows)
  // We use bigserial here because this table will grow to millions of rows
  // { mode: 'number' } tells Drizzle to represent it as a JS number in TypeScript
  // (instead of BigInt, which is cumbersome to work with)
  // Safe as long as IDs stay under Number.MAX_SAFE_INTEGER (~9 quadrillion)
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  // PUUID = Player Universally Unique Identifier
  // Riot's modern, permanent player ID — works across all regions and game titles
  // Always exactly 78 characters, so char(78) is slightly more efficient than varchar
  // This is what the Match V5 API uses — we always crawl by puuid, never by summonerId
  puuid: char('puuid', { length: 78 }).notNull().unique(),

  // Legacy IDs — still needed for some older API endpoints (e.g., fetching ranked data)
  summonerId: varchar('summoner_id', { length: 64 }),
  accountId:  varchar('account_id',  { length: 64 }),

  // Foreign key to the regions table — which server this summoner plays on
  // smallint matches regions.id which is smallserial (also smallint underneath)
  regionId: smallint('region_id').notNull().references(() => regions.id),

  // Riot ID format introduced in 2023: gameName#tagLine
  // Example: "PlayerName#NA1" — gameName="PlayerName", tagLine="NA1"
  // This replaced the old single summoner name
  gameName: varchar('game_name', { length: 64 }),
  tagLine:  varchar('tag_line',  { length: 16 }),

  // Profile info (cosmetic, shown on profile pages)
  summonerLevel: integer('summoner_level'),
  profileIconId: integer('profile_icon_id'),

  // Unix timestamp (milliseconds) from Riot indicating the account last changed
  // We compare this to our stored value to know if we need to re-fetch
  // bigint here because Unix ms timestamps exceed 32-bit int limits
  revisionDate: bigint('revision_date', { mode: 'number' }),

  // When we last fetched this summoner's data from the Riot API
  // Used to decide if the data is stale (e.g., "if lastCrawledAt > 1 hour ago, re-fetch")
  lastCrawledAt: timestamp('last_crawled_at', { withTimezone: true }),

  // Standard audit timestamps — withTimezone: true stores as TIMESTAMPTZ in PostgreSQL
  // TIMESTAMPTZ stores the moment in time (UTC), then displays in any timezone
  // Always use withTimezone: true — plain TIMESTAMP causes bugs around DST
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),

}, (table) => ({
  // Indexes are defined in this callback function
  // Without indexes, PostgreSQL scans every row when filtering — slow at millions of rows
  // With an index, PostgreSQL jumps directly to matching rows

  // Used when loading "all summoners in region X" for the crawl queue
  regionIdx:   index('idx_summoners_region').on(table.regionId),

  // Used when a user searches for a summoner by name (the search bar)
  gameNameIdx: index('idx_summoners_game_name').on(table.gameName),

  // Used to find summoners that haven't been crawled recently
  crawledIdx:  index('idx_summoners_last_crawled').on(table.lastCrawledAt),
}))

export type Summoner    = typeof summoners.$inferSelect
export type NewSummoner = typeof summoners.$inferInsert
