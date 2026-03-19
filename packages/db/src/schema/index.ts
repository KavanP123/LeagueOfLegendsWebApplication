// Central export for all table definitions
//
// This file is the single source of truth for drizzle-kit (migration generator)
// and for the db client (which needs all tables to enable relational queries)
//
// Pattern: we export BOTH the table object (for writing queries) AND the TypeScript types
// Re-exporting from separate files keeps each table definition focused and readable

export { leagueSchema, regions } from './regions.js'
export type { Region, NewRegion } from './regions.js'

export { patches } from './patches.js'
export type { Patch, NewPatch } from './patches.js'

export { champions } from './champions.js'
export type { Champion, NewChampion } from './champions.js'

export { summoners } from './summoners.js'
export type { Summoner, NewSummoner } from './summoners.js'

export { users } from './users.js'
export type { User, NewUser } from './users.js'

export { matches } from './matches.js'
export type { Match, NewMatch } from './matches.js'

export { matchParticipants } from './participants.js'
export type { MatchParticipant, NewMatchParticipant } from './participants.js'

export { matchBans } from './bans.js'
export type { MatchBan, NewMatchBan } from './bans.js'

export { rankedEntries } from './ranked-entries.js'
export type { RankedEntry, NewRankedEntry } from './ranked-entries.js'
