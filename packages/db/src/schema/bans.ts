import { bigserial, bigint, smallint, integer, index } from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'
import { matches } from './matches.js'
import { champions } from './champions.js'

// ============================================================
// match_bans
// Champion bans — 10 per Summoner's Rift match (5 per team, 3 rounds of draft)
//
// Used to calculate "ban rate" for the champion tier list:
//   ban rate = (total bans for champion on patch X) / (total matches on patch X)
//
// Kept separate from participants because:
//   - Bans are team decisions, not individual player decisions
//   - There's no "performance" stat for a ban — it's just presence/absence
// ============================================================
export const matchBans = leagueSchema.table('match_bans', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  matchId: bigint('match_id', { mode: 'number' }).notNull().references(() => matches.id),

  // Which team made this ban: 100 (blue side) or 200 (red side)
  teamId: smallint('team_id').notNull(),

  // The draft order position (1-10, alternating between teams)
  // Useful for analyzing first-pick bans vs last-pick bans
  // First bans (turn 1-6) often target the strongest champions
  // Last bans (turn 7-10) often target opponent-specific picks
  pickTurn: smallint('pick_turn').notNull(),

  // The banned champion
  // null when a team doesn't use a ban slot (rare — happens in some modes)
  // Riot sends -1 for "no ban" — we convert that to null in the ETL transformer
  championId: integer('champion_id').references(() => champions.id),

}, (table) => ({
  matchIdx:   index('idx_bans_match').on(table.matchId),

  // The most common query: "how many times was champion X banned in patch Y?"
  championIdx: index('idx_bans_champion').on(table.championId),
}))

export type MatchBan    = typeof matchBans.$inferSelect
export type NewMatchBan = typeof matchBans.$inferInsert
