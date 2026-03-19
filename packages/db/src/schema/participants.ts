import {
  bigserial, bigint, integer, smallint,
  boolean, char, varchar,
  index,
} from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'
import { matches } from './matches.js'
import { summoners } from './summoners.js'
import { champions } from './champions.js'

// ============================================================
// match_participants
// Per-player data for every match — 10 rows per Summoner's Rift game
//
// This is THE LARGEST table in the database — hundreds of millions of rows at scale
// It is the raw material for ALL statistics we calculate:
//   - Champion win rates     → GROUP BY championId, count wins/total
//   - Matchup win rates      → JOIN participant to their lane opponent
//   - Player performance     → GROUP BY summonerId
//   - Build statistics       → GROUP BY item0..5
//
// We NEVER modify rows after inserting — this is append-only raw data
// Aggregated stats live in materialized views (champion_stats, champion_matchups)
// ============================================================
export const matchParticipants = leagueSchema.table('match_participants', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  // ============================================================
  // IDENTITY — which match and which player
  // ============================================================

  matchId: bigint('match_id', { mode: 'number' }).notNull().references(() => matches.id),

  // nullable — we may not have crawled this player yet
  // As the ETL pipeline crawls more players, we'll backfill these null values
  // "backfilling" means: find rows where puuid matches a summoner we just crawled, set summonerId
  summonerId: bigint('summoner_id', { mode: 'number' }).references(() => summoners.id),

  // We always have the puuid even before we crawl the summoner profile
  // Stored so we can do the backfill described above
  puuid: char('puuid', { length: 78 }).notNull(),

  // ============================================================
  // GAME ROLE
  // ============================================================

  championId: integer('champion_id').notNull().references(() => champions.id),

  // Blue team = 100, Red team = 200
  teamId: smallint('team_id').notNull(),

  // Riot provides two position fields — we store both
  // 'position' = Riot's calculated role based on champion + items + map position
  // 'individualPosition' = where the player actually walked on the map
  // They usually match but differ for off-meta picks (e.g., Jungle Yasuo)
  position:           varchar('position',            { length: 16 }), // 'TOP','JUNGLE','MIDDLE','BOTTOM','UTILITY'
  individualPosition: varchar('individual_position', { length: 16 }),

  win: boolean('win').notNull(),

  // ============================================================
  // COMBAT STATS
  // ============================================================

  kills:   smallint('kills').notNull().default(0),
  deaths:  smallint('deaths').notNull().default(0),
  assists: smallint('assists').notNull().default(0),

  // Creep Score = total minions killed + jungle camps cleared
  // integer (32-bit) instead of smallint because very long games can theoretically
  // approach the smallint limit of 32,767 (unlikely but not impossible)
  cs: integer('cs').notNull().default(0),

  goldEarned:      integer('gold_earned').notNull().default(0),
  damageToChamps:  integer('damage_to_champs').notNull().default(0),
  visionScore:     integer('vision_score').notNull().default(0),

  // ============================================================
  // BUILD — items 0-5 are the six main item slots, item6 is the trinket/ward slot
  // null means the slot was empty at end of game
  // These are Riot's item IDs — look up display data from Data Dragon
  // ============================================================
  item0: integer('item0'),
  item1: integer('item1'),
  item2: integer('item2'),
  item3: integer('item3'),
  item4: integer('item4'),
  item5: integer('item5'),
  item6: integer('item6'), // trinket

  // ============================================================
  // SUMMONER SPELLS & RUNES
  // ============================================================

  // e.g., 4 = Flash, 14 = Ignite, 11 = Smite, 12 = Teleport
  summonerSpell1: integer('summoner_spell1'),
  summonerSpell2: integer('summoner_spell2'),

  // Rune path IDs: 8000=Precision, 8100=Domination, 8200=Sorcery, 8300=Inspiration, 8400=Resolve
  primaryRunePath:   integer('primary_rune_path'),
  // The keystone rune (e.g., 8128 = Dark Harvest, 8021 = Conqueror)
  primaryKeystone:   integer('primary_keystone'),
  secondaryRunePath: integer('secondary_rune_path'),

  // ============================================================
  // RANK SNAPSHOT
  // The player's rank AT THE TIME this match was played
  // We snapshot this because rank changes over time — we want to know
  // "what rank was this player when they played this game?"
  //
  // Used for filtering stats by rank bracket:
  //   "Show Ahri's win rate in Platinum+ games only"
  // ============================================================
  rankTier:     varchar('rank_tier',     { length: 16 }), // 'IRON', 'BRONZE', ..., 'CHALLENGER'
  rankDivision: varchar('rank_division', { length: 4  }), // 'I', 'II', 'III', 'IV'
  lpAtTime:     smallint('lp_at_time'),

}, (table) => ({
  // The most important index — nearly every aggregation query filters by champion + position
  // "All rows where Ahri (103) played MID (MIDDLE)"
  championPositionIdx: index('idx_mp_champion_position').on(table.championId, table.position),

  // For a player's match history page: "All matches for summoner X"
  summonerIdx: index('idx_mp_summoner').on(table.summonerId),

  // For backfilling summonerId: "All rows with this puuid that still have null summonerId"
  puuidIdx: index('idx_mp_puuid').on(table.puuid),

  // For loading all 10 participants in a match (match detail page)
  matchIdx: index('idx_mp_match').on(table.matchId),

  // For rank-filtered stats: "Wins for Ahri in Platinum+ games"
  rankTierIdx: index('idx_mp_rank_tier').on(table.rankTier),
}))

export type MatchParticipant    = typeof matchParticipants.$inferSelect
export type NewMatchParticipant = typeof matchParticipants.$inferInsert
