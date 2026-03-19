import { bigserial, bigint, varchar, timestamp } from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'
import { summoners } from './summoners.js'

// ============================================================
// users
// Accounts for people who sign up on OUR application
// This is SEPARATE from summoners
//
// A "summoner" is a League player profile we crawl from Riot's API
// A "user" is someone with an account on our website
//
// The relationship: a user CAN link their account to a summoner profile
// (like op.gg where you "claim" your profile to set preferences)
// But you can browse the site without creating an account
// ============================================================
export const users = leagueSchema.table('users', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  // Login credential — must be unique across all users
  email: varchar('email', { length: 255 }).notNull().unique(),

  // IMPORTANT: We NEVER store plain text passwords
  // We store the bcrypt hash of the password
  // bcrypt hashes always start with '$2b$' and are 60 characters long
  // null here means the user signed up with OAuth (Google, Discord) and has no password
  passwordHash: varchar('password_hash', { length: 255 }),

  // The League summoner profile this user has claimed as their own
  // null = they haven't linked a summoner yet
  // bigint matches summoners.id (bigserial = bigint underneath)
  summonerId: bigint('summoner_id', { mode: 'number' }).references(() => summoners.id),

  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export type User    = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
