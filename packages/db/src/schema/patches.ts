import { smallserial, varchar, date } from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'

// ============================================================
// patches
// Tracks League of Legends patch versions (e.g., '14.10', '14.11')
//
// This table is critical — champion stats vary significantly between patches
// We always want to answer "Ahri's win rate on patch 14.10", not just "all-time"
// Seeded from Riot's Data Dragon API version list
// ============================================================
export const patches = leagueSchema.table('patches', {
  id: smallserial('id').primaryKey(),

  // The patch version as a string (e.g., '14.10', '14.11')
  // We store it as text because '14.10' as a number would lose the trailing zero
  // and become 14.1, which is a different patch entirely
  version: varchar('version', { length: 16 }).notNull().unique(),

  // When this patch went live on live servers
  // 'date' type stores just the date (no time) — day-level precision is enough here
  releasedAt: date('released_at'),
})

export type Patch    = typeof patches.$inferSelect
export type NewPatch = typeof patches.$inferInsert
