import type { FastifyInstance } from 'fastify'
import { Type } from '@sinclair/typebox'

// ============================================================
// CHAMPION ROUTES
// These are the first routes to build — they power the champion tier list
// and individual champion pages (the most-visited pages on any LoL stat site)
//
// TypeBox is used for request/response schema validation
// Fastify uses the schema to:
//   1. Validate incoming requests (reject bad inputs automatically)
//   2. Type the response (TypeScript knows the shape of what you return)
//   3. Generate OpenAPI docs (visible at /docs once the swagger plugin is set up)
// ============================================================

export default async function championRoutes(fastify: FastifyInstance) {

  // ============================================================
  // GET /champions
  // Returns the champion tier list — all champions with their aggregate stats
  // for a given patch and queue
  //
  // Query parameters:
  //   patch    (required) — e.g., '14.10'
  //   queue    (optional, default: 420) — queue ID
  //   position (optional) — filter to a specific role
  //   rank     (optional) — filter to a rank tier, e.g., 'PLATINUM'
  //
  // Data source: league_agg.champion_stats materialized view (fast, pre-computed)
  //
  // TODO: Implement this route
  // Steps:
  // 1. Query the champion_stats view filtered by patch + queue (+ optional position/rank)
  // 2. Join with the champions table to get champion names and keys
  // 3. Calculate win rate: (wins / games_played) * 100
  // 4. Calculate pick rate: (games_played / total_games_in_patch_queue) * 100
  //    - total_games requires a separate COUNT query on matches
  // 5. Sort by tier score (win_rate * play_rate is a common approach)
  // 6. Cache the result in Redis with a 1-hour TTL
  // 7. Return the champion list
  // ============================================================
  fastify.get('/champions', {
    schema: {
      querystring: Type.Object({
        patch:    Type.String({ description: 'Patch version, e.g. 14.10' }),
        queue:    Type.Optional(Type.Number({ default: 420 })),
        position: Type.Optional(Type.String()),
      }),
      response: {
        200: Type.Array(Type.Object({
          championId:   Type.Number(),
          championKey:  Type.String(),   // 'Ahri', 'MissFortune'
          championName: Type.String(),
          position:     Type.String(),
          gamesPlayed:  Type.Number(),
          wins:         Type.Number(),
          winRate:      Type.Number(),   // 0.0 - 1.0
          pickRate:     Type.Number(),   // 0.0 - 1.0
          avgKills:     Type.Number(),
          avgDeaths:    Type.Number(),
          avgAssists:   Type.Number(),
          avgCs:        Type.Number(),
        })),
      },
    },
  }, async (request, reply) => {
    // TODO: implement handler
    // const { patch, queue = 420, position } = request.query
    // ... query the database
    return reply.status(501).send({ error: 'TODO: implement GET /champions' })
  })


  // ============================================================
  // GET /champions/:championKey
  // Returns detailed stats for one champion across all positions
  //
  // Path parameter: championKey = 'Ahri', 'MissFortune', etc.
  //
  // Returns:
  //   - Stats per position (if they play multiple roles)
  //   - Win rate trend across the last 5 patches (for the sparkline chart)
  //   - Most common items (top 3 builds by win rate)
  //   - Most common runes
  //
  // TODO: Implement this route
  // Steps:
  // 1. Look up the champion by key: SELECT * FROM league.champions WHERE key = $1
  // 2. Query champion_stats for all positions for this champion on the current patch
  // 3. For historical trend: query the last 5 patches and return win rate per patch
  // 4. Cache the result in Redis (champion detail pages get heavy traffic)
  // ============================================================
  fastify.get('/champions/:championKey', {
    schema: {
      params: Type.Object({
        championKey: Type.String(),
      }),
    },
  }, async (request, reply) => {
    // TODO: implement handler
    return reply.status(501).send({ error: 'TODO: implement GET /champions/:championKey' })
  })


  // ============================================================
  // GET /champions/:championKey/matchups
  // Returns matchup win rates for a champion in a given position
  // "When Ahri plays mid against champion X, what's the win rate?"
  //
  // Data source: league_agg.champion_matchups materialized view
  //
  // Query parameters:
  //   patch    (required)
  //   position (required) — which lane to show matchups for
  //   queue    (optional, default: 420)
  //   limit    (optional, default: 30) — return top N matchups
  //
  // TODO: Implement this route
  // ============================================================
  fastify.get('/champions/:championKey/matchups', {
    schema: {
      params: Type.Object({
        championKey: Type.String(),
      }),
      querystring: Type.Object({
        patch:    Type.String(),
        position: Type.String(),
        queue:    Type.Optional(Type.Number({ default: 420 })),
        limit:    Type.Optional(Type.Number({ default: 30 })),
      }),
    },
  }, async (request, reply) => {
    // TODO: implement handler
    return reply.status(501).send({ error: 'TODO: implement GET /champions/:championKey/matchups' })
  })
}
