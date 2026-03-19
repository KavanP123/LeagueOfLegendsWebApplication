import { MIN_GAME_DURATION_SECONDS } from '@lol/shared'
import type { RiotMatchDto, RiotParticipantDto } from '@lol/riot-client'
import type { NewMatch, NewMatchParticipant, NewMatchBan } from '@lol/db'

// ============================================================
// MATCH TRANSFORMER
// Converts raw Riot API responses into the shape our database expects
//
// This is the "T" in ETL (Extract, Transform, Load)
// The Riot API returns ~100 fields per participant — we pick the ones we need
// and map them to our column names (camelCase → snake_case handled by Drizzle)
//
// Transformers are pure functions (no database calls, no API calls)
// Easy to unit test: given this Riot response → expect this DB row
// ============================================================

// The return type of the transformer — everything needed to insert one match
export interface TransformedMatch {
  match:        NewMatch
  participants: NewMatchParticipant[]
  bans:         NewMatchBan[]
}

// TODO: Implement this function
// Takes a raw Riot match response and returns DB-ready rows
//
// Steps:
// 1. Check if gameDuration >= MIN_GAME_DURATION_SECONDS (skip remakes)
// 2. Parse the patch from gameVersion: '14.10.484.7380' → '14.10'
//    Then look up patchId from the patches table (pass it in as a parameter)
// 3. Map match-level fields to NewMatch shape
// 4. For each of the 10 participants, call transformParticipant()
// 5. For each ban in teams[0].bans and teams[1].bans, create NewMatchBan rows
// 6. Return { match, participants, bans }
export function transformMatch(
  riotMatch: RiotMatchDto,
  regionId:  number,
  patchId:   number | null,
): TransformedMatch | null {  // returns null if the match should be skipped (remake, etc.)
  const { info, metadata } = riotMatch

  // Skip remakes — short games skew statistics
  // Also skip games where Riot doesn't have reliable data (gameDuration = 0)
  if (info.gameDuration < MIN_GAME_DURATION_SECONDS) {
    return null
  }

  // TODO: Build the NewMatch object
  // The match shape expected by the database:
  //   matchId:      metadata.matchId
  //   regionId:     regionId (passed in)
  //   patchId:      patchId (passed in, null if unknown)
  //   queueId:      info.queueId
  //   gameMode:     info.gameMode
  //   gameDuration: info.gameDuration
  //   gameStartTs:  new Date(info.gameStartTimestamp)  ← convert Unix ms to Date
  //   gameVersion:  info.gameVersion

  // TODO: Build NewMatchParticipant[] by calling transformParticipant() for each participant

  // TODO: Build NewMatchBan[] by iterating over info.teams[0].bans and info.teams[1].bans
  //   For each ban: { matchId (will be filled after insert), teamId: team.teamId, pickTurn: ban.pickTurn, championId: ban.championId === -1 ? null : ban.championId }

  throw new Error('TODO: implement transformMatch()')
}

// TODO: Implement this function
// Maps a single RiotParticipantDto to a NewMatchParticipant DB row
//
// Key mappings to note:
//   puuid                → puuid
//   teamId               → teamId
//   teamPosition         → position         (Riot's calculated role)
//   individualPosition   → individualPosition
//   win                  → win
//   totalMinionsKilled + neutralMinionsKilled → cs  (CS = lane minions + jungle camps)
//   summoner1Id          → summonerSpell1
//   summoner2Id          → summonerSpell2
//   perks.styles[0].style        → primaryRunePath   (first style is primary)
//   perks.styles[0].selections[0].perk → primaryKeystone (first selection is the keystone)
//   perks.styles[1].style        → secondaryRunePath
function transformParticipant(
  participant: RiotParticipantDto,
): Omit<NewMatchParticipant, 'matchId'> {  // matchId is added after we insert the match row
  throw new Error('TODO: implement transformParticipant()')
}

// Helper: Parse a Riot game version string to a patch string
// '14.10.484.7380' → '14.10'
// '14.9.1.2'       → '14.9'
export function parseGameVersionToPatch(gameVersion: string): string {
  const parts = gameVersion.split('.')
  if (parts.length < 2) return gameVersion
  return `${parts[0]}.${parts[1]}`
}
