import type { SqlClient } from '@lol/db'

// ============================================================
// AGGREGATE REFRESHER
// Refreshes PostgreSQL materialized views that power the API
//
// What is a materialized view?
//   A regular view is like a saved SQL query — it runs every time you query it
//   A MATERIALIZED view runs the query ONCE and stores the results as a real table
//   When you query a materialized view, you get pre-computed results instantly
//   The tradeoff: you need to REFRESH it periodically to get updated data
//
// We use materialized views for:
//   - champion_stats: win rate, pick rate, KDA per champion/position/patch
//   - champion_matchups: win rate when champion X faces champion Y in the same lane
//
// REFRESH MATERIALIZED VIEW CONCURRENTLY:
//   'CONCURRENTLY' means reads can still happen while the refresh runs
//   Without it, the entire view would be locked during refresh (blocking all API queries)
//   Requires a UNIQUE index on the view
//
// Schedule: Run every 2 hours via pg-boss scheduler
// Can also be triggered manually via the API (for on-demand refreshes after big ingestion)
// ============================================================

// TODO: Implement this function
// Creates the champion_stats materialized view if it doesn't exist,
// then refreshes it to pick up any new match data
//
// The SQL for the view (run this once, then just REFRESH afterwards):
//
// CREATE MATERIALIZED VIEW IF NOT EXISTS league_agg.champion_stats AS
// SELECT
//   mp.champion_id,
//   mp.position,
//   m.patch_id,
//   m.queue_id,
//   COUNT(*)                                          AS games_played,
//   SUM(mp.win::int)                                  AS wins,
//   ROUND(AVG(mp.kills)::numeric, 2)                  AS avg_kills,
//   ROUND(AVG(mp.deaths)::numeric, 2)                 AS avg_deaths,
//   ROUND(AVG(mp.assists)::numeric, 2)                AS avg_assists,
//   ROUND(AVG(mp.cs)::numeric, 1)                     AS avg_cs,
//   ROUND(AVG(mp.damage_to_champs)::numeric, 0)       AS avg_damage,
//   MAX(m.game_start_ts)                              AS last_seen_at
// FROM league.match_participants mp
// JOIN league.matches m ON m.id = mp.match_id
// GROUP BY mp.champion_id, mp.position, m.patch_id, m.queue_id;
//
// CREATE UNIQUE INDEX IF NOT EXISTS ON league_agg.champion_stats(champion_id, position, patch_id, queue_id);
//
// Then to refresh:
// REFRESH MATERIALIZED VIEW CONCURRENTLY league_agg.champion_stats;
export async function refreshChampionStats(sql: SqlClient): Promise<void> {
  // TODO: Execute the REFRESH MATERIALIZED VIEW CONCURRENTLY command
  // Using the raw sql client (not Drizzle) because Drizzle doesn't have
  // a built-in method for materialized view refresh
  // Example:
  //   await sql`REFRESH MATERIALIZED VIEW CONCURRENTLY league_agg.champion_stats`
  throw new Error('TODO: implement refreshChampionStats()')
}

// TODO: Implement this function
// Refreshes the champion matchup win rates
//
// The SQL for the matchup view:
//
// CREATE MATERIALIZED VIEW IF NOT EXISTS league_agg.champion_matchups AS
// SELECT
//   mp1.champion_id    AS champion_id,
//   mp2.champion_id    AS opponent_id,
//   mp1.position       AS position,
//   m.patch_id,
//   m.queue_id,
//   COUNT(*)           AS games,
//   SUM(mp1.win::int)  AS wins
// FROM league.match_participants mp1
// JOIN league.match_participants mp2
//   ON  mp2.match_id  = mp1.match_id   -- same game
//   AND mp2.team_id  != mp1.team_id    -- different teams (opponents)
//   AND mp2.position  = mp1.position   -- same lane
// JOIN league.matches m ON m.id = mp1.match_id
// GROUP BY mp1.champion_id, mp2.champion_id, mp1.position, m.patch_id, m.queue_id;
//
// CREATE UNIQUE INDEX IF NOT EXISTS ON league_agg.champion_matchups(champion_id, opponent_id, position, patch_id, queue_id);
export async function refreshChampionMatchups(sql: SqlClient): Promise<void> {
  throw new Error('TODO: implement refreshChampionMatchups()')
}

// TODO: Implement this function
// Creates the league_agg schema and all materialized views from scratch
// Run this once when setting up the database for the first time
// (drizzle-kit only manages the main league schema — the aggregation schema is separate)
export async function initializeAggregationSchema(sql: SqlClient): Promise<void> {
  // TODO:
  // 1. CREATE SCHEMA IF NOT EXISTS league_agg
  // 2. Call CREATE MATERIALIZED VIEW IF NOT EXISTS for champion_stats and champion_matchups
  // 3. CREATE UNIQUE INDEX IF NOT EXISTS on both views
  throw new Error('TODO: implement initializeAggregationSchema()')
}

// Convenience function: refresh all views at once
export async function refreshAllAggregates(sql: SqlClient): Promise<void> {
  await Promise.all([
    refreshChampionStats(sql),
    refreshChampionMatchups(sql),
  ])
}
