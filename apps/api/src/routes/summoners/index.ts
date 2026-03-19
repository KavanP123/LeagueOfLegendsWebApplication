import type { FastifyInstance } from 'fastify'
import { Type } from '@sinclair/typebox'
import { REGION_TAGS } from '@lol/shared'

// ============================================================
// SUMMONER ROUTES
// These power profile pages and the search bar
//
// Key design decision — "live fetch" pattern (same as op.gg):
// When a user searches for a player:
//   1. Check if they're in our DB
//   2. If yes and data is fresh (< 5 min old) → return DB data immediately
//   3. If no OR data is stale → fetch from Riot API, upsert into DB, return the result
// This means the first lookup for any player is slightly slower,
// but subsequent lookups are fast (from our DB cache)
// ============================================================

export default async function summonerRoutes(fastify: FastifyInstance) {

  // ============================================================
  // GET /summoners/:region/:gameName/:tagLine
  // Returns a summoner's profile and current ranked standing
  //
  // Example: GET /summoners/na1/Faker/T1
  //
  // TODO: Implement this route
  // Steps:
  // 1. Validate that region is a valid RegionTag
  // 2. Check our DB: SELECT * FROM summoners WHERE game_name = $1 AND tag_line = $2 AND region_id = $3
  // 3. If found and lastCrawledAt is recent (< 5 minutes ago), return DB data
  // 4. If not found OR stale:
  //    a. Call client.getAccountByRiotId(gameName, tagLine, routingRegion) → gets puuid
  //    b. Call refreshSummoner(db, client, puuid, region) from the ETL package
  //    c. Re-query the DB and return the updated data
  // 5. Also fetch and return their ranked entries
  // ============================================================
  fastify.get('/summoners/:region/:gameName/:tagLine', {
    schema: {
      params: Type.Object({
        region:   Type.String(),
        gameName: Type.String(),
        tagLine:  Type.String(),
      }),
      response: {
        200: Type.Object({
          puuid:         Type.String(),
          gameName:      Type.String(),
          tagLine:       Type.String(),
          summonerLevel: Type.Number(),
          profileIconId: Type.Number(),
          rankedEntries: Type.Array(Type.Object({
            queueType: Type.String(),
            tier:      Type.Union([Type.String(), Type.Null()]),
            division:  Type.Union([Type.String(), Type.Null()]),
            lp:        Type.Union([Type.Number(), Type.Null()]),
            wins:      Type.Union([Type.Number(), Type.Null()]),
            losses:    Type.Union([Type.Number(), Type.Null()]),
          })),
        }),
      },
    },
  }, async (request, reply) => {
    // TODO: implement the live-fetch pattern described above
    return reply.status(501).send({ error: 'TODO: implement GET /summoners/:region/:gameName/:tagLine' })
  })


  // ============================================================
  // GET /summoners/:region/:gameName/:tagLine/matches
  // Returns a summoner's recent match history
  //
  // Query parameters:
  //   limit  (optional, default: 20) — number of matches to return
  //   queue  (optional) — filter by queue type
  //   offset (optional, default: 0) — for pagination
  //
  // TODO: Implement this route
  // Steps:
  // 1. Look up the summoner's internal ID from the DB
  // 2. Query match_participants joined with matches and champions:
  //    SELECT mp.*, m.game_start_ts, m.game_duration, m.queue_id, c.name, c.key
  //    FROM league.match_participants mp
  //    JOIN league.matches m ON m.id = mp.match_id
  //    JOIN league.champions c ON c.id = mp.champion_id
  //    WHERE mp.summoner_id = $1
  //    ORDER BY m.game_start_ts DESC
  //    LIMIT $2 OFFSET $3
  // 3. Also fetch all participants for each match (so we can show the full scoreboard)
  // ============================================================
  fastify.get('/summoners/:region/:gameName/:tagLine/matches', {
    schema: {
      params: Type.Object({
        region:   Type.String(),
        gameName: Type.String(),
        tagLine:  Type.String(),
      }),
      querystring: Type.Object({
        limit:  Type.Optional(Type.Number({ default: 20, maximum: 100 })),
        queue:  Type.Optional(Type.Number()),
        offset: Type.Optional(Type.Number({ default: 0 })),
      }),
    },
  }, async (request, reply) => {
    // TODO: implement match history query
    return reply.status(501).send({ error: 'TODO: implement summoner match history' })
  })
}
