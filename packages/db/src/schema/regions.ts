import { pgSchema, smallserial, varchar } from 'drizzle-orm/pg-core'

// pgSchema creates a PostgreSQL schema — think of it as a namespace/folder for tables
// Using 'league' keeps our tables organized and separate from any other tables
// that might exist in the same database (e.g., system tables, extension tables)
//
// In raw SQL this creates: CREATE SCHEMA IF NOT EXISTS league;
// Then tables are: league.regions, league.matches, etc.
export const leagueSchema = pgSchema('league')

// ============================================================
// regions
// Stores all League of Legends servers/regions
// Small table (~11 rows), seeded once at startup, rarely changes
// ============================================================
export const regions = leagueSchema.table('regions', {
  // smallserial = auto-incrementing integer, max 32,767
  // Perfect for a table that will never exceed a few dozen rows
  // PostgreSQL creates a sequence behind the scenes that increments on each INSERT
  id: smallserial('id').primaryKey(),

  // The Riot API identifier for this region (e.g., 'na1', 'euw1', 'kr')
  // Used when building API request URLs: https://na1.api.riotgames.com/...
  // varchar(N) = variable-length string up to N characters
  // .unique() = PostgreSQL enforces no duplicate values in this column
  tag: varchar('tag', { length: 8 }).notNull().unique(),

  // Human-readable display name (e.g., 'NA', 'EUW', 'KR')
  platform: varchar('platform', { length: 16 }).notNull(),
})

// Drizzle infers TypeScript types directly from your schema — no manual type writing needed
// Region = { id: number, tag: string, platform: string }
// NewRegion = { id?: number, tag: string, platform: string }  (id is optional on insert)
export type Region    = typeof regions.$inferSelect
export type NewRegion = typeof regions.$inferInsert
