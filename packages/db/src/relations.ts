import { relations } from 'drizzle-orm'
import { regions }           from './schema/regions.js'
import { patches }           from './schema/patches.js'
import { champions }         from './schema/champions.js'
import { summoners }         from './schema/summoners.js'
import { users }             from './schema/users.js'
import { matches }           from './schema/matches.js'
import { matchParticipants } from './schema/participants.js'
import { matchBans }         from './schema/bans.js'
import { rankedEntries }     from './schema/ranked-entries.js'

// Drizzle "relations" tell the ORM how tables connect to each other
// They're used by the relational query API: db.query.tableName.findMany({ with: { ... } })
//
// IMPORTANT: Relations are NOT foreign keys — they don't change the database schema
// Foreign keys (the .references() calls in the schema files) enforce data integrity in PostgreSQL
// Relations are purely for Drizzle to know how to JOIN tables in relational queries
//
// Without relations:       db.select().from(matches).leftJoin(...)       -- verbose, manual JOINs
// With relations:          db.query.matches.findMany({ with: { participants: true } })  -- automatic

export const regionsRelations = relations(regions, ({ many }) => ({
  summoners: many(summoners),
  matches:   many(matches),
}))

export const patchesRelations = relations(patches, ({ many }) => ({
  champions: many(champions),
  matches:   many(matches),
}))

export const championsRelations = relations(champions, ({ one, many }) => ({
  patch:          one(patches, { fields: [champions.patchId], references: [patches.id] }),
  participations: many(matchParticipants),
  bans:           many(matchBans),
}))

export const summonersRelations = relations(summoners, ({ one, many }) => ({
  region:         one(regions,  { fields: [summoners.regionId],   references: [regions.id] }),
  user:           one(users,    { fields: [summoners.id],         references: [users.summonerId] }),
  participations: many(matchParticipants),
  rankedEntries:  many(rankedEntries),
}))

export const usersRelations = relations(users, ({ one }) => ({
  summoner: one(summoners, { fields: [users.summonerId], references: [summoners.id] }),
}))

export const matchesRelations = relations(matches, ({ one, many }) => ({
  region:       one(regions,  { fields: [matches.regionId], references: [regions.id] }),
  patch:        one(patches,  { fields: [matches.patchId],  references: [patches.id] }),
  participants: many(matchParticipants),
  bans:         many(matchBans),
}))

export const matchParticipantsRelations = relations(matchParticipants, ({ one }) => ({
  match:    one(matches,   { fields: [matchParticipants.matchId],    references: [matches.id] }),
  summoner: one(summoners, { fields: [matchParticipants.summonerId], references: [summoners.id] }),
  champion: one(champions, { fields: [matchParticipants.championId], references: [champions.id] }),
}))

export const matchBansRelations = relations(matchBans, ({ one }) => ({
  match:    one(matches,   { fields: [matchBans.matchId],    references: [matches.id] }),
  champion: one(champions, { fields: [matchBans.championId], references: [champions.id] }),
}))

export const rankedEntriesRelations = relations(rankedEntries, ({ one }) => ({
  summoner: one(summoners, { fields: [rankedEntries.summonerId], references: [summoners.id] }),
}))
